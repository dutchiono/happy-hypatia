import React from "react";
import { ExternalLink, ShieldCheck, Layers, Sparkles } from "lucide-react";

export function RescuedGallery({ rescuedNFTs }) {
  if (!rescuedNFTs || rescuedNFTs.length === 0) {
    return (
      <div className="glass-card rounded-2xl border-slate-800 p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
          <Layers className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-200">No Rescued NFTs Yet</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Start the rescue wizard to migrate your Degen Chain NFTs over to Base.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-heading text-white">Your Rescued Base Gallery</h2>
          <p className="text-xs text-slate-400">Tokens successfully migrated from Degen Chain to Base.</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-bold font-mono">
          {rescuedNFTs.length} Tokens Rescued
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {rescuedNFTs.map((item, idx) => (
          <div key={idx} className="glass-card rounded-xl border-blue-500/20 p-4 space-y-3 glass-card-hover">
            <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-900 border border-slate-800">
              <img src={item.image || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80"} alt={item.name} className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-blue-950/80 backdrop-blur-md text-[10px] font-semibold text-blue-300 border border-blue-500/30">
                Base ERC-721
              </div>
              <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md text-[10px] font-mono text-slate-300 border border-slate-800">
                #{item.tokenId}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-white truncate">{item.name}</h3>
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              </div>
              <p className="text-[10px] font-mono text-slate-400 truncate">Orig: {item.originalTokenContract}</p>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">Chain: Base (8453)</span>
              <a
                href={`https://basescan.org/address/${item.baseNFTAddress || item.contractAddress}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium"
              >
                <span>BaseScan</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
