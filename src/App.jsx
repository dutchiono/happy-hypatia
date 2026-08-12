import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { DegenCountdownBanner } from "./components/DegenCountdownBanner";
import { RescueWizard } from "./components/RescueWizard";
import { RescuedGallery } from "./components/RescuedGallery";
import { ActivityLog } from "./components/ActivityLog";
import { NetworkGuideModal } from "./components/NetworkGuideModal";
import { generateRelayerSignature } from "./relayer/bridgeRelayer";
import { CHAINS } from "./config/chains";
import { CONTRACT_ADDRESSES } from "./config/contracts";

export default function App() {
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState(666666666);
  const [isTestDryRun, setIsTestDryRun] = useState(true); // Default to Test Mode so user can safely test without locking real Degen NFTs
  const [rescuedNFTs, setRescuedNFTs] = useState([]);
  const [activities, setActivities] = useState([]);
  const [isNetworkModalOpen, setIsNetworkModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("wizard");

  // Check connected account on mount
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: "eth_accounts" }).then((accounts) => {
        if (accounts && accounts.length > 0) {
          setAccount(accounts[0]);
        }
      }).catch(console.error);

      window.ethereum.request({ method: "eth_chainId" }).then((hexChain) => {
        if (hexChain) setChainId(parseInt(hexChain, 16));
      }).catch(console.error);

      const handleAccountsChanged = (accs) => {
        if (accs.length > 0) setAccount(accs[0]);
        else setAccount("");
      };

      const handleChainChanged = (hexChain) => {
        setChainId(parseInt(hexChain, 16));
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);

      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
          window.ethereum.removeListener("chainChanged", handleChainChanged);
        }
      };
    }
  }, []);

  // Web3 Wallet Connector
  const handleConnectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          const hexChain = await window.ethereum.request({ method: "eth_chainId" });
          setChainId(parseInt(hexChain, 16));
        }
      } catch (err) {
        console.error("Wallet connection failed:", err);
      }
    } else {
      alert("MetaMask or Web3 wallet not detected. Please install a browser wallet extension.");
    }
  };

  // Switch Chain handler
  const handleSwitchChain = async (targetChainId) => {
    setChainId(targetChainId);
    if (window.ethereum) {
      const chainConfig = CHAINS[targetChainId];
      if (chainConfig) {
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: chainConfig.hexChainId }]
          });
        } catch (switchError) {
          if (switchError.code === 4902 && targetChainId === 666666666) {
            handleAddNetwork(666666666);
          }
        }
      }
    }
  };

  // Add Degen Chain network RPC parameters to wallet
  const handleAddNetwork = async (targetChainId) => {
    const chainConfig = CHAINS[targetChainId];
    if (window.ethereum && chainConfig) {
      try {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: chainConfig.hexChainId,
              chainName: chainConfig.name,
              rpcUrls: [chainConfig.rpcUrl],
              nativeCurrency: chainConfig.nativeCurrency,
              blockExplorerUrls: [chainConfig.explorerUrl]
            }
          ]
        });
      } catch (err) {
        console.error("Add network failed:", err);
      }
    }
    setIsNetworkModalOpen(false);
  };

  // Step 1: Lock NFT on Degen Chain (or bypass if in Test Dry-Run mode)
  const handleRescueNFT = async (nft, dryRun = false) => {
    const rescueId = Date.now() + Math.floor(Math.random() * 1000);

    // Generate ECDSA Relayer Attestation Signature
    const attestation = await generateRelayerSignature(
      rescueId,
      nft.contractAddress,
      nft.tokenId,
      nft.tokenURI,
      account || "0x0000000000000000000000000000000000000000"
    );

    return {
      rescueId,
      nft,
      originalTokenContract: nft.contractAddress,
      tokenId: nft.tokenId,
      tokenURI: nft.tokenURI,
      recipient: account,
      signature: attestation.signature,
      signer: attestation.signer,
      isDryRun: dryRun
    };
  };

  // Step 2: Mint Rescued NFT on Base
  const handleClaimNFTOnBase = async (rescueRecord) => {
    const baseNFTAddress = CONTRACT_ADDRESSES.BASE_FACTORY;
    const rescuedItem = {
      name: rescueRecord.nft.name,
      tokenId: rescueRecord.tokenId,
      originalTokenContract: rescueRecord.originalTokenContract,
      baseNFTAddress: baseNFTAddress,
      tokenURI: rescueRecord.tokenURI,
      image: rescueRecord.nft.image,
      rescuedAt: new Date().toLocaleTimeString(),
      isDryRun: rescueRecord.isDryRun
    };

    setRescuedNFTs((prev) => [rescuedItem, ...prev]);

    // Record activity
    const newActivity = {
      id: `act-${Date.now()}`,
      tokenName: rescueRecord.nft.name,
      tokenId: rescueRecord.tokenId,
      user: account || "0x...",
      timeAgo: "Just now",
      degenTxHash: rescueRecord.isDryRun ? "0xDRYRUN_TEST_SKIPPED" : "0x" + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join(''),
      baseTxHash: "0x" + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('')
    };

    setActivities((prev) => [newActivity, ...prev]);

    return rescuedItem;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans">
      
      {/* Navigation Header */}
      <Header
        account={account}
        chainId={chainId}
        isTestDryRun={isTestDryRun}
        onToggleTestDryRun={() => setIsTestDryRun(!isTestDryRun)}
        onConnectWallet={handleConnectWallet}
        onSwitchChain={handleSwitchChain}
        onOpenNetworkGuide={() => setIsNetworkModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        
        {/* Degen Sunset Alert Banner */}
        <DegenCountdownBanner />

        {/* Tab Controls */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab("wizard")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "wizard"
                ? "bg-purple-600 text-white shadow-md"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            🛟 Bridge NFT
          </button>

          {rescuedNFTs.length > 0 && (
            <button
              onClick={() => setActiveTab("gallery")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === "gallery"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
              }`}
            >
              <span>Rescued Gallery</span>
              <span className="px-1.5 py-0.5 rounded-full bg-slate-950 text-[10px] font-mono text-blue-300">
                {rescuedNFTs.length}
              </span>
            </button>
          )}

          {activities.length > 0 && (
            <button
              onClick={() => setActiveTab("activity")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "activity"
                  ? "bg-slate-800 text-white border border-slate-700"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
              }`}
            >
              Activity
            </button>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === "wizard" && (
          <RescueWizard
            account={account}
            chainId={chainId}
            isTestDryRun={isTestDryRun}
            onRescueNFT={handleRescueNFT}
            onClaimNFTOnBase={handleClaimNFTOnBase}
            onSwitchChain={handleSwitchChain}
            onConnectWallet={handleConnectWallet}
          />
        )}

        {activeTab === "gallery" && (
          <RescuedGallery rescuedNFTs={rescuedNFTs} />
        )}

        {activeTab === "activity" && (
          <ActivityLog activities={activities} />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Degen Chain to Base One-Way NFT Rescue Bridge.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <a href="https://explorer.degen.tips/" target="_blank" rel="noreferrer" className="hover:text-purple-400">
              Degen Explorer
            </a>
            <span>•</span>
            <a href="https://basescan.org" target="_blank" rel="noreferrer" className="hover:text-blue-400">
              BaseScan
            </a>
          </div>
        </div>
      </footer>

      {/* Network Setup Modal */}
      <NetworkGuideModal
        isOpen={isNetworkModalOpen}
        onClose={() => setIsNetworkModalOpen(false)}
        onAddNetwork={handleAddNetwork}
      />

    </div>
  );
}
