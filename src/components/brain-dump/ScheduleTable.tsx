/**
 * @file ScheduleTable.tsx
 * @description Interactive scheduler editor displaying and editing AI task breakdown.
 * @module components/brain-dump/ScheduleTable
 */

import React, { useState } from 'react';
import { Task, CategoryType } from '../../lib/types';
import { Trash2, ArrowUp, ArrowDown, Plus, Check, Edit2, Play } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ScheduleTableProps {
  tasks: Task[];
  startTime: string;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onReorder: (index: number, direction: 'up' | 'down') => void;
  onDelete: (id: string) => void;
  onAddTask: (name: string, duration: number, category: string) => void;
  onSaveSchedule: () => void;
  onReset: () => void;
}

export default function ScheduleTable({
  tasks,
  startTime,
  onUpdateTask,
  onReorder,
  onDelete,
  onAddTask,
  onSaveSchedule,
  onReset,
}: ScheduleTableProps) {
  // Inline edit state
  const [editingCell, setEditingCell] = useState<{ id: string; field: 'name' | 'duration' } | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  // Manual new task form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskDuration, setNewTaskDuration] = useState('30');
  const [newTaskCategory, setNewTaskCategory] = useState<string>('coding');

  // Trigger editing cell focus
  const startEditing = (task: Task, field: 'name' | 'duration') => {
    setEditingCell({ id: task.id, field });
    setEditValue(field === 'name' ? task.name : String(task.duration_minutes));
  };

  const handleSaveEdit = (id: string) => {
    if (!editingCell) return;

    if (editingCell.field === 'name') {
      onUpdateTask(id, { name: editValue });
    } else {
      const minutes = parseInt(editValue, 10);
      onUpdateTask(id, { duration_minutes: isNaN(minutes) ? 30 : minutes });
    }
    setEditingCell(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>, id: string) => {
    if (e.key === 'Enter') {
      handleSaveEdit(id);
    } else if (e.key === 'Escape') {
      setEditingCell(null);
    }
  };

  const handleAddNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;

    onAddTask(
      newTaskName,
      parseInt(newTaskDuration, 10) || 30,
      newTaskCategory
    );

    // Reset form
    setNewTaskName('');
    setNewTaskDuration('30');
    setShowAddForm(false);
  };

  // Maps categories with premium badge styling
  const getCategoryColor = (category: CategoryType) => {
    switch (category) {
      case 'coding':
        return 'bg-sky-500/10 text-sky-400 border border-sky-500/20';
      case 'belajar':
        return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case 'istirahat':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'meeting':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  return (
    <div className="bg-[#080A0F] border border-white/5 rounded-2xl p-6 space-y-6 shadow-xl animate-fadeIn">
      {/* Table Header Header controls */}
      {/* Table Header Header controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
        <div className="max-w-xl">
          <h3 className="text-md font-bold text-white uppercase tracking-wider font-sans flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] system-dot-pulse inline-block"></span>
            Susunan Jadwal Terurai
          </h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Klik dua kali pada <strong className="text-emerald-400 font-medium">Nama</strong> atau <strong className="text-emerald-400 font-medium">Durasi</strong> untuk mengubahnya. Perubahan durasi akan menyinkronkan jam selanjutnya secara otomatis.
          </p>
        </div>

        {/* Pembungkus tombol dibuat flex-wrap sebagai pengaman lapis kedua */}
        <div className="flex gap-2 w-full md:w-auto flex-wrap sm:flex-nowrap justify-end">
          <button
            type="button"
            onClick={onReset}
            className="flex-1 sm:flex-none py-2 px-4 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            🔄 Urai Ulang
          </button>

          <button
            type="button"
            onClick={onSaveSchedule}
            className="flex-1 sm:flex-none py-2 px-5 rounded-xl text-xs font-bold bg-[#10B981] hover:bg-emerald-600 text-slate-950 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)] whitespace-nowrap"
          >
            💾 Simpan Jadwal
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto rounded-xl border border-white/5 bg-[#050608]">
        <table className="w-full text-left border-collapse table-auto">
          <thead>
            <tr className="border-b border-white/5 bg-slate-950/40 text-[10px] font-mono uppercase text-slate-500 tracking-wider">
              <th className="py-3.5 px-4 font-semibold text-center w-12">No</th>
              <th className="py-3.5 px-4 font-semibold">Nama Kegiatan / Tugas</th>
              <th className="py-3.5 px-4 font-semibold w-24">Durasi</th>
              <th className="py-3.5 px-4 font-semibold w-20 text-center">Mulai</th>
              <th className="py-3.5 px-4 font-semibold w-20 text-center">Selesai</th>
              <th className="py-3.5 px-4 font-semibold w-28">Kategori</th>
              <th className="py-3.5 px-4 font-semibold w-28 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-xs text-slate-500 font-mono">
                  Belum ada draf jadwal. Masukkan brain dump di atas terlebih dahulu untuk membuat daftar.
                </td>
              </tr>
            ) : (
              tasks.map((task, index) => {
                const isEditingName = editingCell?.id === task.id && editingCell?.field === 'name';
                const isEditingDuration = editingCell?.id === task.id && editingCell?.field === 'duration';

                return (
                  <tr
                    key={task.id}
                    className={cn(
                      "hover:bg-white/[0.02] transition-colors group",
                      task.is_rest ? "opacity-60 bg-emerald-500/[0.01]" : ""
                    )}
                  >
                    {/* Index */}
                    <td className="py-4 px-4 text-center text-xs font-mono text-slate-600">
                      {String(index + 1).padStart(2, '0')}
                    </td>

                    {/* Task Name Column */}
                    <td className="py-4 px-4">
                      {isEditingName ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={() => handleSaveEdit(task.id)}
                            onKeyDown={(e) => handleKeyPress(e, task.id)}
                            className="bg-[#0A0B10] border border-[#10B981] rounded px-2 py-1 text-xs text-white focus:outline-none w-full font-sans"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveEdit(task.id)}
                            className="p-1 rounded bg-[#10B981]/20 hover:bg-[#10B981]/30 text-[#10B981]"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          className="text-xs font-medium text-slate-200 cursor-pointer hover:border-b hover:border-dashed hover:border-emerald-400 inline-block max-w-sm truncate"
                          onDoubleClick={() => startEditing(task, 'name')}
                          title="Klik dua kali untuk mengedit"
                        >
                          {task.name}
                        </div>
                      )}

                      {/* Optional Notes */}
                      {task.notes && (
                        <p className="text-[10px] text-slate-500 italic mt-0.5 line-clamp-1 group-hover:line-clamp-none transition-all">
                          {task.notes}
                        </p>
                      )}
                    </td>

                    {/* Duration Column */}
                    <td className="py-4 px-4">
                      {isEditingDuration ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="1"
                            max="360"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={() => handleSaveEdit(task.id)}
                            onKeyDown={(e) => handleKeyPress(e, task.id)}
                            className="bg-[#0A0B10] border border-[#10B981] rounded px-1.5 py-0.5 text-xs text-white focus:outline-none w-14 text-center font-mono"
                            autoFocus
                          />
                          <span className="text-[10px] text-slate-500">m</span>
                        </div>
                      ) : (
                        <div
                          className="text-xs font-mono text-slate-300 font-medium cursor-pointer hover:border-b hover:border-dashed hover:border-emerald-400 inline-flex items-center gap-1"
                          onDoubleClick={() => startEditing(task, 'duration')}
                          title="Klik dua kali untuk mengedit"
                        >
                          <span>{task.duration_minutes}</span>
                          <span className="text-[10px] text-slate-500">menit</span>
                        </div>
                      )}
                    </td>

                    {/* Start Time (hh:mm) */}
                    <td className="py-4 px-4 text-center text-xs font-mono text-emerald-400">
                      {task.start_time || '00:00'}
                    </td>

                    {/* End Time (hh:mm) */}
                    <td className="py-4 px-4 text-center text-xs font-mono text-slate-400">
                      {task.end_time || '00:00'}
                    </td>

                    {/* Category Label badge */}
                    <td className="py-4 px-4">
                      <select
                        value={task.category}
                        onChange={(e) => onUpdateTask(task.id, {
                          category: e.target.value as CategoryType,
                          is_rest: e.target.value === 'istirahat'
                        })}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-transparent outline-none cursor-pointer text-center",
                          getCategoryColor(task.category)
                        )}
                      >
                        <option value="coding" className="bg-[#050608] text-sky-400">Coding</option>
                        <option value="belajar" className="bg-[#050608] text-purple-400">Belajar</option>
                        <option value="istirahat" className="bg-[#050608] text-emerald-400">Jeda</option>
                        <option value="meeting" className="bg-[#050608] text-amber-400">Meeting</option>
                        <option value="lainnya" className="bg-[#050608] text-slate-400">Umum</option>
                      </select>
                    </td>

                    {/* Actions Row */}
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => onReorder(index, 'up')}
                          disabled={index === 0}
                          className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white disabled:opacity-20"
                          title="Geser Atas"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onReorder(index, 'down')}
                          disabled={index === tasks.length - 1}
                          className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white disabled:opacity-20"
                          title="Geser Bawah"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(task.id)}
                          className="p-1 rounded hover:bg-rose-500/10 text-slate-400 hover:text-rose-400"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Manual Task Add Overlay Form */}
      {showAddForm ? (
        <form onSubmit={handleAddNewTask} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
          <h4 className="text-xs font-bold text-[#10B981] font-mono uppercase tracking-widest">Tambah Tugas Manual</h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              placeholder="Contoh: Menulis draf API spec"
              className="md:col-span-1.5 bg-[#0A0B10] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#10B981]"
            />

            <div className="flex gap-2">
              <input
                type="number"
                min="5"
                required
                value={newTaskDuration}
                onChange={(e) => setNewTaskDuration(e.target.value)}
                placeholder="30"
                className="w-20 bg-[#0A0B10] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#10B981] text-center font-mono"
              />
              <span className="text-xs text-slate-500 self-center">menit</span>
            </div>

            <select
              value={newTaskCategory}
              onChange={(e) => setNewTaskCategory(e.target.value)}
              className="bg-[#0A0B10] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-[#10B981]"
            >
              <option value="coding">Coding</option>
              <option value="belajar font-sans">Belajar</option>
              <option value="istirahat">Istirahat / Jeda</option>
              <option value="meeting">Meeting</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="py-1 px-3 rounded-lg text-xs font-sans text-slate-400 hover:text-white"
            >
              Batal
            </button>
            <button
              type="submit"
              className="py-1 px-4 rounded-lg text-xs font-bold bg-[#10B981]/20 border border-[#10B981]/30 hover:bg-[#10B981]/30 text-[#10B981]"
            >
              Konfirmasi
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setNewTaskName('');
            setNewTaskDuration('30');
            setShowAddForm(true);
          }}
          className="w-full py-2.5 border border-dashed border-white/10 rounded-xl text-xs font-semibold text-slate-400 hover:text-[#10B981] hover:border-[#10B981]/30 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Tambah Kegiatan Baru
        </button>
      )}
    </div>
  );
}
