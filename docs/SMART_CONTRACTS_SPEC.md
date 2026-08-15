# Smart Contracts Specification 📜

Located in [`/contracts`](file:///C:/Users/epj33/Documents/antigravity/happy-hypatia/contracts):

---

## 1. `DegenNFTVault.sol`

- **Network**: Degen Chain (Chain ID `666666666`)
- **Purpose**: Vault contract where users send/lock NFTs migrating off Degen Chain.

### Data Structures
```solidity
struct RescueRecord {
    uint256 rescueId;
    address sender;
    address tokenContract;
    uint256 tokenId;
    string tokenURI;
    address destinationRecipient;
    uint256 timestamp;
}
```

### Key Functions
- `rescueNFT(address tokenContract, uint256 tokenId, address destinationRecipient)`:
  - Transfers token from caller to vault using `safeTransferFrom`.
  - Records `RescueRecord` and increments `totalRescued`.
  - Emits `NFTRescued` event.
- `batchRescueNFT(address[] tokenContracts, uint256[] tokenIds, address destinationRecipient)`:
  - Locks up to 50 NFTs in a single transaction.
- `getRescueRecordRange(uint256 startId, uint256 count)`:
  - Array view helper allowing server/relayer to read records in chunks.

---

## 2. `BaseRescuedNFTFactory.sol`

- **Network**: Base Mainnet (Chain ID `8453`) / Base Sepolia (Chain ID `84532`)
- **Purpose**: Factory contract that verifies cryptographic proofs and mints mirrored tokens.

### Key Functions
- `getPayloadHash(uint256 rescueId, address originalTokenContract, uint256 tokenId, string memory uri, address recipient)`:
  - Computes the 32-byte payload digest: `keccak256(abi.encodePacked(rescueId, originalTokenContract, tokenId, uri, recipient))`.
- `getEthSignedMessageHash(bytes32 _messageHash)`:
  - Wraps digest with `"\x19Ethereum Signed Message:\n32"`.
- `recoverSigner(bytes32 ethSignedMessageHash, bytes memory signature)`:
  - Recovers the ECDSA signer address using `ecrecover`.
- `claimRescuedNFT(uint256 rescueId, address originalTokenContract, uint256 tokenId, string calldata uri, address recipient, bytes calldata signature)`:
  - Verifies `claimedRescues[rescueId] == false`.
  - Verifies `recoverSigner == relayerSigner`.
  - Deploys or selects `BaseRescuedNFT` collection contract.
  - Mints token `#tokenId` to `recipient` with `uri`.

---

## 3. `BaseRescuedNFT.sol`

- **Network**: Base
- **Purpose**: Mirrored ERC-721 token representing the rescued collection.
- **Provenance Fields**:
  - `ORIGINAL_CHAIN_ID = 666666666`
  - `originalContract`: Address of original collection on Degen Chain.

---

## 4. `MockDegenNFT.sol`

- **Purpose**: Testing ERC-721 contract with `mint(address to, string customURI)` for instant testnet minting.
