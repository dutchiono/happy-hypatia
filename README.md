# Degen Chain to Base NFT Rescue Bridge 🛟

Official **One-Way NFT Rescue Bridge** migrating ERC-721 collections from **Degen Chain** (Chain ID `666666666`) over to **Base** (Chain ID `8453` / `84532`) prior to the Degen Chain sunsetting date on August 31, 2026.

---

## 🌟 Key Features

- **Lock-and-Mint Architecture**: Locks tokens in `DegenNFTVault.sol` on Degen Chain and mints 1:1 mirrored tokens via `BaseRescuedNFTFactory.sol` on Base.
- **Metadata & Provenance Preservation**: Retains original `tokenURI`, `tokenId`, and original creator provenance details (`ORIGINAL_CHAIN_ID = 666666666`).
- **Cryptographic Attestations**: EIP-712 / ECDSA relayer signatures prevent double-claiming and unauthorized mints.
- **Automatic Wallet Scanning**: Connect your Web3 wallet (MetaMask, Coinbase Wallet, Rabby) to automatically index and display all your Degen Chain NFTs.
- **Collection-Wide Batch Bridging**: Multi-select tokens or select an entire collection to rescue up to 50 NFTs in a single batch transaction.
- **Testing / Dry-Run Mode**: Toggle Test Mode to safely generate proofs and test Base minting without locking or burning your original Degen Chain NFTs.

---

## 🏗 Smart Contracts

Located in `/contracts`:

1. `DegenNFTVault.sol`: Source contract deployed on Degen Chain for locking tokens and emitting `NFTRescued` events.
2. `BaseRescuedNFTFactory.sol`: Target factory deployed on Base that verifies relayer signatures and manages mirrored collections.
3. `BaseRescuedNFT.sol`: 1:1 mirrored ERC-721 token contract deployed on Base.
4. `MockDegenNFT.sol`: Standard test contract for demo minting on Degen Chain.

---

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Compile Smart Contracts

```bash
npm run compile
```

### Run Hardhat Unit Tests

```bash
npm run test
```

### Start Development Dashboard

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

---

## ⚙️ Network Parameters

- **Degen Chain**:
  - Chain ID: `666666666` (`0x27BC86AA`)
  - RPC URL: `https://rpc.degen.tips`
  - Explorer: `https://explorer.degen.tips`
  - Native Token: `DEGEN`

- **Base Mainnet**:
  - Chain ID: `8453` (`0x2105`)
  - RPC URL: `https://mainnet.base.org`
  - Explorer: `https://basescan.org`
  - Native Token: `ETH`

---

## 📜 License

MIT License
