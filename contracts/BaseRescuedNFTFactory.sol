// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./BaseRescuedNFT.sol";

/**
 * @title BaseRescuedNFTFactory
 * @notice Target factory contract deployed on Base (Chain ID: 8453 / 84532).
 * Verifies EIP-712 / ECDSA rescue attestations and mints 1:1 rescued NFTs.
 */
contract BaseRescuedNFTFactory {
    address public relayerSigner;
    address public owner;

    // originalContractAddress on Degen => BaseRescuedNFT contract address
    mapping(address => address) public rescuedCollections;
    
    // rescueId => claimed status
    mapping(uint256 => bool) public claimedRescues;

    event CollectionCreated(address indexed originalContract, address indexed baseContract, string name, string symbol);
    event NFTClaimedOnBase(
        uint256 indexed rescueId,
        address indexed originalContract,
        address indexed baseContract,
        uint256 tokenId,
        address recipient
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Caller is not owner");
        _;
    }

    constructor(address _relayerSigner) {
        owner = msg.sender;
        relayerSigner = _relayerSigner;
    }

    function setRelayerSigner(address _newSigner) external onlyOwner {
        require(_newSigner != address(0), "Invalid signer");
        relayerSigner = _newSigner;
    }

    /**
     * @notice Computes the raw payload hash.
     */
    function getPayloadHash(
        uint256 rescueId,
        address originalTokenContract,
        uint256 tokenId,
        string memory uri,
        address recipient
    ) public pure returns (bytes32) {
        return keccak256(
            abi.encodePacked(
                rescueId,
                originalTokenContract,
                tokenId,
                uri,
                recipient
            )
        );
    }

    /**
     * @notice Computes the Ethereum Signed Message hash.
     */
    function getEthSignedMessageHash(bytes32 _messageHash) public pure returns (bytes32) {
        return keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", _messageHash)
        );
    }

    /**
     * @notice Recovers the signer of a hash signature
     */
    function recoverSigner(bytes32 ethSignedMessageHash, bytes memory signature) public pure returns (address) {
        require(signature.length == 65, "Invalid signature length");
        bytes32 r;
        bytes32 s;
        uint8 v;
        assembly {
            r := mload(add(signature, 32))
            s := mload(add(signature, 64))
            v := byte(0, mload(add(signature, 96)))
        }
        if (v < 27) {
            v += 27;
        }
        return ecrecover(ethSignedMessageHash, v, r, s);
    }

    /**
     * @notice Claims a rescued NFT on Base by providing proof signature from the bridge relayer.
     */
    function claimRescuedNFT(
        uint256 rescueId,
        address originalTokenContract,
        uint256 tokenId,
        string calldata uri,
        address recipient,
        bytes calldata signature
    ) external returns (address baseNFTAddress) {
        require(!claimedRescues[rescueId], "Rescue ID already claimed");

        // Verify cryptographic signature
        bytes32 payloadHash = getPayloadHash(rescueId, originalTokenContract, tokenId, uri, recipient);
        bytes32 ethSignedHash = getEthSignedMessageHash(payloadHash);
        address signer = recoverSigner(ethSignedHash, signature);
        require(signer == relayerSigner, "Invalid relayer signature");

        claimedRescues[rescueId] = true;

        // Get or deploy collection contract on Base
        baseNFTAddress = rescuedCollections[originalTokenContract];
        if (baseNFTAddress == address(0)) {
            string memory name = "Rescued Degen NFT";
            string memory symbol = "rDEGEN";
            BaseRescuedNFT newCollection = new BaseRescuedNFT(name, symbol, originalTokenContract, address(this));
            baseNFTAddress = address(newCollection);
            rescuedCollections[originalTokenContract] = baseNFTAddress;

            emit CollectionCreated(originalTokenContract, baseNFTAddress, name, symbol);
        }

        // Mint NFT to recipient on Base
        BaseRescuedNFT(baseNFTAddress).mintRescued(recipient, tokenId, uri);

        emit NFTClaimedOnBase(rescueId, originalTokenContract, baseNFTAddress, tokenId, recipient);
    }

    /**
     * @notice Batch claims multiple rescued NFTs on Base.
     */
    function batchClaimRescuedNFT(
        uint256[] calldata rescueIds,
        address[] calldata originalContracts,
        uint256[] calldata tokenIds,
        string[] calldata uris,
        address recipient,
        bytes[] calldata signatures
    ) external {
        require(rescueIds.length == originalContracts.length, "Mismatch length");
        require(tokenIds.length == rescueIds.length, "Mismatch length");
        require(uris.length == rescueIds.length, "Mismatch length");
        require(signatures.length == rescueIds.length, "Mismatch length");

        for (uint256 i = 0; i < rescueIds.length; i++) {
            this.claimRescuedNFT(
                rescueIds[i],
                originalContracts[i],
                tokenIds[i],
                uris[i],
                recipient,
                signatures[i]
            );
        }
    }
}
