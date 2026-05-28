/**
 * @file TopBar.tsx
 * @description Command deck top bar featuring high-tech telemetry indicators aligning with the active theme style.
 * @module components/layout/TopBar
 */

import React, { useState, useEffect } from 'react';
import { ShieldCheck, Cpu, Menu } from 'lucide-react';

interface TopBarProps {
  currentApiKeyConfigured: boolean;
  activeSessionTitle?: string;
  onMenuClick: () => void; // Kabel baru untuk membuka menu
}

export default function TopBar({ currentApiKeyConfigured, activeSessionTitle, onMenuClick }: TopBarProps) {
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
    <header className="h-16 border-b border-white/5 bg-[#080A0F] flex items-center justify-between px-4 md:px-8 backdrop-blur-md relative shrink-0">

      {/* SISI KIRI: Tombol Hamburger (HP) + Core Signal */}
      <div className="flex items-center gap-3">
        {/* Tombol Hamburger Menu khusus Mobile */}
        <button
          onClick={onMenuClick}
          className="block md:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#10B981] shadow-[0_0_10px_#10b981]"></span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] font-bold tracking-widest text-[#10B981] uppercase font-mono leading-none">
            System Core Active
          </span>
          <span className="text-[9px] text-slate-500 font-sans tracking-wide mt-0.5 max-w-[120px] sm:max-w-none truncate">
            {activeSessionTitle || 'Mode Personal Terisolasi'}
          </span>
        </div>
      </div>

      {/* SISI TENGAH: Indikator Telemetri & Jam (Otomatis hilang di HP) */}
      <div className="hidden md:flex items-center gap-5 text-xs font-mono text-slate-500 uppercase tracking-widest">
        <span>Session ID: URAI-31-M</span>
        <span className="h-4 w-[1px] bg-white/5" />
        <span>Latency: {latency}ms</span>
        <span className="h-4 w-[1px] bg-white/5" />
        <span className="text-slate-300 font-semibold">{time}</span>
      </div>

      {/* SISI KANAN: Status AI & Akun (Mengecil secara anggun di HP) */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-[9px] sm:text-[10px] font-mono text-slate-400">
          ROOT
        </div>

        {currentApiKeyConfigured ? (
          <div className="px-2.5 py-1 rounded border border-emerald-500/20 bg-emerald-500/5 text-[9px] sm:text-[10px] font-mono text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI: CONFIGURED</span>
            <span className="inline sm:hidden">AI</span>
          </div>
        ) : (
          <div className="px-2.5 py-1 rounded border border-rose-500/20 bg-rose-500/5 text-[9px] sm:text-[10px] font-mono text-rose-400 flex items-center gap-1 animate-pulse">
            <span className="hidden sm:inline">AI: MISSING</span>
            <span className="inline sm:hidden">ERR</span>
          </div>
        )}
      </div>
    </header>
  );
}