/**
 * @file MonthlyCalendar.tsx
 * @description Monthly calendar consistency tracker heatmap matching color rules based on completion rate.
 * @module components/dashboard/MonthlyCalendar
 */

import React, { useState } from 'react';
import { Calendar, Flame, Target } from 'lucide-react';
import { cn } from '../../lib/utils';

interface DayActivity {
  date: string;
  label: string;
  rate: number;
  tasksCount: number;
  completedCount: number;
}

interface MonthlyCalendarProps {
  activityGrid: DayActivity[];
  totalSessions: number;
  averageRate: number;
}

export default function MonthlyCalendar({ activityGrid, totalSessions, averageRate }: MonthlyCalendarProps) {
  const [hoveredDay, setHoveredDay] = useState<DayActivity | null>(null);

  // Determine grid box color matching explicit user specifications
  const getBoxColor = (day: DayActivity) => {
    if (day.tasksCount === 0) {
      return 'bg-slate-900 border border-white/[0.02] hover:bg-slate-850';
    }
    const rate = day.rate;
    if (rate === 0) {
      return 'bg-slate-800 border border-slate-700 hover:bg-slate-750';
    }
    if (rate <= 40) {
      // 1-40% -> merah muda (pink/coral red)
      return 'bg-rose-500/20 border border-rose-500/40 text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.1)] hover:bg-rose-500/30';
    }
    if (rate <= 70) {
      // 41-70% -> kuning / amber
      return 'bg-amber-500/20 border border-amber-500/40 text-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.1)] hover:bg-amber-500/30';
    }
    // 71-100% -> hijau / emerald
    return 'bg-emerald-500/20 border border-emerald-500/40 text-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.15)] hover:bg-emerald-500/30';
  };

  return (
    <div className="bg-[#080A0F] border border-white/5 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between h-full group">
      {/* Background ambient radial aura */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#10B981]/[0.01] rounded-full blur-3xl pointer-events-none" />

      <div className="space-y-4">
        {/* Title */}
        <div className="flex justify-between items-center border-b border-white/5 pb-4">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-500" />
            Heatmap Konsistensi 30 Hari Terakhir
          </h4>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-tighter">
            Total Sesi: {totalSessions}
          </span>
        </div>

        {/* Info Grid Summary row */}
        <div className="grid grid-cols-2 gap-3 p-3 bg-[#050608] border border-white/5 rounded-xl text-center">
          <div>
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Bulan Ini</span>
            <span className="text-md font-bold text-emerald-400 mono">{averageRate}% <span className="text-[9px] text-[#8B949E] font-sans font-medium">avg</span></span>
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Total Aktivitas</span>
            <span className="text-md font-bold text-white mono">{totalSessions} <span className="text-[9px] text-[#8B949E] font-sans font-medium">sesi</span></span>
          </div>
        </div>

        {/* Heatmap Grid wrapper */}
        <div className="pt-2">
          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
            {activityGrid.map((day, idx) => (
              <div
                key={day.date}
                className={cn(
                  "aspect-square rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all duration-200 relative",
                  getBoxColor(day)
                )}
                onMouseEnter={() => setHoveredDay(day)}
                onMouseLeave={() => setHoveredDay(null)}
              >
                <span className="text-[10px] font-semibold opacity-70 font-mono select-none">
                  {day.date.substring(8, 10)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-[10px] text-slate-500 border-t border-white/5 font-mono">
          <span className="font-semibold text-slate-400">Legend:</span>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded bg-slate-900 border border-white/5" />
            <span>Nol</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded bg-rose-500/20 border border-rose-500/40" />
            <span>1-40%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded bg-amber-500/20 border border-amber-500/40" />
            <span>41-70%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-emerald-500/40" />
            <span>71-100%</span>
          </div>
        </div>
      </div>

      {/* Floating active tooltip content box */}
      <div className="h-10 mt-4 flex items-center justify-start text-[11px] leading-relaxed">
        {hoveredDay ? (
          <div className="text-slate-300 font-mono bg-slate-950/60 px-3 py-1.5 rounded-lg border border-white/5 w-full flex justify-between items-center animate-fadeIn">
            <span>📅 {hoveredDay.label}</span>
            <span className="font-bold text-emerald-400">
              {hoveredDay.tasksCount > 0 
                ? `${hoveredDay.completedCount}/${hoveredDay.tasksCount} Selesai (${hoveredDay.rate}%)` 
                : 'Tidak ada sesi terdaftar'}
            </span>
          </div>
        ) : (
          <p className="text-slate-500 italic">Sorot salah satu kotak tanggal untuk detail riwayat harian.</p>
        )}
      </div>
    </div>
  );
}
