const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("🚀 Deploying Degen Chain to Base NFT Rescue Bridge contracts with account:", deployer.address);

  // 1. Deploy DegenNFTVault (on Degen Chain)
  console.log("\n📦 Deploying DegenNFTVault...");
  const Vault = await ethers.getContractFactory("DegenNFTVault");
  const vault = await Vault.deploy();
  await vault.waitForDeployment();
  const vaultAddress = await vault.getAddress();
  console.log("✅ DegenNFTVault deployed to:", vaultAddress);

  // 2. Deploy BaseRescuedNFTFactory (on Base Chain)
  console.log("\n📦 Deploying BaseRescuedNFTFactory...");
  const Factory = await ethers.getContractFactory("BaseRescuedNFTFactory");
  const factory = await Factory.deploy(deployer.address);
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  console.log("✅ BaseRescuedNFTFactory deployed to:", factoryAddress);

  // 3. Deploy MockDegenNFT for testnet testing
  console.log("\n📦 Deploying MockDegenNFT...");
  const Mock = await ethers.getContractFactory("MockDegenNFT");
  const mock = await Mock.deploy("Degen Test Punks", "DTP");
  await mock.waitForDeployment();
  const mockAddress = await mock.getAddress();
  console.log("✅ MockDegenNFT deployed to:", mockAddress);

  console.log("\n🎉 Deployment Complete!");
  console.log("----------------------------------------------");
  console.log(`DEGEN_VAULT_ADDRESS="${vaultAddress}"`);
  console.log(`BASE_FACTORY_ADDRESS="${factoryAddress}"`);
  console.log(`MOCK_DEGEN_NFT_ADDRESS="${mockAddress}"`);
  console.log("----------------------------------------------");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
