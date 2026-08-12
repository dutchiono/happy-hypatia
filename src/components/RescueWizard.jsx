import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import confetti from "canvas-confetti";
import { CONTRACT_ADDRESSES, ERC721_ABI } from "../config/contracts";
import { CHAINS } from "../config/chains";
import {
  Search,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Sparkles,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  Layers,
  ChevronRight,
  Wallet,
  Grid,
  Plus,
  TestTube,
  CheckSquare,
  Square
} from "lucide-react";

export function RescueWizard({
  account,
  chainId,
  isTestDryRun,
  onRescueNFT,
  onClaimNFTOnBase,
  onSwitchChain,
  onConnectWallet
}) {
  // Wallet Scanning State
  const [walletNFTs, setWalletNFTs] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState("");
  const [showManualInput, setShowManualInput] = useState(false);

  // Multi-Selection State for Batch Collection Rescue
  const [selectedNFTIds, setSelectedNFTIds] = useState([]);

  // Manual lookup inputs
  const [customContract, setCustomContract] = useState("");
  const [customTokenId, setCustomTokenId] = useState("");

  // Bridge Execution Steps: 1: Select, 2: Lock Degen, 3: Claim Base, 4: Done
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processError, setProcessError] = useState("");
  const [activeRescues, setActiveRescues] = useState([]);
  const [completedItems, setCompletedItems] = useState([]);

  const isDegenChain = chainId === 666666666;
  const isBaseChain = chainId === 8453 || chainId === 84532;

  // Auto-Scan Wallet NFTs on Degen Chain whenever account changes
  useEffect(() => {
    if (account) {
      scanUserNFTsOnDegenChain(account);
    } else {
      setWalletNFTs([]);
      setSelectedNFTIds([]);
    }
  }, [account]);

  // Fetches NFTs owned by the user on Degen Chain via Blockscout API & RPC
  const scanUserNFTsOnDegenChain = async (userAddress) => {
    setIsScanning(true);
    setScanError("");

    try {
      const apiUrl = `https://explorer.degen.tips/api/v2/addresses/${userAddress}/nft`;
      const response = await fetch(apiUrl);
      const data = await response.json();

      let fetchedItems = [];

      if (data && Array.isArray(data.items) && data.items.length > 0) {
        fetchedItems = data.items.map((item, idx) => {
          const token = item.token || {};
          const id = item.id || "1";
          let img = item.image_url || token.icon_url;

          if (!img && item.metadata && item.metadata.image) {
            img = item.metadata.image;
          }

          if (img && img.startsWith("ipfs://")) {
            img = `https://ipfs.io/ipfs/${img.replace("ipfs://", "")}`;
          }

          return {
            id: `degen-${token.address || idx}-${id}`,
            contractAddress: token.address || "",
            tokenId: id,
            name: item.metadata?.name || `${token.name || "Degen NFT"} #${id}`,
            symbol: token.symbol || "NFT",
            tokenURI: item.token_url || "",
            image: img || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80",
            owner: userAddress
          };
        });
      }

      setWalletNFTs(fetchedItems);
    } catch (err) {
      console.error("Degen Chain NFT scan error:", err);
      setScanError("Could not auto-fetch NFTs from indexer. You can enter contract address & token ID manually below.");
    } finally {
      setIsScanning(false);
    }
  };

  // Toggle Selection for individual NFT card
  const toggleSelectNFT = (id) => {
    setSelectedNFTIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle Select All NFTs in collection
  const toggleSelectAll = () => {
    if (selectedNFTIds.length === walletNFTs.length) {
      setSelectedNFTIds([]);
    } else {
      setSelectedNFTIds(walletNFTs.map((n) => n.id));
    }
  };

  // Manual Inspect Form Submit
  const handleManualInspect = async (e) => {
    e.preventDefault();
    if (!customContract || !customTokenId) return;

    setIsScanning(true);
    setScanError("");

    try {
      const rpcUrl = CHAINS[666666666].rpcUrl;
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      const contract = new ethers.Contract(customContract, ERC721_ABI, provider);

      let name = "NFT Collection";
      let symbol = "NFT";
      let owner = ethers.ZeroAddress;
      let uri = "";

      try { name = await contract.name(); } catch (e) {}
      try { symbol = await contract.symbol(); } catch (e) {}
      try { owner = await contract.ownerOf(customTokenId); } catch (e) {
        throw new Error("Token ID does not exist on Degen Chain.");
      }
      try { uri = await contract.tokenURI(customTokenId); } catch (e) {}

      let resolvedImage = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80";

      if (uri.startsWith("ipfs://")) {
        try {
          const res = await fetch(`https://ipfs.io/ipfs/${uri.replace("ipfs://", "")}`);
          const meta = await res.json();
          if (meta.image) {
            resolvedImage = meta.image.startsWith("ipfs://")
              ? `https://ipfs.io/ipfs/${meta.image.replace("ipfs://", "")}`
              : meta.image;
          }
        } catch (e) {}
      }

      const manualNFT = {
        id: `manual-${customContract}-${customTokenId}`,
        contractAddress: customContract,
        tokenId: customTokenId,
        name: `${name} #${customTokenId}`,
        symbol,
        tokenURI: uri,
        image: resolvedImage,
        owner
      };

      setWalletNFTs((prev) => [manualNFT, ...prev]);
      setSelectedNFTIds([manualNFT.id]);
      setStep(2);
    } catch (err) {
      console.error(err);
      setScanError(err.message || "Failed to query NFT from Degen Chain RPC.");
    } finally {
      setIsScanning(false);
    }
  };

  const selectedNFTObjects = walletNFTs.filter((n) => selectedNFTIds.includes(n.id));

  // Step 2: Lock on Degen Chain (or Dry-Run Skip)
  const handleExecuteLock = async () => {
    if (selectedNFTObjects.length === 0) return;
    setIsProcessing(true);
    setProcessError("");

    try {
      const records = [];
      for (const nft of selectedNFTObjects) {
        const rescueRecord = await onRescueNFT(nft, isTestDryRun);
        records.push(rescueRecord);
      }
      setActiveRescues(records);
      setStep(3); // Advance to Base minting
    } catch (err) {
      console.error(err);
      setProcessError(err.message || "Lock transaction failed on Degen Chain.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Step 3: Claim on Base
  const handleExecuteClaim = async () => {
    if (activeRescues.length === 0) return;
    setIsProcessing(true);
    setProcessError("");

    try {
      const results = [];
      for (const rescueRecord of activeRescues) {
        const result = await onClaimNFTOnBase(rescueRecord);
        results.push(result);
      }
      setCompletedItems(results);
      setStep(4);
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 } });
    } catch (err) {
      console.error(err);
      setProcessError(err.message || "Claim transaction failed on Base.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setSelectedNFTIds([]);
    setActiveRescues([]);
    setCompletedItems([]);
    setStep(1);
    setProcessError("");
    setScanError("");
    if (account) scanUserNFTsOnDegenChain(account);
  };

  return (
    <div className="w-full max-w-4xl mx-auto glass-card rounded-2xl border-purple-500/20 p-6 sm:p-8 space-y-6 shadow-2xl bg-slate-900/90">
      
      {/* Wizard Header Progress */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 text-xs font-semibold">
        <div className={`flex items-center gap-2 ${step >= 1 ? "text-purple-400" : "text-slate-500"}`}>
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${step >= 1 ? "bg-purple-600 text-white" : "bg-slate-800"}`}>1</span>
          <span>Select NFT / Collection</span>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-700" />
        <div className={`flex items-center gap-2 ${step >= 2 ? "text-purple-400" : "text-slate-500"}`}>
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${step >= 2 ? "bg-purple-600 text-white" : "bg-slate-800"}`}>2</span>
          <span>{isTestDryRun ? "Test Attestation" : "Lock on Degen"}</span>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-700" />
        <div className={`flex items-center gap-2 ${step >= 3 ? "text-blue-400" : "text-slate-500"}`}>
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${step >= 3 ? "bg-blue-600 text-white" : "bg-slate-800"}`}>3</span>
          <span>Mint on Base</span>
        </div>
      </div>

      {/* Test Mode Dry-Run Banner */}
      {isTestDryRun && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-3">
          <TestTube className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Testing Mode Active:</strong> Original Degen Chain NFTs will <strong>NOT</strong> be locked or transferred. Attestations are generated directly for safe Base testing.
          </span>
        </div>
      )}

      {/* Error Alert */}
      {(scanError || processError) && (
        <div className="p-3.5 rounded-xl bg-red-950/50 border border-red-500/30 text-red-300 text-xs flex items-center gap-3">
          <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
          <span>{scanError || processError}</span>
        </div>
      )}

      {/* ================= STEP 1: SELECT NFT OR ENTIRE COLLECTION ================= */}
      {step === 1 && (
        <div className="space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white font-heading">Select NFTs or Collection to Rescue</h2>
              <p className="text-xs text-slate-400">Select individual tokens or multi-select an entire collection to batch rescue to Base.</p>
            </div>

            <div className="flex items-center gap-2">
              {walletNFTs.length > 0 && (
                <button
                  onClick={toggleSelectAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-950/40 hover:bg-purple-950/60 text-purple-300 text-xs font-semibold border border-purple-500/30"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>{selectedNFTIds.length === walletNFTs.length ? "Deselect All" : "Select All Collection"}</span>
                </button>
              )}

              {account && (
                <button
                  onClick={() => scanUserNFTsOnDegenChain(account)}
                  disabled={isScanning}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? "animate-spin text-purple-400" : ""}`} />
                  <span>Rescan Wallet</span>
                </button>
              )}
            </div>
          </div>

          {/* Wallet Connection Prompt if not connected */}
          {!account ? (
            <div className="p-8 text-center glass-card rounded-xl border-purple-500/20 bg-slate-950/60 space-y-4">
              <div className="w-12 h-12 rounded-full bg-purple-950/80 border border-purple-500/30 flex items-center justify-center mx-auto text-purple-300">
                <Wallet className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Connect Wallet to Read Your Degen NFTs</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Connect your Web3 wallet to automatically scan and display all your ERC-721 NFTs on Degen Chain.
                </p>
              </div>
              <button
                onClick={onConnectWallet}
                className="px-6 py-2.5 rounded-xl gradient-degen-base text-white text-xs font-bold shadow-lg hover:scale-105 transition-all inline-flex items-center gap-2"
              >
                <Wallet className="w-4 h-4" />
                <span>Connect Wallet</span>
              </button>
            </div>
          ) : (
            <>
              {/* Scanning Loader */}
              {isScanning ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="p-4 rounded-xl glass-card border-slate-800 space-y-3 animate-pulse">
                      <div className="aspect-square bg-slate-800 rounded-lg"></div>
                      <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                      <div className="h-3 bg-slate-800 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : walletNFTs.length > 0 ? (
                /* NFT Grid with Checkbox selection */
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {walletNFTs.map((nft) => {
                    const isSelected = selectedNFTIds.includes(nft.id);
                    return (
                      <div
                        key={nft.id}
                        onClick={() => toggleSelectNFT(nft.id)}
                        className={`cursor-pointer rounded-xl p-4 glass-card border transition-all relative ${
                          isSelected
                            ? "border-purple-500 bg-purple-950/30 ring-2 ring-purple-500/40"
                            : "border-slate-800 hover:border-purple-500/30"
                        }`}
                      >
                        {/* Checkbox Icon Indicator */}
                        <div className="absolute top-3 left-3 z-10 bg-slate-950/80 rounded-md p-1 border border-slate-700">
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-purple-400" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-500" />
                          )}
                        </div>

                        <div className="aspect-square rounded-lg overflow-hidden bg-slate-950 border border-slate-800 mb-3">
                          <img src={nft.image} alt={nft.name} className="w-full h-full object-cover" />
                        </div>

                        <div className="space-y-1">
                          <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 text-[10px] font-mono font-semibold">
                            #{nft.tokenId}
                          </span>
                          <h3 className="font-bold text-sm text-white truncate">{nft.name}</h3>
                          <p className="text-[11px] font-mono text-slate-400 truncate">{nft.contractAddress}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Empty Wallet NFTs State */
                <div className="p-6 text-center glass-card rounded-xl border-slate-800 bg-slate-950/60 space-y-3">
                  <p className="text-xs text-slate-300 font-medium">
                    No NFTs automatically indexed for address <code className="text-purple-300">{account.substring(0, 6)}...{account.substring(account.length - 4)}</code> on Degen Chain.
                  </p>
                </div>
              )}
            </>
          )}

          {/* Action Bar for Selected Tokens */}
          {selectedNFTIds.length > 0 && (
            <div className="p-4 rounded-xl glass-card border-purple-500/40 bg-purple-950/30 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">
                  {selectedNFTIds.length} NFT{selectedNFTIds.length > 1 ? "s" : ""} Selected
                </span>
                <span className="text-[11px] text-slate-400">
                  Ready to bridge to Base in {selectedNFTIds.length > 1 ? "Batch" : "Single"} transaction
                </span>
              </div>

              <button
                onClick={() => setStep(2)}
                className="px-6 py-2.5 rounded-xl gradient-degen-base text-white text-xs font-bold flex items-center gap-2 shadow-lg hover:scale-105 transition-all"
              >
                <span>Continue to Lock ({selectedNFTIds.length})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Manual Contract Fallback */}
          <div className="pt-4 border-t border-slate-800">
            <button
              onClick={() => setShowManualInput(!showManualInput)}
              className="text-xs text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{showManualInput ? "Hide Manual Contract Input" : "Or Add Custom Contract Address & Token ID manually"}</span>
            </button>

            {showManualInput && (
              <form onSubmit={handleManualInspect} className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 font-mono mb-1">Contract Address</label>
                    <input
                      type="text"
                      placeholder="0x..."
                      value={customContract}
                      onChange={(e) => setCustomContract(e.target.value.trim())}
                      className="w-full px-3 py-2 rounded-lg glass-input text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 font-mono mb-1">Token ID</label>
                    <input
                      type="text"
                      placeholder="e.g. 1"
                      value={customTokenId}
                      onChange={(e) => setCustomTokenId(e.target.value.trim())}
                      className="w-full px-3 py-2 rounded-lg glass-input text-xs font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!customContract || !customTokenId || isScanning}
                  className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700"
                >
                  Inspect Custom Token
                </button>
              </form>
            )}
          </div>

        </div>
      )}

      {/* ================= STEP 2: LOCK ON DEGEN CHAIN (OR DRY-RUN) ================= */}
      {step === 2 && selectedNFTObjects.length > 0 && (
        <div className="space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white font-heading">
              {isTestDryRun ? "Generate Test Attestation" : "Lock Tokens on Degen Chain"}
            </h2>
            <p className="text-xs text-slate-400">
              {isTestDryRun
                ? "Testing Mode: Skipping Degen-side lock transaction to preserve your original NFTs during testing."
                : `Locking ${selectedNFTObjects.length} token(s) in DegenNFTVault (${CONTRACT_ADDRESSES.DEGEN_VAULT}).`}
            </p>
          </div>

          {!isDegenChain && !isTestDryRun && (
            <div className="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-purple-300 text-xs flex items-center justify-between">
              <span>Switch wallet network to Degen Chain (666666666).</span>
              <button onClick={() => onSwitchChain(666666666)} className="px-3 py-1.5 rounded-lg bg-purple-600 text-white font-bold">
                Switch Network
              </button>
            </div>
          )}

          {/* Selected Tokens Summary List */}
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {selectedNFTObjects.map((nft) => (
              <div key={nft.id} className="flex items-center gap-4 p-3 rounded-xl glass-card border-slate-800 bg-slate-950/60 text-xs">
                <img src={nft.image} alt={nft.name} className="w-12 h-12 rounded-lg object-cover border border-slate-800" />
                <div className="flex-1 space-y-0.5">
                  <h4 className="font-bold text-white">{nft.name}</h4>
                  <p className="font-mono text-[11px] text-slate-400">{nft.contractAddress} • #{nft.tokenId}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between gap-3 pt-2">
            <button onClick={() => setStep(1)} className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">
              Back
            </button>
            <button
              onClick={handleExecuteLock}
              disabled={isProcessing}
              className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{isTestDryRun ? "Generate Test Proof (No Degen Lock)" : `Lock ${selectedNFTObjects.length} NFT(s) on Degen`}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 3: MINT ON BASE ================= */}
      {step === 3 && activeRescues.length > 0 && (
        <div className="space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white font-heading">Mint Rescued NFTs on Base</h2>
            <p className="text-xs text-slate-400">
              Relayer signatures generated for {activeRescues.length} NFT(s). Submit transaction on Base to claim 1:1 replicas.
            </p>
          </div>

          {!isBaseChain && (
            <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-500/30 text-blue-300 text-xs flex items-center justify-between">
              <span>Switch wallet network to Base (8453).</span>
              <button onClick={() => onSwitchChain(8453)} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold">
                Switch to Base
              </button>
            </div>
          )}

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {activeRescues.map((rescue, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-blue-500/30 text-xs font-mono space-y-1">
                <div className="flex justify-between text-slate-300 font-bold">
                  <span>{rescue.nft.name}</span>
                  <span className="text-blue-400">Rescue ID #{rescue.rescueId}</span>
                </div>
                <div className="text-[10px] text-slate-500 truncate">
                  Sig: {rescue.signature}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleExecuteClaim}
            disabled={isProcessing}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Minting on Base...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Mint {activeRescues.length} Rescued NFT(s) on Base</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* ================= STEP 4: COMPLETE ================= */}
      {step === 4 && completedItems.length > 0 && (
        <div className="text-center py-6 space-y-5">
          <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-white">{completedItems.length} NFT(s) Rescued to Base!</h2>
            <p className="text-xs text-slate-400">Successfully migrated from Degen Chain to Base with complete metadata intact.</p>
          </div>

          <button onClick={handleReset} className="px-6 py-2.5 rounded-xl gradient-degen-base text-white text-xs font-bold">
            Rescue More NFTs
          </button>
        </div>
      )}

    </div>
  );
}
