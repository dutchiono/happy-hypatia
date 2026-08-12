// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC721 {
    function safeTransferFrom(address from, address to, uint256 tokenId) external;
    function ownerOf(uint256 tokenId) external view returns (address owner);
}

interface IERC721Metadata is IERC721 {
    function name() external view returns (string memory);
    function symbol() external view returns (string memory);
    function tokenURI(uint256 tokenId) external view returns (string memory);
}

/**
 * @title DegenNFTVault
 * @notice Vault contract deployed on Degen Chain (Chain ID: 666666666).
 * Locks NFTs migrating off Degen Chain and emits verifiable rescue events.
 */
contract DegenNFTVault {
    struct RescueRecord {
        uint256 rescueId;
        address sender;
        address tokenContract;
        uint256 tokenId;
        string tokenURI;
        address destinationRecipient;
        uint256 timestamp;
    }

    uint256 public totalRescued;
    address public owner;

    // rescueId => RescueRecord
    mapping(uint256 => RescueRecord) public rescueRecords;
    
    // Track total rescued per collection
    mapping(address => uint256) public collectionRescueCount;

    event NFTRescued(
        uint256 indexed rescueId,
        address indexed sender,
        address indexed tokenContract,
        uint256 tokenId,
        string tokenURI,
        address destinationRecipient,
        uint256 timestamp
    );

    constructor() {
        owner = msg.sender;
    }

    /**
     * @notice Locks an NFT into the vault to rescue it over to Base.
     * @param tokenContract The ERC-721 token contract address on Degen Chain.
     * @param tokenId The ID of the token to rescue.
     * @param destinationRecipient The target wallet address on Base.
     */
    function rescueNFT(
        address tokenContract,
        uint256 tokenId,
        address destinationRecipient
    ) public returns (uint256 rescueId) {
        require(tokenContract != address(0), "Invalid token contract");
        require(destinationRecipient != address(0), "Invalid recipient");

        // Fetch metadata URI if available
        string memory uri = "";
        try IERC721Metadata(tokenContract).tokenURI(tokenId) returns (string memory tokenUri) {
            uri = tokenUri;
        } catch {
            uri = "";
        }

        // Lock the NFT into this contract
        IERC721(tokenContract).safeTransferFrom(msg.sender, address(this), tokenId);

        totalRescued++;
        rescueId = totalRescued;

        rescueRecords[rescueId] = RescueRecord({
            rescueId: rescueId,
            sender: msg.sender,
            tokenContract: tokenContract,
            tokenId: tokenId,
            tokenURI: uri,
            destinationRecipient: destinationRecipient,
            timestamp: block.timestamp
        });

        collectionRescueCount[tokenContract]++;

        emit NFTRescued(
            rescueId,
            msg.sender,
            tokenContract,
            tokenId,
            uri,
            destinationRecipient,
            block.timestamp
        );
    }

    /**
     * @notice Returns a range of rescue records for easy server reading.
     */
    function getRescueRecordRange(uint256 startId, uint256 count)
        external
        view
        returns (RescueRecord[] memory records)
    {
        if (startId == 0 || startId > totalRescued) {
            return new RescueRecord[](0);
        }

        uint256 endId = startId + count - 1;
        if (endId > totalRescued) {
            endId = totalRescued;
        }

        uint256 resultCount = endId - startId + 1;
        records = new RescueRecord[](resultCount);

        for (uint256 i = 0; i < resultCount; i++) {
            records[i] = rescueRecords[startId + i];
        }
    }

    /**
     * @notice Batch rescues multiple NFTs in a single transaction.
     */
    function batchRescueNFT(
        address[] calldata tokenContracts,
        uint256[] calldata tokenIds,
        address destinationRecipient
    ) external returns (uint256[] memory rescueIds) {
        require(tokenContracts.length == tokenIds.length, "Array length mismatch");
        require(tokenContracts.length > 0 && tokenContracts.length <= 50, "Batch count 1-50");

        rescueIds = new uint256[](tokenContracts.length);
        for (uint256 i = 0; i < tokenContracts.length; i++) {
            rescueIds[i] = rescueNFT(tokenContracts[i], tokenIds[i], destinationRecipient);
        }
    }

    /**
     * @notice Helper to handle ERC721 safety callback
     */
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure returns (bytes4) {
        return this.onERC721Received.selector;
    }
}
