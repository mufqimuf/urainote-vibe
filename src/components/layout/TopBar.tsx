/**
 * @file TopBar.tsx
 * @description Command deck top bar featuring high-tech telemetry indicators aligning with the active theme style.
 * @module components/layout/TopBar
 */

import React, { useState, useEffect } from 'react';
import { ShieldCheck, HardDrive, Cpu, Wifi } from 'lucide-react';

interface TopBarProps {
  currentApiKeyConfigured: boolean;
  activeSessionTitle?: string;
}

export default function TopBar({ currentApiKeyConfigured, activeSessionTitle }: TopBarProps) {
  const [time, setTime] = useState<string>('');
  const [latency, setLatency] = useState<number>(12);

  // Auto update clock every minute
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB');
    };
    
    updateTime();
    const interval = setInterval(updateTime, 60000);

    // Random noise for telemetry look
    const valInt = setInterval(() => {
      setLatency(prev => Math.max(8, Math.min(45, prev + (Math.random() > 0.5 ? 2 : -2))));
    }, 4000);

    return () => {
      clearInterval(interval);
      clearInterval(valInt);
    };
  }, []);

  return (
    <header className="h-16 border-b border-white/5 bg-[#080A0F] flex items-center justify-between px-8 backdrop-blur-md relative shrink-0">
      {/* Active System Core Signal */}
      <div className="flex items-center gap-3">
        <div className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#10B981] shadow-[0_0_10px_#10b981]"></span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold tracking-widest text-[#10B981] uppercase font-mono leading-none">
            System Core Active
          </span>
          <span className="text-[9px] text-slate-500 font-sans tracking-wide mt-0.5">
            {activeSessionTitle || 'Mode Personal Terisolasi'}
          </span>
        </div>
      </div>

      {/* Center panel showing local clock */}
      <div className="hidden md:flex items-center gap-5 text-xs font-mono text-slate-500 uppercase tracking-widest">
        <span>Session ID: URAI-31-M</span>
        <span className="h-4 w-[1px] bg-white/5" />
        <span>Latency: {latency}ms</span>
        <span className="h-4 w-[1px] bg-white/5" />
        <span className="text-slate-300 font-semibold">{time}</span>
      </div>

      {/* Right panel showing authentication/setup variables */}
      <div className="flex items-center gap-3">
        <div className="px-3 py-1 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-slate-400">
          USER: ADMIN_ROOT
        </div>

        {currentApiKeyConfigured ? (
          <div className="px-3 py-1 rounded border border-emerald-500/20 bg-emerald-500/5 text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AI: CONFIGURED</span>
          </div>
        ) : (
          <div className="px-3 py-1 rounded border border-rose-500/20 bg-rose-500/5 text-[10px] font-mono text-rose-400 flex items-center gap-1.5 animate-pulse">
            <Cpu className="w-3.5 h-3.5" />
            <span>AI: MISSING</span>
          </div>
        )}
      </div>
    </header>
  );
}
