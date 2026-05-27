/**
 * @file BrainDumpInput.tsx
 * @description Rich textarea input with word tracking, draft auto-saving, and AI initiation indicators.
 * @module components/brain-dump/BrainDumpInput
 */

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Clock, AlertCircle } from 'lucide-react';

interface BrainDumpInputProps {
  onUrai: (text: string, startTime: string) => void;
  loading: boolean;
  errorMsg: string | null;
  initialText?: string;
  initialStartTime?: string;
  activeSessionId?: string;
  isEditingMode?: boolean;
  hasUncompletedTasks?: boolean;
  onTypeOnEmpty?: () => boolean;
}

export default function BrainDumpInput({ 
  onUrai, 
  loading, 
  errorMsg,
  initialText = '',
  initialStartTime = '08:00',
  activeSessionId,
  isEditingMode = false,
  hasUncompletedTasks = false,
  onTypeOnEmpty
}: BrainDumpInputProps) {
  const [text, setText] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [wordCount, setWordCount] = useState(0);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Synchronize when active session or editing mode changes
  useEffect(() => {
    if (isEditingMode) {
      if (initialText) {
        setText(initialText);
        calculateWords(initialText);
      } else {
        const savedDraft = localStorage.getItem('urainote_draft_text');
        if (savedDraft) {
          setText(savedDraft);
          calculateWords(savedDraft);
        } else {
          setText('');
          setWordCount(0);
        }
      }
    } else {
      // If we are NOT in editing mode, start with an empty text field so user can type a fresh entry
      setText('');
      setWordCount(0);
    }

    if (initialStartTime) {
      setStartTime(initialStartTime);
    }
  }, [activeSessionId, initialText, initialStartTime, isEditingMode]);

  // Recalculate word count and trigger autosave
  const calculateWords = (str: string) => {
    const trimmed = str.trim();
    if (!trimmed) {
      setWordCount(0);
      return;
    }
    const words = trimmed.split(/\s+/);
    setWordCount(words.length);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;

    // Check if we should warn about uncompleted tasks first
    if (!isEditingMode && hasUncompletedTasks && newText.trim().length > 0 && onTypeOnEmpty) {
      const handled = onTypeOnEmpty();
      if (handled) {
        return; // Halt editing to trigger parent modal
      }
    }

    setText(newText);
    calculateWords(newText);

    // Auto-save debounce
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = setTimeout(() => {
      localStorage.setItem('urainote_draft_text', newText);
    }, 2000);
  };

  // Shortcut triggers
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (wordCount < 10 && !loading) {
      return;
    }
    onUrai(text, startTime);
  };

  const loadExample = () => {
    const example = "Hari ini saya mau merapikan kode login Supabase yang kemarin eror. Habis itu mau review PR (Pull Request) dari Aldi jam 11 siang. Makan siang jam 12 trus nonton youtube santai. Oh iya, ada meeting jam 15:00 sore sama client baru buat bahas requirements. Sebelum meeting itu harusnya draf proposal sudah siap di-email.";
    setText(example);
    calculateWords(example);
    localStorage.setItem('urainote_draft_text', example);
  };

  return (
    <div className="bg-[#161B22] border border-[#2A3A4A] rounded-2xl p-6 shadow-md relative overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div>
          <h3 className="text-md font-bold text-white font-sans flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#00B4D8]" /> Curahkan Kekacauan Pikiranmu (Brain Dump)
          </h3>
          <p className="text-xs text-[#8B949E] mt-0.5">Tulis bebas semua pikiran, rencana, dan tugas berantakan hari ini.</p>
        </div>

        {/* Time Input Selector */}
        <div className="flex items-center gap-2 bg-[#1C2430] border border-[#30363D] px-3 py-1.5 rounded-xl">
          <Clock className="w-4 h-4 text-[#8B949E]" />
          <span className="text-xs text-[#8B949E] font-medium font-sans">Mulai:</span>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="bg-transparent text-sm text-white font-mono focus:outline-none cursor-pointer"
          />
        </div>
      </div>

      {/* Main Textarea */}
      <div className="relative">
        <textarea
          rows={6}
          disabled={loading}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder="Tulis semua yang ada di pikiranmu... misalnya:&#10;&#10;Harus selesaikan fitur auth hari ini, tapi belum ngerti Supabase. Habis itu mau review PR dari Aldi. Oh iya ada meeting jam 3 sore sama client baru. Sebelum meeting harus siap-siap bahan dulu..."
          className="w-full bg-[#1C2430] border border-[#30363D] rounded-xl p-4 text-sm text-white focus:outline-none focus:border-[#00B4D8] placeholder-[#484F58] resize-none transition-all leading-relaxed"
        />

        {/* Floating character / word counts */}
        <div className="absolute bottom-3 right-4 flex items-center gap-3 text-[10px] text-[#8B949E] font-mono">
          <span>{text.length} karakter</span>
          <span className={wordCount < 10 ? 'text-amber-500/80 font-semibold' : 'text-[#3FB950] font-semibold'}>
            {wordCount} kata
          </span>
        </div>
      </div>

      {/* Footer controls & errors */}
      <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadExample}
            disabled={loading}
            className="text-xs text-[#00B4D8] hover:underline cursor-pointer"
          >
            💡 Gunakan Contoh Tulisan
          </button>
          
          {wordCount < 10 && text.trim().length > 0 && (
            <p className="text-[11px] text-amber-500 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> minimal 10 kata ({10 - wordCount} kata lagi)
            </p>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || wordCount < 10}
          className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 ${
            loading 
              ? 'bg-[#1C2430] border border-[#30363D] text-[#8B949E] cursor-not-allowed'
              : wordCount < 10
                ? 'bg-[#1C2430] text-[#484F58] cursor-not-allowed border border-transparent'
                : 'bg-[#00B4D8] hover:bg-[#0096B7] cursor-pointer text-[#0D1117] font-bold active:scale-95 shadow-[0_0_15px_rgba(0,180,216,0.25)]'
          }`}
        >
          {loading ? (
            <>
              <div id="ai-spinner" className="w-4 h-4 border-2 border-[#58A6FF] border-t-transparent rounded-full animate-spin"></div>
              <span>AI sedang menyusun jadwal...</span>
            </>
          ) : (
            <>
              <span>✨ Urai Skenario</span>
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 text-rose-400 rounded-xl text-xs flex gap-2 items-center">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
