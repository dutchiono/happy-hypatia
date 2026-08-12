export const CONTRACT_ADDRESSES = {
  // Degen Chain Source Vault
  DEGEN_VAULT: "0x892a0B3C185f403EAF31110034a7C84196B9b671",
  // Base Target Factory
  BASE_FACTORY: "0x3F72B5f333333333333333333333333333333333"
};

export const DEGEN_VAULT_ABI = [
  "function rescueNFT(address tokenContract, uint256 tokenId, address destinationRecipient) external returns (uint256 rescueId)",
  "function batchRescueNFT(address[] calldata tokenContracts, uint256[] calldata tokenIds, address destinationRecipient) external returns (uint256[] memory rescueIds)",
  "function totalRescued() external view returns (uint256)",
  "function rescueRecords(uint256 rescueId) external view returns (uint256 rescueId, address sender, address tokenContract, uint256 tokenId, string memory tokenURI, address destinationRecipient, uint256 timestamp)",
  "event NFTRescued(uint256 indexed rescueId, address indexed sender, address indexed tokenContract, uint256 tokenId, string tokenURI, address destinationRecipient, uint256 timestamp)"
];

export const BASE_FACTORY_ABI = [
  "function claimRescuedNFT(uint256 rescueId, address originalTokenContract, uint256 tokenId, string calldata uri, address recipient, bytes calldata signature) external returns (address baseNFTAddress)",
  "function getPayloadHash(uint256 rescueId, address originalTokenContract, uint256 tokenId, string memory uri, address recipient) external pure returns (bytes32)",
  "function claimedRescues(uint256 rescueId) external view returns (bool)",
  "function rescuedCollections(address originalContract) external view returns (address)",
  "event NFTClaimedOnBase(uint256 indexed rescueId, address indexed originalContract, address indexed baseContract, uint256 tokenId, address recipient)"
];

export const ERC721_ABI = [
  "function name() external view returns (string memory)",
  "function symbol() external view returns (string memory)",
  "function tokenURI(uint256 tokenId) external view returns (string memory)",
  "function ownerOf(uint256 tokenId) external view returns (address owner)",
  "function balanceOf(address owner) external view returns (uint256 balance)",
  "function approve(address to, uint256 tokenId) external",
  "function getApproved(uint256 tokenId) external view returns (address operator)",
  "function isApprovedForAll(address owner, address operator) external view returns (bool)"
];
