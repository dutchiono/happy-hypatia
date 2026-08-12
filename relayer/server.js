const { ethers } = require("ethers");
require("dotenv").config();

// RPC Endpoints & Addresses
const DEGEN_RPC = process.env.DEGEN_RPC || "https://rpc.degen.tips";
const BASE_RPC = process.env.BASE_RPC || "https://sepolia.base.org";

const DEGEN_VAULT_ADDRESS = process.env.DEGEN_VAULT_ADDRESS || "0x892a0B3C185f403EAF31110034a7C84196B9b671";
const BASE_FACTORY_ADDRESS = process.env.BASE_FACTORY_ADDRESS || "0x3F72B5f333333333333333333333333333333333";

const RELAYER_PRIVATE_KEY = process.env.RELAYER_PRIVATE_KEY || "0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

const DEGEN_VAULT_ABI = [
  "function totalRescued() external view returns (uint256)",
  "function rescueRecords(uint256 rescueId) external view returns (uint256 rescueId, address sender, address tokenContract, uint256 tokenId, string memory tokenURI, address destinationRecipient, uint256 timestamp)",
  "function getRescueRecordRange(uint256 startId, uint256 count) external view returns (tuple(uint256 rescueId, address sender, address tokenContract, uint256 tokenId, string tokenURI, address destinationRecipient, uint256 timestamp)[] records)",
  "event NFTRescued(uint256 indexed rescueId, address indexed sender, address indexed tokenContract, uint256 tokenId, string tokenURI, address destinationRecipient, uint256 timestamp)"
];

const BASE_FACTORY_ABI = [
  "function claimRescuedNFT(uint256 rescueId, address originalTokenContract, uint256 tokenId, string calldata uri, address recipient, bytes calldata signature) external returns (address baseNFTAddress)",
  "function claimedRescues(uint256 rescueId) external view returns (bool)",
  "function getPayloadHash(uint256 rescueId, address originalTokenContract, uint256 tokenId, string memory uri, address recipient) external pure returns (bytes32)"
];

let lastProcessedRescueId = 0;

async function startServer() {
  console.log("🚀 Starting Degen Chain -> Base NFT Bridge Relayer Server...");

  const degenProvider = new ethers.JsonRpcProvider(DEGEN_RPC);
  const baseProvider = new ethers.JsonRpcProvider(BASE_RPC);
  const relayerWallet = new ethers.Wallet(RELAYER_PRIVATE_KEY, baseProvider);

  const vaultContract = new ethers.Contract(DEGEN_VAULT_ADDRESS, DEGEN_VAULT_ABI, degenProvider);
  const factoryContract = new ethers.Contract(BASE_FACTORY_ADDRESS, BASE_FACTORY_ABI, relayerWallet);

  console.log(`📡 Listening for burned NFTs on Degen Vault (${DEGEN_VAULT_ADDRESS})...`);

  // Poll loop every 10 seconds
  setInterval(async () => {
    try {
      const totalRescued = await vaultContract.totalRescued();
      const currentTotal = Number(totalRescued);

      if (currentTotal > lastProcessedRescueId) {
        console.log(`🔎 Found new burn record(s) on Degen Chain: IDs ${lastProcessedRescueId + 1} to ${currentTotal}`);

        for (let i = lastProcessedRescueId + 1; i <= currentTotal; i++) {
          const record = await vaultContract.rescueRecords(i);

          const rescueId = Number(record.rescueId);
          const sender = record.sender;
          const tokenContract = record.tokenContract;
          const tokenId = Number(record.tokenId);
          const tokenURI = record.tokenURI;
          const recipient = record.destinationRecipient;

          // Check if already claimed on Base
          const isClaimed = await factoryContract.claimedRescues(rescueId);
          if (isClaimed) {
            console.log(`✔ Rescue ID #${rescueId} already minted on Base.`);
            lastProcessedRescueId = rescueId;
            continue;
          }

          console.log(`📦 Processing Rescue #${rescueId}: Token #${tokenId} from ${tokenContract} for ${recipient}...`);

          // Compute Payload Hash matching BaseRescuedNFTFactory
          const payloadHash = ethers.solidityPackedKeccak256(
            ["uint256", "address", "uint256", "string", "address"],
            [rescueId, tokenContract, tokenId, tokenURI || "", recipient]
          );

          // Sign proof with Relayer wallet
          const signature = await relayerWallet.signMessage(ethers.getBytes(payloadHash));

          // Auto-submit mint on Base on behalf of user
          console.log(`⚡ Submitting Base mint transaction for Rescue #${rescueId}...`);
          const tx = await factoryContract.claimRescuedNFT(
            rescueId,
            tokenContract,
            tokenId,
            tokenURI || "",
            recipient,
            signature
          );

          console.log(`⏳ Tx submitted: ${tx.hash}. Waiting for confirmation...`);
          await tx.wait();
          console.log(`✅ Minted Rescued NFT on Base for ${recipient}! Tx: ${tx.hash}`);

          lastProcessedRescueId = rescueId;
        }
      }
    } catch (err) {
      console.error("Relayer poll error:", err.message);
    }
  }, 10000);
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
