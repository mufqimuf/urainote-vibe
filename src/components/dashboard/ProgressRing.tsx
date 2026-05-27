/**
 * @file ProgressRing.tsx
 * @description Highly visual SVG radial progress ring matching the neon theme values.
 * @module components/dashboard/ProgressRing
 */

import React from 'react';

interface ProgressRingProps {
  percentage: number;
}

export default function ProgressRing({ percentage }: ProgressRingProps) {
  const radius = 64;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  
  // Guard values inside bounds [0, 100]
  const clampedPercentage = Math.max(0, Math.min(100, percentage));
  const strokeDashoffset = circumference - (clampedPercentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-[#080A0F] border border-white/5 rounded-2xl relative overflow-hidden group">
      {/* Background ambient radial aura */}
      <div className="absolute inset-0 bg-emerald-500/[0.01] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#10B981]/[0.02] rounded-full blur-2xl pointer-events-none group-hover:bg-[#10B981]/[0.04] transition-all" />

      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 font-mono">Progress Ring</h4>

      <div className="relative w-40 h-40 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90">
          {/* Track Circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            className="stroke-slate-800/60"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Animated Glow Filter Circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            className="stroke-[#10B981] opacity-30 blur-[2px] transition-all duration-1000 ease-out"
            strokeWidth={strokeWidth + 2}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
          {/* Foreground Active Ring */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            className="stroke-[#10B981] transition-all duration-1000 ease-out"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        {/* Floating Metrics */}
        <div className="absolute flex flex-col items-center text-center">
          <span className="text-3xl font-bold text-white tracking-tight mono">
            {clampedPercentage}<span className="text-xs text-slate-500 font-sans">%</span>
          </span>
          <span className="text-[9px] font-extrabold uppercase font-mono tracking-wider text-emerald-400 mt-1">Selesai</span>
        </div>
      </div>

      <div className="mt-4 text-center">
        <p className="text-[11px] text-slate-400 leading-relaxed max-w-xs font-sans">
          {clampedPercentage === 100 
            ? '🚀 Sempurna! Semua target hari ini tercapai.' 
            : clampedPercentage >= 70
              ? '⚡ Kerja bagus! Menyisakan beberapa langkah lagi.'
              : clampedPercentage >= 40
                ? '☕ Teruskan! Anda berada di jalur konsisten.'
                : clampedPercentage > 0
                  ? '🌱 Berjalan mantap! Pertahankan momentum Anda.'
                  : '😴 Waktunya memulai langkah pertama Anda.'}
        </p>
      </div>
    </div>
  );
}
