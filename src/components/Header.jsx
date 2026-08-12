import React from "react";
import { CHAINS } from "../config/chains";
import { Wallet, ShieldCheck, HelpCircle, ShieldAlert, TestTube } from "lucide-react";

export function Header({
  account,
  chainId,
  isTestDryRun,
  onToggleTestDryRun,
  onConnectWallet,
  onSwitchChain,
  onOpenNetworkGuide
}) {
  const currentChain = CHAINS[chainId] || CHAINS[666666666];

  return (
    <header className="w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl gradient-degen-base p-0.5 shadow-md shadow-purple-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-sm font-bold text-white">
              🛟
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-black font-heading tracking-tight text-white">
              DEGEN<span className="text-purple-400">2BASE</span>
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 font-medium">
              NFT Rescue
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          
          {/* Test / Dry Run Toggle */}
          <button
            onClick={onToggleTestDryRun}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              isTestDryRun
                ? "bg-amber-500/10 text-amber-300 border-amber-500/40 hover:bg-amber-500/20"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
            }`}
            title="When active, Degen-side lock is bypassed so your original Degen NFTs are untouched during testing."
          >
            <TestTube className={`w-3.5 h-3.5 ${isTestDryRun ? "text-amber-400" : ""}`} />
            <span>{isTestDryRun ? "Test Mode (No Degen Lock)" : "Production Lock"}</span>
          </button>

          {/* Active Chain Badge / Switcher */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentChain.color }}></span>
            <span className="font-semibold text-slate-200">{currentChain.shortName}</span>
            
            <button
              onClick={() => onSwitchChain(chainId === 666666666 ? 8453 : 666666666)}
              className="ml-1 text-[11px] text-purple-400 hover:text-purple-300 font-medium underline"
            >
              Switch to {chainId === 666666666 ? "Base" : "Degen"}
            </button>
          </div>

          {/* RPC Setup Guide */}
          <button
            onClick={onOpenNetworkGuide}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1 transition-all"
            title="Degen Chain RPC Setup Guide"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">RPC Info</span>
          </button>

          {/* Wallet Button */}
          {account ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-purple-200 text-xs font-mono font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{account.substring(0, 6)}...{account.substring(account.length - 4)}</span>
            </div>
          ) : (
            <button
              onClick={onConnectWallet}
              className="flex items-center gap-2 px-4 py-2 rounded-xl gradient-degen-base text-white text-xs font-bold shadow-md shadow-purple-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Wallet className="w-4 h-4" />
              <span>Connect Wallet</span>
            </button>
          )}

        </div>

      </div>
    </header>
  );
}
