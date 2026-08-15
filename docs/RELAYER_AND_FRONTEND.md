# Relayer Server & Web Frontend Manual ⚡

---

## 🛰 Relayer Daemon (`relayer/server.js`)

The relayer is a standalone Node.js process that bridges Degen Chain events to Base.

### How It Works
1. Connects to Degen Chain RPC (`https://rpc.degen.tips`) and Base RPC (`https://sepolia.base.org`).
2. Continuously polls `totalRescued()` from `DegenNFTVault.sol`.
3. Whenever a new `RescueRecord` is detected:
   - Reads `rescueId`, `tokenContract`, `tokenId`, `tokenURI`, `recipient`.
   - Computes payload hash matching `BaseRescuedNFTFactory.getPayloadHash()`.
   - Signs message with relayer wallet private key.
   - Submits `claimRescuedNFT(...)` transaction directly to Base.

### Running the Relayer
```bash
# Set environment variables in .env
RELAYER_PRIVATE_KEY="0xYOUR_PRIVATE_KEY"
DEGEN_RPC="https://rpc.degen.tips"
BASE_RPC="https://sepolia.base.org"
DEGEN_VAULT_ADDRESS="0x892a0B3C185f403EAF31110034a7C84196B9b671"
BASE_FACTORY_ADDRESS="0x3F72B5f333333333333333333333333333333333"

node relayer/server.js
```

---

## 💻 Web Application (`src/App.jsx`)

Built with React 18, Vite, Ethers.js v6, and custom glassmorphic CSS.

### Key Capabilities

1. **Automatic Wallet NFT Scanning**:
   - Queries Blockscout API (`https://explorer.degen.tips/api/v2/addresses/{account}/nft`).
   - Automatically populates a visual grid of all NFTs owned by the connected wallet on Degen Chain.

2. **Collection-Wide Batch Rescue**:
   - Includes checkbox selection on each token card + a **"Select All Collection"** button.
   - Executes multi-token lock transactions on Degen Chain and multi-token mint claims on Base.

3. **Test Mode (Dry Run)**:
   - Toggle button in navbar (**"Test Mode (No Degen Lock)"**).
   - Allows users to test attestation proof generation and Base minting without moving or locking their original Degen Chain NFTs.
