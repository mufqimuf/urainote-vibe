/**
 * @file DailyStats.tsx
 * @description Metric card row mapping daily totals, completed items, remainder, and streak counter.
 * @module components/dashboard/DailyStats
 */

import React from 'react';
import { CheckCircle2, ListTodo, Flame, Hourglass } from 'lucide-react';

interface DailyStatsProps {
  totalCount: number;
  completedCount: number;
  remainingCount: number;
  streak: number;
  progressPercent: number;
}

export default function DailyStats({
  totalCount,
  completedCount,
  remainingCount,
  streak,
  progressPercent,
}: DailyStatsProps) {
  const cards = [
    {
      title: 'Hari Ini',
      value: new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }),
      meta: `Progres Harian: ${progressPercent}%`,
      icon: ListTodo,
      color: 'text-sky-400',
      bgColor: 'bg-sky-500/5'
    },
    {
      title: 'Tugas Selesai',
      value: `${completedCount} / ${totalCount}`,
      meta: `${remainingCount} tugas tersisa untuk hari ini`,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/5'
    },
    {
      title: 'Sisa Agenda',
      value: `${remainingCount} Kegiatan`,
      meta: `Estimasi sekitar ${remainingCount * 30} menit`,
      icon: Hourglass,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/5'
    },
    {
      title: 'Streak Harian',
      value: `🔥 ${streak} Hari`,
      meta: streak > 0 ? 'Pertahankan momentum Anda!' : 'Mulai sela hari beruntun Anda!',
      icon: Flame,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/5'
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full animate-fadeIn">
      {cards.map((card, i) => {
        const IconComponent = card.icon;
        return (
          <div 
            key={i} 
            className="bg-[#080A0F] border border-white/5 rounded-2xl p-5 flex items-start justify-between relative overflow-hidden shadow-md group hover:border-[#10B981]/20 transition-all"
          >
            {/* Ambient Background block */}
            <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-20 pointer-events-none ${card.bgColor}`} />

            <div className="space-y-2 relative">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono block">
                {card.title}
              </span>
              <h2 className="text-lg font-bold text-white tracking-tight leading-none font-sans">
                {card.value}
              </h2>
              <p className="text-[11px] text-slate-400 font-sans font-medium">
                {card.meta}
              </p>
            </div>

            <div className={`p-2.5 rounded-xl ${card.bgColor} ${card.color} shrink-0`}>
              <IconComponent className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
