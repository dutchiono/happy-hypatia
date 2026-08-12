import React from "react";
import { CHAINS } from "../config/chains";
import { X, Copy, ExternalLink, Check, Network, HelpCircle } from "lucide-react";

export function NetworkGuideModal({ isOpen, onClose, onAddNetwork }) {
  const [copied, setCopied] = React.useState(false);
  if (!isOpen) return null;

  const degenChain = CHAINS[666666666];

  const handleCopyRpc = () => {
    navigator.clipboard.writeText(degenChain.rpcUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg glass-card rounded-2xl border-purple-500/30 p-6 space-y-6 bg-slate-900 shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold font-heading text-white">Add Degen Chain to Wallet</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Network Details Card */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs">
          <div className="flex justify-between border-b border-slate-900 pb-2">
            <span className="text-slate-500">Network Name:</span>
            <span className="text-purple-300 font-bold">{degenChain.name}</span>
          </div>
          <div className="flex justify-between border-b border-slate-900 pb-2">
            <span className="text-slate-500">Chain ID:</span>
            <span className="text-slate-200 font-bold">{degenChain.chainId}</span>
          </div>
          <div className="flex justify-between items-center border-b border-slate-900 pb-2">
            <span className="text-slate-500">RPC URL:</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-200">{degenChain.rpcUrl}</span>
              <button onClick={handleCopyRpc} className="text-slate-400 hover:text-white">
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
          <div className="flex justify-between border-b border-slate-900 pb-2">
            <span className="text-slate-500">Currency Symbol:</span>
            <span className="text-slate-200">{degenChain.nativeCurrency.symbol}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Explorer:</span>
            <a href={degenChain.explorerUrl} target="_blank" rel="noreferrer" className="text-purple-400 hover:underline flex items-center gap-1">
              <span>{degenChain.explorerUrl}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={() => onAddNetwork(666666666)}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl gradient-degen-base text-white text-xs font-bold shadow-lg hover:scale-[1.02] transition-all"
          >
            <span>Auto-Add Degen Chain to MetaMask</span>
          </button>
        </div>

      </div>
    </div>
  );
}
