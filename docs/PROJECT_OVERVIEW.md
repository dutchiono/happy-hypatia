# Project Overview: Degen Chain to Base NFT Rescue Bridge 🛟

**Repository URL**: [https://github.com/dutchiono/happy-hypatia](https://github.com/dutchiono/happy-hypatia)

---

## 📌 Executive Summary

Degen Chain (Chain ID `666666666`) is scheduled to **sunset on August 31, 2026**. As a result, NFT holders and project creators face asset loss unless their tokens are safely migrated to a persistent Layer 2 network.

This project delivers a **One-Way NFT Rescue Bridge** that enables users to migrate ERC-721 collections off Degen Chain onto **Base** (Chain ID `8453` / Base Sepolia `84532`).

---

## 🛠 Key System Components

1. **Degen Chain Vault Contract (`DegenNFTVault.sol`)**:
   - Deployed on Degen Chain.
   - Locks NFTs in vault storage, records `RescueRecord` structs (`rescueId`, `tokenContract`, `tokenId`, `tokenURI`, `sender`, `recipient`), and emits `NFTRescued` events.
   - Supports both single-token and batch token migration (up to 50 NFTs in one transaction).

2. **Base Rescued NFT Factory (`BaseRescuedNFTFactory.sol`)**:
   - Deployed on Base.
   - Verifies cryptographic EIP-712 / ECDSA signatures issued by the bridge relayer.
   - Deploys or routes to 1:1 mirrored collections (`BaseRescuedNFT.sol`) on Base, preserving `tokenURI`, `name`, `symbol`, and original `tokenId`.
   - Protects against double-claiming via `claimedRescues[rescueId]`.

3. **Bridge Relayer Engine (`relayer/server.js`)**:
   - Standalone Node.js daemon.
   - Polls Degen Chain vault storage and `NFTRescued` events.
   - Retrieves metadata (`tokenURI`), computes cryptographic payload hashes, signs attestations with ECDSA keys, and auto-submits mint transactions on Base.

4. **Web Dashboard (`src/App.jsx`)**:
   - Modern React + Vite Web3 interface.
   - **Automatic Wallet Scanning**: Queries Degen Chain indexer (`https://explorer.degen.tips/api/v2/addresses/{account}/nft`) to automatically display all NFTs owned by the connected wallet.
   - **Batch Rescue Selection**: Allows users to select individual tokens or multi-select an entire collection for 1-click migration.
   - **Testing / Dry-Run Mode**: Toggle that allows users to test the entire bridge flow and Base minting without locking or burning their original Degen Chain NFTs.
