import React from "react";
import { Activity, ExternalLink, ArrowRight, ShieldCheck, Clock } from "lucide-react";

export function ActivityLog({ activities }) {
  return (
    <div className="glass-card rounded-2xl border-purple-500/20 p-6 space-y-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-bold font-heading text-white">Live Rescue Activity Log</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Live RPC Stream</span>
        </div>
      </div>

      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {activities.map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-purple-500/30 transition-all text-xs gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-950/60 border border-purple-500/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-purple-300" />
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-200">{item.tokenName}</span>
                  <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] font-mono text-purple-300">
                    #{item.tokenId}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span>Degen Chain ({item.user.substring(0, 6)}...)</span>
                  <ArrowRight className="w-3 h-3 text-purple-400" />
                  <span className="text-blue-400">Base</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 text-[11px]">
              <div className="flex items-center gap-1 text-slate-500">
                <Clock className="w-3.5 h-3.5" />
                <span>{item.timeAgo}</span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`https://explorer.degen.tips/tx/${item.degenTxHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2 py-1 rounded bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-mono transition-all flex items-center gap-1"
                >
                  <span>Degen Tx</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>

                <a
                  href={`https://basescan.org/tx/${item.baseTxHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2 py-1 rounded bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-mono transition-all flex items-center gap-1"
                >
                  <span>Base Tx</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
