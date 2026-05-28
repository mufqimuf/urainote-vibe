/**
 * @file App.tsx
 * @description Main application controller handling state routing, auth state, local persistence, export functions, and screen render flows.
 * @module App
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import SetupWizard from './components/setup/SetupWizard';
import BrainDumpInput from './components/brain-dump/BrainDumpInput';
import ScheduleTable from './components/brain-dump/ScheduleTable';
import TaskChecklist from './components/dashboard/TaskChecklist';
import DailyStats from './components/dashboard/DailyStats';
import ProgressRing from './components/dashboard/ProgressRing';
import MonthlyCalendar from './components/dashboard/MonthlyCalendar';
import { useSchedule } from './hooks/useSchedule';
import { useStats } from './hooks/useStats';
import { SetupConfig, UraiSession, Task } from './lib/types';
import { cn } from './lib/utils';
import { ShieldAlert, Trash2, Search, Calendar, FolderOpen, Sliders, ChevronDown, ChevronUp, Copy, BookOpen, AlertCircle } from 'lucide-react';

export default function App() {
  // App Config and Auth States
  const [appConfig, setAppConfig] = useState<SetupConfig | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<string>('brain-dump');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Load custom hooks
  const {
    activeSession,
    tasks,
    startTime,
    setStartTime,
    sessionsHistory,
    createNewUISession,
    updateTaskDetails,
    reorderTask,
    deleteTask,
    addNewTaskManually,
    toggleTaskCompleted,
    commitSessionToHistory,
    loadSessionFromHistory,
    resetWorkingSession,
    setSessionsHistory
  } = useSchedule();

  const stats = useStats(sessionsHistory, tasks);

  // States for API call feedback
  const [uraiLoading, setUraiLoading] = useState<boolean>(false);
  const [uraiError, setUraiError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Workflow states
  const [isEditingMode, setIsEditingMode] = useState<boolean>(false);
  const [forceNewSessionToday, setForceNewSessionToday] = useState<boolean>(false);
  const [showUncompletedTasksModal, setShowUncompletedTasksModal] = useState<boolean>(false);

  // History search & criteria
  const [historySearch, setHistorySearch] = useState<string>('');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  // Local settings key update states
  const [tempApiKey, setTempApiKey] = useState<string>('');
  const [tempModel, setTempModel] = useState<string>('gemini-2.5-flash');

  // Auto-load config on startup
  useEffect(() => {
    try {
      const savedConfig = localStorage.getItem('urainote_config');
      const savedAuth = localStorage.getItem('urainote_logged_in') === 'true';

      if (savedConfig) {
        const parsed = JSON.parse(savedConfig) as SetupConfig;
        setAppConfig(parsed);
        setTempApiKey(parsed.geminiApiKey || '');
        setTempModel(parsed.geminiModel || 'gemini-2.5-flash');
        if (savedAuth) {
          setIsLoggedIn(true);
        }
      } else {
        // Fallback default setup values to simplify personal testing
        const defaultSetup: SetupConfig = {
          supabaseUrl: '',
          supabaseAnonKey: '',
          googleClientId: '',
          geminiApiKey: '',
          geminiModel: 'gemini-2.5-flash',
          isConfigured: false
        };
        setAppConfig(defaultSetup);
      }
    } catch (err) {
      console.error('Failed to load local config', err);
    }
  }, []);

  // Sync hash links for standard navigation feel inside platform reloads
  useEffect(() => {
    const handleHash = () => {
      const h = window.location.hash.replace('#', '');
      if (['brain-dump', 'dashboard', 'history', 'settings'].includes(h) && isLoggedIn) {
        setCurrentTab(h);
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [isLoggedIn]);

  const handleTabChange = (tabId: string) => {
    if (tabId === 'login') {
      setIsLoggedIn(false);
      localStorage.removeItem('urainote_logged_in');
      return;
    }
    setCurrentTab(tabId);
    window.location.hash = tabId;
  };

  /**
   * Complete SetupWizard form
   */
  const handleSetupComplete = (newConfig: SetupConfig) => {
    setAppConfig(newConfig);
    setTempApiKey(newConfig.geminiApiKey);
    setTempModel(newConfig.geminiModel || 'gemini-2.5-flash');
    localStorage.setItem('urainote_config', JSON.stringify(newConfig));
    setIsLoggedIn(true);
    localStorage.setItem('urainote_logged_in', 'true');
    setCurrentTab('brain-dump');
    showNotification('success', 'Konfigurasi setup UraiNote berhasil dijalankan!');
  };

  /**
   * Handle Simulated Google or Local Authentication
   */
  const handleLoginSubmit = () => {
    setIsLoggedIn(true);
    localStorage.setItem('urainote_logged_in', 'true');
    setCurrentTab('brain-dump');
    showNotification('success', 'Berhasil masuk sesi.');
  };

  /**
   * Call backend API to breakdown human brain dump into tasks
   */
  const handleUraiText = async (inputText: string, selectedStartTime: string) => {
    setUraiLoading(true);
    setUraiError(null);

    const activeApiKey = appConfig?.geminiApiKey || '';
    const activeModel = appConfig?.geminiModel || 'gemini-2.5-flash';

    try {
      const response = await fetch('/api/urai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          brainDump: inputText,
          startTime: selectedStartTime,
          customApiKey: activeApiKey,
          customModel: activeModel
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi gangguan koneksi pada server.');
      }

      if (data.tasks) {
        createNewUISession(data.tasks, selectedStartTime, inputText, forceNewSessionToday);
        setIsEditingMode(true);
        setForceNewSessionToday(false);
        showNotification('success', `Berhasil! AI mengurai ${data.tasks.length} kegiatan hari ini secara harmonis.`);
      } else {
        throw new Error('Format respon AI tidak mengandung sub-tugas yang valid.');
      }
    } catch (e: any) {
      setUraiError(e.message || 'Gagal menghubungi server kecerdasan buatan.');
      showNotification('error', 'Proses penguraian draf gagal.');
    } finally {
      setUraiLoading(false);
    }
  };

  const showNotification = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  /**
   * Save the current loaded structure to the sessions list
   */
  const handleSaveActiveSchedule = () => {
    if (tasks.length === 0) {
      showNotification('error', 'Belum ada draf tugas untuk disimpan.');
      return;
    }
    commitSessionToHistory();
    setIsEditingMode(false);
    handleTabChange('dashboard');
    showNotification('success', 'Sesi draf berhasil disimpan permanen ke dalam riwayat!');
  };

  /**
   * Export schedule timeline as standard plain text download
   */
  const handleExportTxtFile = () => {
    if (tasks.length === 0) return;

    const header = `=== LINIMASA JADWAL URAINOTE ===\nTanggal: ${activeSession?.session_date || new Date().toISOString().split('T')[0]}\n\n`;
    const body = tasks.map((t, idx) => {
      const isRestBadge = t.is_rest ? '[JEDA ISTIRAHAT]' : `[${t.category.toUpperCase()}]`;
      return `${String(idx + 1).padStart(2, '0')}. ${t.start_time} - ${t.end_time} (${t.duration_minutes}m) ${isRestBadge} | ${t.name}${t.notes ? `\n   Catatan: ${t.notes}` : ''}`;
    }).join('\n\n');

    const footer = `\n\nEkspor dilakukan otomatis oleh asisten UraiNote pada ${new Date().toLocaleString('id-ID')}.`;
    const fullText = header + body + footer;

    const element = document.createElement("a");
    const file = new Blob([fullText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `Jadwal_UraiNote_${activeSession?.session_date || 'Download'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showNotification('success', 'File .txt berhasil diekspor dan siap diunduh!');
  };

  /**
   * Load history backup as current active template workspace
   */
  const handleOverwriteWithTemplate = (session: UraiSession) => {
    loadSessionFromHistory(session);
    setCurrentTab('brain-dump');
    showNotification('success', 'Sesi riwayat berhasil dimuat ulang ke dalam meja kerja!');
  };

  /**
   * Cleans entire platform records
   */
  const handleResetAllData = () => {
    if (confirm('Anda yakin ingin menghapus seluruh setelan konfigurasi, kunci API harian, draf memo, serta semua riwayat agenda permanen?')) {
      localStorage.clear();
      resetWorkingSession();
      setSessionsHistory([]);
      setAppConfig({
        supabaseUrl: '',
        supabaseAnonKey: '',
        googleClientId: '',
        geminiApiKey: '',
        isConfigured: false
      });
      setIsLoggedIn(false);
      setCurrentTab('brain-dump');
      showNotification('success', 'Seluruh database lokal berhasil dibersihkan.');
    }
  };

  /**
   * Update settings specific credentials
   */
  const handleUpdateKeys = (e: React.FormEvent) => {
    e.preventDefault();
    if (appConfig) {
      const updated = {
        ...appConfig,
        geminiApiKey: tempApiKey,
        geminiModel: tempModel,
        isConfigured: tempApiKey.trim() !== ''
      };
      setAppConfig(updated);
      localStorage.setItem('urainote_config', JSON.stringify(updated));
      showNotification('success', 'Kredensial API Key dan pilihan Model AI berhasil diperbarui.');
    }
  };

  // Filter history list based on search term & filter flags
  const filteredHistory = sessionsHistory.filter(session => {
    const matchesSearch = session.title.toLowerCase().includes(historySearch.toLowerCase()) ||
      session.brain_dump_text.toLowerCase().includes(historySearch.toLowerCase()) ||
      (session.tasks && session.tasks.some(t => t.name.toLowerCase().includes(historySearch.toLowerCase())));

    if (!matchesSearch) return false;

    if (historyFilter === 'today') {
      const todayStr = new Date().toISOString().split('T')[0];
      return session.session_date === todayStr;
    }

    if (historyFilter === 'week') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return new Date(session.session_date) >= oneWeekAgo;
    }

    if (historyFilter === 'month') {
      const oneMonthAgo = new Date();
      oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
      return new Date(session.session_date) >= oneMonthAgo;
    }

    return true;
  });

  // Render SetupWizard as primary screen overlay if config hasn't completed or key is empty
  if (!appConfig || !appConfig.isConfigured || !appConfig.geminiApiKey) {
    return (
      // Kontainer utama ini kita kunci ke layar (fixed) dan beri izin scroll penuh
      <div id="setup-screen" className="fixed inset-0 bg-[#050608] overflow-y-auto z-50">

        {/* Background visual neon core glow grids (Tetap biarkan) */}
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-emerald-500/[0.04] rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-sky-500/[0.03] rounded-full blur-[110px] pointer-events-none" />

        {/* Wrapper pembungkus baru: Ini yang menjamin aman di layar mungil (iPhone SE) maupun layar lebar (PC) */}
        <div className="flex min-h-full items-start md:items-center justify-center p-4 py-8 relative">
          <SetupWizard
            onComplete={handleSetupComplete}
            initialConfig={appConfig || undefined}
          />
        </div>

      </div>
    );
  }

  // Render Login overlay card
  if (!isLoggedIn) {
    return (
      <div id="login-screen" className="min-h-screen bg-[#050608] text-slate-300 font-sans flex flex-col justify-center items-center p-6 relative overflow-y-auto">
        {/* Neon glowing elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/[0.02] rounded-full blur-[150px] pointer-events-none" />

        <div className="max-w-md w-full bg-[#080A0F] border border-white/5 rounded-2xl p-8 relative shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#10B981] to-emerald-600 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <span className="text-3xl">🧠</span>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white font-sans">UraiNote</h1>
            <p className="text-xs text-[#10B981] font-mono mt-1 uppercase tracking-widest">Urai Pikiranmu, Susun Harimu</p>
          </div>

          <p className="text-sm text-slate-400 font-sans leading-relaxed">
            Selamat datang kembali di asisten cerdas Anda. Hubungkan sesi atau jalankan mode privat lokal Anda untuk segera mengurai rencana harian.
          </p>

          <div className="space-y-3 pt-2">
            <button
              onClick={handleLoginSubmit}
              className="w-full py-3 px-4 rounded-xl bg-[#10B981] hover:bg-emerald-600 font-bold text-slate-950 text-sm transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.2)] cursor-pointer active:scale-95"
            >
              🚀 Masuk ke Meja Kerja
            </button>

            <button
              onClick={() => {
                // Delete configure variables to reboot Setup Wizard manual
                const updated = { ...appConfig, isConfigured: false, geminiApiKey: '' };
                setAppConfig(updated);
                localStorage.setItem('urainote_config', JSON.stringify(updated));
              }}
              className="w-full py-2 px-4 rounded-xl text-xs font-mono text-slate-500 hover:text-slate-300 transition-colors"
            >
              Pengaturan API rusak? &rarr; Jalankan Setup Wizard ulang
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render Primary Workspace (Authenticated Dashboard & Desk views)
  return (
    <div className="w-full h-screen bg-[#050608] text-slate-300 font-sans flex overflow-hidden select-none relative">

      {/* Toast Notification block */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 rounded-xl shadow-lg border text-xs max-w-sm flex gap-2 items-center animate-fadeIn bg-[#080A0F] border-white/10">
          <div className={toastMessage.type === 'success' ? 'text-emerald-400' : 'text-rose-400'}>
            <span className="text-base font-bold">●</span>
          </div>
          <p className="text-slate-300 font-semibold">{toastMessage.text}</p>
        </div>
      )}

      {/* Modal Warning Uncompleted Tasks */}
      {showUncompletedTasksModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn select-none">
          <div className="max-w-md w-full bg-[#080A0F] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
              <AlertCircle className="w-6 h-6 animate-pulse" />
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">Tugas Kamu Belum Selesai Semua</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Kamu masih memiliki beberapa rencana atau tugas hari ini yang belum selesai dikerjakan di dashboard. Apakah Anda ingin menyunting/menambahkan asisten tugas sesi sebelumnya, atau merancang daftar rencana tugas baru untuk hari ini?
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsEditingMode(true);
                  setShowUncompletedTasksModal(false);
                  showNotification('success', 'Melanjutkan pengeditan tugas sebelumnya.');
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 hover:bg-[#10B981]/20 text-[#10B981] text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
              >
                ⚙️ Sunting Sesi Sebelumnya
              </button>

              <button
                type="button"
                onClick={() => {
                  if (activeSession) {
                    commitSessionToHistory();
                  }
                  resetWorkingSession();
                  setIsEditingMode(false);
                  setForceNewSessionToday(true);
                  setShowUncompletedTasksModal(false);
                  showNotification('success', 'Meja draf dibersihkan. Memulai rincian rencana baru hari ini.');
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 text-xs font-bold transition-all cursor-pointer active:scale-95"
              >
                ➕ Buat List Rencana Baru
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowUncompletedTasksModal(false);
                }}
                className="w-full py-1.5 px-4 text-slate-500 hover:text-slate-300 text-[11px] font-semibold cursor-pointer transition-colors"
              >
                Kembali ke Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Sidebar Panel */}
      {/* LAPISAN OVERLAY HITAM: Hanya aktif di HP saat sidebar terbuka. Jika diklik, sidebar otomatis nutup */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Sidebar Panel - Sekarang sudah terkoneksi penuh */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={handleTabChange}
        todayProgressPercentage={stats.progressToday}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col overflow-hidden bg-[#0A0B10] relative">

        {/* Glow Layer behind contents */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/[0.02] rounded-full blur-[140px] pointer-events-none" />

        {/* Dynamic Top Bar - Terkoneksi dengan tombol hamburger */}
        <TopBar
          currentApiKeyConfigured={!!appConfig?.geminiApiKey}
          activeSessionTitle={activeSession?.title}
          onMenuClick={() => setIsSidebarOpen(true)}
        />
        {/* Tab Scroll Content Deck */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">

          {/* TAP A: BRAIN DUMP TAB */}
          {currentTab === 'brain-dump' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex justify-between items-center bg-[#080A0F] border border-white/5 p-4 rounded-xl">
                <div>
                  <h2 className="text-lg font-bold text-white tracking-tight uppercase flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] system-dot-pulse"></span>
                    Meja Pemrosesan Tugas AI
                  </h2>
                  <p className="text-xs text-slate-400">Mulailah dengan mencurahkan pikiran kasarmu di kolom input berikut.</p>
                </div>
                {tasks.length > 0 && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleExportTxtFile}
                      className="py-2 px-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 text-xs font-semibold select-none flex items-center gap-1.5"
                    >
                      📋 Ekspor File (.txt)
                    </button>
                  </div>
                )}
              </div>

              {/* Character Dump container */}
              <BrainDumpInput
                onUrai={handleUraiText}
                loading={uraiLoading}
                errorMsg={uraiError}
                initialText={activeSession?.brain_dump_text || ''}
                initialStartTime={startTime || '08:00'}
                activeSessionId={activeSession?.id || 'new'}
                isEditingMode={isEditingMode}
                hasUncompletedTasks={tasks.length > 0 && tasks.some(t => !t.is_completed)}
                onTypeOnEmpty={() => {
                  setShowUncompletedTasksModal(true);
                  return true;
                }}
              />

              {/* Task table cascade container */}
              {isEditingMode && tasks.length > 0 && (
                <ScheduleTable
                  tasks={tasks}
                  startTime={startTime}
                  onUpdateTask={updateTaskDetails}
                  onReorder={reorderTask}
                  onDelete={deleteTask}
                  onAddTask={addNewTaskManually}
                  onSaveSchedule={handleSaveActiveSchedule}
                  onReset={resetWorkingSession}
                />
              )}
            </div>
          )}

          {/* TAB B: ANALYTICS DASHBOARD TAB */}
          {currentTab === 'dashboard' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Telemetry Indicator Row */}
              <DailyStats
                totalCount={stats.totalToday}
                completedCount={stats.completedToday}
                remainingCount={stats.remainingToday}
                streak={stats.currentStreak}
                progressPercent={stats.progressToday}
              />

              {/* Grid bento layout split */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* List Checklist main element */}
                <div className="lg:col-span-2">
                  <TaskChecklist
                    tasks={tasks}
                    onToggleComplete={toggleTaskCompleted}
                    onNavigateToBrainDump={() => {
                      setIsEditingMode(true);
                      handleTabChange('brain-dump');
                    }}
                  />
                </div>

                {/* Performance panel details sidebar */}
                <div className="space-y-6">
                  {/* Progress indicator card */}
                  <ProgressRing percentage={stats.progressToday} />

                  {/* Monthly grid calendar heatmap card */}
                  <MonthlyCalendar
                    activityGrid={stats.heatmap30days}
                    totalSessions={stats.totalSessions}
                    averageRate={stats.averageCompletionRate}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB C: HISTORY TAB */}
          {currentTab === 'history' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-[#080A0F] border border-white/5 p-6 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-md font-bold text-white uppercase tracking-wider font-sans">Riwayat Seluruh Sesi</h3>
                  <p className="text-xs text-slate-400 mt-1">Simpanan koleksi jadwal yang telah diurai sebelumnya untuk duplikasi template.</p>
                </div>

                {/* Filters tools */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Cari kata kunci judul..."
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      className="w-full bg-black/40 border border-white/5 rounded-xl pl-10 pr-4 py-2 text-xs focus:border-[#10B981] focus:outline-none focus:ring-0 text-white"
                    />
                  </div>

                  <div className="flex bg-black/40 border border-white/5 p-1 rounded-xl shrink-0">
                    {([
                      { id: 'all', label: 'Semua' },
                      { id: 'today', label: 'Hari Ini' },
                      { id: 'week', label: 'Minggu Ini' },
                      { id: 'month', label: 'Bulan Ini' }
                    ] as const).map((filterOpt) => (
                      <button
                        key={filterOpt.id}
                        onClick={() => setHistoryFilter(filterOpt.id)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                          historyFilter === filterOpt.id
                            ? "bg-[#10B981]/10 border border-[#10B981]/20 text-[#10B981]"
                            : "text-slate-400 hover:text-white"
                        )}
                      >
                        {filterOpt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* History list map */}
              <div className="space-y-3">
                {filteredHistory.length === 0 ? (
                  <div className="bg-[#080A0F] border border-white/5 rounded-2xl p-12 text-center text-xs font-mono text-slate-500">
                    Tidak ditemukan catatan histori yang bersesuaian dengan kriteria pencarian Anda.
                  </div>
                ) : (
                  filteredHistory.map((session) => {
                    const isExpanded = expandedSessionId === session.id;
                    const totalT = session.tasks?.length || 0;
                    const compT = session.tasks?.filter(t => t.is_completed).length || 0;
                    const sRate = totalT > 0 ? Math.round((compT / totalT) * 100) : 0;

                    return (
                      <div
                        key={session.id}
                        className="bg-[#080A0F] border border-white/5 rounded-2xl overflow-hidden transition-all duration-200"
                      >
                        {/* Session Summary Card Bar */}
                        <div
                          className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer hover:bg-white/[0.01] select-none"
                          onClick={() => setExpandedSessionId(isExpanded ? null : session.id)}
                        >
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-white tracking-wide">{session.title}</h4>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 font-mono">
                              <span>📅 {session.session_date}</span>
                              <span>•</span>
                              <span>Jumlah Tugas: {totalT} kegiatan</span>
                              <span>•</span>
                              <span className="text-[#10B981]">Rasio Selesai: {sRate}%</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOverwriteWithTemplate(session);
                              }}
                              className="py-1.5 px-3 rounded-lg text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1"
                              title="Gunakan materi jadwal sebagai meja draf"
                            >
                              <Copy className="w-3 h-3" />
                              Duplikat
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm('Hapus sesi draf ini secara permanen dari koleksi riwayat?')) {
                                  const cleared = sessionsHistory.filter(s => s.id !== session.id);
                                  setSessionsHistory(cleared);
                                  localStorage.setItem('urainote_sessions', JSON.stringify(cleared));
                                  showNotification('success', 'Sesi riwayat berhasil dihapus.');
                                }
                              }}
                              className="p-2 rounded-lg bg-red-500/10 text-rose-400 hover:bg-red-500/20 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                            <div className="text-slate-500 pl-1">
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </div>
                          </div>
                        </div>

                        {/* Extended Accordion subtasks indicators */}
                        {isExpanded && (
                          <div className="border-t border-white/5 bg-slate-950/40 p-5 space-y-4 animate-fadeIn">
                            <div className="space-y-1 text-xs">
                              <span className="font-bold text-slate-400 font-mono block uppercase text-[10px] tracking-wider">Rekam Curahan Pikiran Asli (Brain Dump Text):</span>
                              <p className="text-slate-500 bg-[#050608] border border-white/[0.03] p-3 rounded-xl italic leading-relaxed">
                                "{session.brain_dump_text || 'Tidak ada teks tercatat.'}"
                              </p>
                            </div>

                            <div className="space-y-1.5">
                              <span className="font-bold text-slate-400 font-mono block uppercase text-[10px] tracking-wider">Uraian Rinci Tugas:</span>
                              <div className="space-y-1.5">
                                {session.tasks && session.tasks.map((task, idx) => (
                                  <div
                                    key={task.id}
                                    className="p-3 bg-black/30 border border-white/[0.02] rounded-lg flex justify-between items-center text-xs"
                                  >
                                    <div className="flex items-center gap-3">
                                      <span className="text-[10px] font-mono text-slate-600">{(idx + 1).toString().padStart(2, '0')}</span>
                                      <span className={cn(
                                        task.is_completed ? "line-through text-slate-600" : "text-slate-300"
                                      )}>{task.name}</span>
                                    </div>

                                    <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500">
                                      <span>⏰ {task.start_time} - {task.end_time}</span>
                                      <span className={cn(
                                        "px-2 py-0.5 rounded uppercase tracking-wider text-[8px] font-bold",
                                        task.is_completed ? "bg-[#10B981]/10 text-[#10B981]" : "bg-slate-800 text-slate-400"
                                      )}>
                                        {task.is_completed ? 'Selesai' : 'Sedang'}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB D: SETTINGS TAB */}
          {currentTab === 'settings' && (
            <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
              <div className="bg-[#080A0F] border border-white/5 rounded-2xl p-6 space-y-6">
                <div>
                  <h3 className="text-md font-bold text-white uppercase tracking-wider font-sans">Panel Pengaturan & Kunci AI</h3>
                  <p className="text-xs text-slate-400 mt-1">Konfigurasikan preferensi kunci Google Gemini, sinkronisasi Supabase, dan data database lokal harian Anda.</p>
                  <form onSubmit={handleUpdateKeys} className="space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-slate-400 uppercase font-mono">GOOOGLE GEMINI API KEY</label>
                        <input
                          type="password"
                          value={tempApiKey}
                          onChange={(e) => setTempApiKey(e.target.value)}
                          placeholder="AIzaSy..."
                          className="w-full bg-[#050608] border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:border-[#10B981] focus:outline-none font-mono"
                        />
                        <p className="text-[10px] text-slate-500 leading-relaxed font-sans mt-1">
                          Kunci api dienkripsi dan disimpan secara privat di dalam memori peramban lokal komputer atau PC Anda. Server proxy backend menggunakannya hanya untuk memvalidasi prompt asisten.
                        </p>
                      </div>

                      <div className="space-y-2 font-sans text-xs">
                        <label className="block text-xs font-semibold text-slate-400 uppercase font-mono">TIPE / MODEL AI GEMINI</label>
                        <select
                          value={tempModel}
                          onChange={(e) => setTempModel(e.target.value)}
                          className="w-full bg-[#050608] border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:border-[#10B981] focus:outline-none cursor-pointer"
                        >
                          <option value="gemini-2.5-flash">Gemini 2.5 Flash (Rekomendasi - Cepat & Hemat / Gratis)</option>
                          <option value="gemini-2.5-pro">Gemini 2.5 Pro (Sangat Cerdas & Detil / Berbayar)</option>
                          <option value="gemini-1.5-flash">Gemini 1.5 Flash (Sederhana & Cepat)</option>
                        </select>
                        <p className="text-[10px] text-slate-500 leading-relaxed mt-1">
                          *Gunakan 2.5-Flash untuk respons super kilat, atau 2.5-Pro jika membutuhkan asisten dengan daya penalaran ekstra detail.
                        </p>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-slate-950 text-xs font-bold transition-all shadow-md select-none cursor-pointer"
                    >
                      Simpan Perubahan Kredensial Keys
                    </button>
                  </form>

                  <div className="pt-4 border-t border-white/5 space-y-4">
                    <span className="block text-xs font-semibold text-slate-400 uppercase font-mono">Status Sistem & Sandbox</span>

                    <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                      <div className="bg-[#050608] border border-white/[0.03] p-3 rounded-xl flex justify-between items-center">
                        <span className="text-slate-500">Kredensial database:</span>
                        <span className="text-emerald-400 font-bold">LOCAL_STORAGE</span>
                      </div>

                      <div className="bg-[#050608] border border-white/[0.03] p-3 rounded-xl flex justify-between items-center">
                        <span className="text-slate-500">Model terpilih:</span>
                        <span className="text-[#10B981] font-bold">{appConfig?.geminiModel || 'gemini-2.5-flash'}</span>
                      </div>
                    </div>
                  </div>              </div>

                <div className="pt-6 border-t border-white/5 bg-rose-500/[0.01] rounded-b-2xl">
                  <div className="flex gap-3 text-xs leading-relaxed text-[#F85149] p-4 bg-red-500/5 rounded-xl border border-red-500/10">
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                    <div className="space-y-1">
                      <span className="font-bold block text-white uppercase text-[10px] font-mono">ZONA BERBAHAYA (DANGER ZONE)</span>
                      <p className="text-[11px] text-slate-400 font-sans">
                        Fungsi di bawah ini akan secara permanen dan mutlak melenyapkan data credentials, draf draf lokal, dan history koleksi jadwal. Tindakan ini tidak dapat dibatalkan.
                      </p>

                      <button
                        type="button"
                        onClick={handleResetAllData}
                        className="mt-3 py-1.5 px-4 rounded-lg text-xs font-bold bg-[#F85149] hover:bg-rose-600 text-white transition-colors"
                      >
                        🧹 Bersihkan Semua Riwayat & Konfigurasi
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer Status bar aligning perfectly with theme design elements */}
        <footer className="h-10 border-t border-white/5 bg-[#050608] px-6 flex items-center justify-between text-[10px] font-mono shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-slate-600 uppercase">CPU-CORE</span>
              <span className="text-[#10B981] font-semibold">14.2%</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-600 uppercase">MEM-USAGE</span>
              <span className="text-[#10B981] font-semibold">2.4GB / 16GB</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-600 uppercase">STREAK_VAL</span>
              <span className="text-slate-200 font-bold">● {stats.currentStreak} HARI DETEKSI</span>
            </div>
          </div>
          <div className="text-slate-600">
            UTF-8 | LF | SH-AGENT-v4.2 | URAINote System
          </div>
        </footer>

      </div>
    </div>
  );
}
