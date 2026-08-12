const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Degen Chain -> Base One-Way NFT Rescue Bridge", function () {
  let deployer, relayer, user;
  let vault, factory, mockNFT;

  beforeEach(async function () {
    [deployer, relayer, user] = await ethers.getSigners();

    // 1. Deploy DegenNFTVault (Degen Chain)
    const VaultFactory = await ethers.getContractFactory("DegenNFTVault");
    vault = await VaultFactory.deploy();
    await vault.waitForDeployment();

    // 2. Deploy BaseRescuedNFTFactory (Base Chain) with relayer address
    const FactoryFactory = await ethers.getContractFactory("BaseRescuedNFTFactory");
    factory = await FactoryFactory.deploy(relayer.address);
    await factory.waitForDeployment();

    // 3. Deploy Mock NFT on Degen Chain
    const MockFactory = await ethers.getContractFactory("MockDegenNFT");
    mockNFT = await MockFactory.deploy("Degen CyberPunks", "DCP");
    await mockNFT.waitForDeployment();
  });

  it("Should lock NFT in DegenNFTVault and emit NFTRescued event", async function () {
    const tokenURI = "https://ipfs.io/ipfs/QmDegenPunk123";
    
    // Mint NFT to user
    await mockNFT.mint(user.address, tokenURI);
    expect(await mockNFT.ownerOf(1)).to.equal(user.address);

    // User approves Vault
    await mockNFT.connect(user).approve(await vault.getAddress(), 1);

    // User locks NFT in Vault
    const tx = await vault.connect(user).rescueNFT(await mockNFT.getAddress(), 1, user.address);
    const receipt = await tx.wait();

    // Check Vault ownership
    expect(await mockNFT.ownerOf(1)).to.equal(await vault.getAddress());
    expect(await vault.totalRescued()).to.equal(1);

    // Check rescue record
    const record = await vault.rescueRecords(1);
    expect(record.sender).to.equal(user.address);
    expect(record.destinationRecipient).to.equal(user.address);
    expect(record.tokenURI).to.equal(tokenURI);
  });

  it("Should verify relayer signature and claim Rescued NFT on Base", async function () {
    const tokenURI = "https://ipfs.io/ipfs/QmDegenPunk123";
    const rescueId = 1;
    const mockNFTAddress = await mockNFT.getAddress();

    // Generate Signature by Relayer
    const hash = await factory.getPayloadHash(
      rescueId,
      mockNFTAddress,
      1,
      tokenURI,
      user.address
    );

    const signature = await relayer.signMessage(ethers.getBytes(hash));

    // User claims on Base via Factory
    const tx = await factory.connect(user).claimRescuedNFT(
      rescueId,
      mockNFTAddress,
      1,
      tokenURI,
      user.address,
      signature
    );

    await tx.wait();

    // Check claimed status
    expect(await factory.claimedRescues(rescueId)).to.be.true;

    // Check Base contract address & token owner
    const baseNFTAddress = await factory.rescuedCollections(mockNFTAddress);
    expect(baseNFTAddress).to.not.equal(ethers.ZeroAddress);

    const baseNFTContract = await ethers.getContractAt("BaseRescuedNFT", baseNFTAddress);
    expect(await baseNFTContract.ownerOf(1)).to.equal(user.address);
    expect(await baseNFTContract.tokenURI(1)).to.equal(tokenURI);
    expect(await baseNFTContract.originalContract()).to.equal(mockNFTAddress);
  });

  it("Should prevent double-claiming with the same rescueId", async function () {
    const tokenURI = "https://ipfs.io/ipfs/QmDegenPunk123";
    const rescueId = 2;
    const mockNFTAddress = await mockNFT.getAddress();

    const hash = await factory.getPayloadHash(rescueId, mockNFTAddress, 1, tokenURI, user.address);
    const signature = await relayer.signMessage(ethers.getBytes(hash));

    // First Claim
    await factory.claimRescuedNFT(rescueId, mockNFTAddress, 1, tokenURI, user.address, signature);

    // Second Claim - should revert
    await expect(
      factory.claimRescuedNFT(rescueId, mockNFTAddress, 1, tokenURI, user.address, signature)
    ).to.be.revertedWith("Rescue ID already claimed");
  });

  it("Should reject claims signed by unauthorized party", async function () {
    const tokenURI = "https://ipfs.io/ipfs/QmDegenPunk123";
    const rescueId = 3;
    const mockNFTAddress = await mockNFT.getAddress();

    const hash = await factory.getPayloadHash(rescueId, mockNFTAddress, 1, tokenURI, user.address);
    // User signs instead of relayer
    const fakeSignature = await user.signMessage(ethers.getBytes(hash));

    await expect(
      factory.claimRescuedNFT(rescueId, mockNFTAddress, 1, tokenURI, user.address, fakeSignature)
    ).to.be.revertedWith("Invalid relayer signature");
  });
});
