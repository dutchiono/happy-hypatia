# Architecture & System Design: Degen Chain to Base NFT Bridge 🛟

The **Degen Chain to Base NFT Rescue Bridge** is a trust-minimized, one-way NFT migration system engineered to rescue ERC-721 collections off **Degen Chain** (Chain ID `666666666`) over to **Base** (Chain ID `8453` / Base Sepolia `84532`) prior to Degen Chain's sunset date.

---

## 📐 System Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as NFT Owner
    participant DegenVault as DegenNFTVault.sol<br/>(Degen Chain: 666666666)
    participant Relayer as Relayer Engine<br/>(relayer/server.js)
    participant BaseFactory as BaseRescuedNFTFactory.sol<br/>(Base: 8453 / 84532)
    participant BaseNFT as BaseRescuedNFT.sol<br/>(Mirrored ERC-721)

    User->>DegenVault: safeTransferFrom / rescueNFT(tokenAddress, tokenId, recipient)
    activate DegenVault
    DegenVault->>DegenVault: Lock NFT in Vault
    DegenVault->>DegenVault: Record RescueRecord in array
    DegenVault-->>Relayer: Emit event NFTRescued(rescueId, sender, tokenContract, tokenId, tokenURI, recipient)
    deactivate DegenVault

    activate Relayer
    Relayer->>Relayer: Poll & Verify RescueRecord on Degen Chain RPC
    Relayer->>Relayer: Fetch tokenURI & metadata
    Relayer->>Relayer: Compute payloadHash & sign EIP-712 / ECDSA signature
    Relayer->>BaseFactory: claimRescuedNFT(rescueId, originalContract, tokenId, uri, recipient, signature)
    deactivate Relayer

    activate BaseFactory
    BaseFactory->>BaseFactory: Verify recoverSigner(payloadHash, signature) == relayerSigner
    BaseFactory->>BaseFactory: Ensure claimedRescues[rescueId] == false
    BaseFactory->>BaseNFT: Get or Deploy BaseRescuedNFT collection
    BaseFactory->>BaseNFT: mintRescued(recipient, tokenId, uri)
    BaseFactory-->>User: Transfer 1:1 Rescued NFT on Base
    deactivate BaseFactory
```

---

## 🔒 Security & Provenance Model

1. **Replay Protection**:
   - Each rescue transaction on Degen Chain is assigned a unique `rescueId`.
   - On Base, `BaseRescuedNFTFactory` tracks `claimedRescues[rescueId] = true`. Re-submitting an already processed `rescueId` reverts with `"Rescue ID already claimed"`.

2. **Cryptographic Attestations (ECDSA / EIP-712)**:
   - The contract verifies off-chain signatures using `getPayloadHash` and `recoverSigner`:
     ```solidity
     bytes32 payloadHash = keccak256(abi.encodePacked(rescueId, originalTokenContract, tokenId, uri, recipient));
     bytes32 ethSignedHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", payloadHash));
     address signer = recoverSigner(ethSignedHash, signature);
     require(signer == relayerSigner, "Invalid relayer signature");
     ```
   - Unauthorized signatures are rejected on-chain with `"Invalid relayer signature"`.

3. **Metadata & Provenance Preservation**:
   - Rescued NFTs on Base mirror their original `tokenURI` (IPFS, Arweave, HTTP) and `tokenId`.
   - The target ERC-721 contract (`BaseRescuedNFT.sol`) explicitly stores immutable provenance fields:
     - `ORIGINAL_CHAIN_ID = 666666666`
     - `originalContract`
