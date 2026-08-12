import { ethers } from "ethers";

// Default public/demo relayer key pair for simulation/testnet bridging
const DEMO_RELAYER_PRIVATE_KEY = "0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
export const DEMO_RELAYER_WALLET = new ethers.Wallet(DEMO_RELAYER_PRIVATE_KEY);

/**
 * Computes raw payload hash matching BaseRescuedNFTFactory.sol contract.
 */
export function getRescuePayloadHash(rescueId, originalTokenContract, tokenId, tokenURI, recipient) {
  return ethers.solidityPackedKeccak256(
    ["uint256", "address", "uint256", "string", "address"],
    [rescueId, originalTokenContract, tokenId, tokenURI || "", recipient]
  );
}

/**
 * Generates an attestation signature from the bridge relayer authority.
 */
export async function generateRelayerSignature(
  rescueId,
  originalTokenContract,
  tokenId,
  tokenURI,
  recipient,
  signerWallet = DEMO_RELAYER_WALLET
) {
  const payloadHash = getRescuePayloadHash(
    rescueId,
    originalTokenContract,
    tokenId,
    tokenURI,
    recipient
  );

  // Sign raw payload hash (signMessage automatically handles Ethereum Signed Message prefix)
  const signature = await signerWallet.signMessage(ethers.getBytes(payloadHash));
  
  return {
    rescueId,
    originalTokenContract,
    tokenId,
    tokenURI: tokenURI || "",
    recipient,
    signature,
    signer: signerWallet.address,
    timestamp: Date.now()
  };
}
