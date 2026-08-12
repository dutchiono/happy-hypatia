import React, { useState, useEffect } from "react";
import { DEGEN_SUNSET_DATE } from "../config/chains";
import { AlertTriangle, Clock, ShieldCheck, ExternalLink } from "lucide-react";

export function DegenCountdownBanner() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const diff = DEGEN_SUNSET_DATE - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full rounded-2xl glass-card border-purple-500/20 p-5 sm:p-6 bg-slate-900/80 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Warning Text */}
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Degen Chain Sunsetting Alert</span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold font-heading text-white">
            Migrate Your NFTs from <span className="text-purple-400">Degen Chain</span> to <span className="text-blue-400">Base</span>
          </h1>

          <p className="text-xs text-slate-300">
            Degen Chain (Chain ID <code className="text-purple-300">666666666</code>) is winding down on August 31, 2026. Enter your NFT contract address and token ID below to lock it on Degen Chain and mint a 1:1 replica on Base with metadata preserved.
          </p>
        </div>

        {/* Minimal Countdown Badge */}
        <div className="flex items-center gap-3 bg-slate-950/80 border border-purple-500/20 px-4 py-3 rounded-xl shrink-0">
          <Clock className="w-4 h-4 text-purple-400" />
          <div className="text-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Chain Sunset Countdown</span>
            <span className="font-mono font-bold text-white text-sm">
              {timeLeft.days}d : {timeLeft.hours}h : {timeLeft.minutes}m : {timeLeft.seconds}s
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
