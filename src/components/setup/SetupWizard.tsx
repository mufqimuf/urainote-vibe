/**
 * @file SetupWizard.tsx
 * @description Multi-step wizard to guide the user in setting up keys and connecting UraiNote.
 * @module components/setup/SetupWizard
 */

import React, { useState } from 'react';
import { Sparkles, Database, Key, Check, AlertCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { SetupConfig } from '../../lib/types';

interface SetupWizardProps {
  onComplete: (config: SetupConfig) => void;
  initialConfig?: SetupConfig;
}

export default function SetupWizard({ onComplete, initialConfig }: SetupWizardProps) {
  const [step, setStep] = useState(1);
  const [supabaseUrl, setSupabaseUrl] = useState(initialConfig?.supabaseUrl || '');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(initialConfig?.supabaseAnonKey || '');
  const [googleClientId, setGoogleClientId] = useState(initialConfig?.googleClientId || '');
  const [geminiApiKey, setGeminiApiKey] = useState(initialConfig?.geminiApiKey || '');
  const [geminiModel, setGeminiModel] = useState(initialConfig?.geminiModel || 'gemini-2.5-flash');

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const totalSteps = 4;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      // Completed, save config
      const finishedConfig: SetupConfig = {
        supabaseUrl,
        supabaseAnonKey,
        googleClientId,
        geminiApiKey,
        geminiModel,
        isConfigured: true
      };
      onComplete(finishedConfig);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleTestKey = async () => {
    if (!geminiApiKey || geminiApiKey.trim() === '') {
      setTestResult({ success: false, message: 'Masukan API Key terlebih dahulu.' });
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/urai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brainDump: 'Tes koneksi API key',
          startTime: '08:00',
          customApiKey: geminiApiKey, // Server will use this key if passed
          customModel: geminiModel
        })
      });

      const data = await response.json();

      if (response.ok && data.tasks) {
        setTestResult({
          success: true,
          message: `Koneksi Berhasil! AI berhasil mengurai ${data.tasks.length} sub-tugas simulasi.`
        });
      } else {
        setTestResult({
          success: false,
          message: data.error || 'Server menolak koneksi. Pastikan API key Anda valid.'
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'Gagal menghubungi server untuk verifikasi.'
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="max-w-xl w-full bg-[#161B22] border border-[#2A3A4A] rounded-2xl overflow-hidden shadow-[0_0_35px_rgba(0,180,216,0.08)]">
      {/* Header step counter */}
      <div className="bg-[#1C2430] p-6 border-b border-[#2A3A4A] flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-white font-sans">Setup Wizard UraiNote</h2>
          <p className="text-xs text-[#8B949E] font-mono mt-0.5">Langkah {step} dari {totalSteps}</p>
        </div>
        {/* Step dots */}
        <div className="flex gap-1.5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-6 bg-[#00B4D8]' : 'w-2 bg-[#30363D]'
                }`}
            />
          ))}
        </div>
      </div>

      <div className="p-8">
        {step === 1 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#00B4D8] to-[#58A6FF] flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(0,180,216,0.25)]">
              <Sparkles className="w-8 h-8 text-[#0D1117]" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-white tracking-tight">Selamat Datang di UraiNote</h3>
              <p className="text-sm text-[#8B949E] leading-relaxed">
                Asisten Produktivitas Pribadi berbasis AI untuk **mengurai kekacauan pikiran Anda** menjadi jadwal harian yang realistis, penuh rincian waktu, serta istirahat seimbang.
              </p>
            </div>

            <div className="bg-[#1C2430]/60 rounded-xl p-4 border border-[#2A3A4A] text-xs leading-relaxed text-[#8B949E] space-y-2">
              <p className="font-semibold text-[#E6EDF3] flex items-center gap-1.5">
                <span className="text-[#00B4D8]">⚠️ Versi Demo (Live Preview)</span>
              </p>
              <p>
                Aplikasi yang sedang Anda akses ini adalah versi demo. Untuk privasi data maksimal dan penggunaan jangka panjang, Anda bisa menjalankannya di hosting lokal (komputer) Anda sendiri.
              </p>
              <p>
                Cara instalasi dan kode sumber lengkap tersedia di: <br />
                <a href="https://github.com/mufqimuf/urainote-vibe" target="_blank" rel="noopener noreferrer" className="text-[#00B4D8] hover:underline font-mono mt-1 inline-block">
                  Github UraiNote
                </a>
              </p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#30363D] flex items-center justify-center">
                <Database className="w-5 h-5 text-[#58A6FF]" />
              </div>
              <div>
                <h3 className="text-md font-bold text-white">Hubungkan database Supabase</h3>
                <p className="text-xs text-[#8B949E]">Diperlukan untuk menyimpan histori jadwal secara permanen</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#8B949E] mb-1.5 uppercase font-mono">SUPABASE_URL (Opsional)</label>
                <input
                  type="text"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  placeholder="https://your-project.supabase.co"
                  className="w-full bg-[#1C2430] border border-[#30363D] rounded-xl px-4 py-3 text-sm focus:border-[#00B4D8] focus:outline-none transition-colors text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8B949E] mb-1.5 uppercase font-mono">SUPABASE_ANON_KEY (Opsional)</label>
                <input
                  type="password"
                  value={supabaseAnonKey}
                  onChange={(e) => setSupabaseAnonKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full bg-[#1C2430] border border-[#30363D] rounded-xl px-4 py-3 text-sm focus:border-[#00B4D8] focus:outline-none transition-colors text-white"
                />
              </div>
            </div>

            <div className="bg-[#1C2430] rounded-xl p-4 border border-[#2A3A4A] text-[11px] leading-relaxed text-[#8B949E] space-y-1 mt-4">
              <span className="font-semibold text-white block">Cara Setup Supabase:</span>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Buka <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-[#00B4D8] hover:underline inline-flex items-center">supabase.com</a> dan buat akun gratis.</li>
                <li>Klik "New Project", beri nama project "urainote".</li>
                <li>Buka Settings &rarr; API, salin **Project URL** dan **anon public key**.</li>
                <li>Buka SQL Editor &rarr; jalankan script SQL migrasi di folder `/supabase/migrations/001_initial_schema.sql`.</li>
              </ol>
              <p className="text-[#8B949E] mt-1.5 italic text-[10px]">Catatan: Jika dikosongkan, aplikasi akan menggunakan mode lokal penuh (LocalStorage) yang tetap siap digunakan langsung.</p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#30363D] flex items-center justify-center">
                <Check className="w-5 h-5 text-[#3FB950]" />
              </div>
              <div>
                <h3 className="text-md font-bold text-white">Google OAuth login</h3>
                <p className="text-xs text-[#8B949E]">Mengaktifkan autentikasi akun Google yang aman</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#8B949E] mb-1.5 uppercase font-mono">GOOGLE_CLIENT_ID (Opsional)</label>
                <input
                  type="text"
                  value={googleClientId}
                  onChange={(e) => setGoogleClientId(e.target.value)}
                  placeholder="xxxxxx-xxxxxxxxxxxxxxxx.apps.googleusercontent.com"
                  className="w-full bg-[#1C2430] border border-[#30363D] rounded-xl px-4 py-3 text-sm focus:border-[#00B4D8] focus:outline-none transition-colors text-white"
                />
              </div>
            </div>

            <div className="bg-[#1C2430] rounded-xl p-4 border border-[#2A3A4A] text-[11px] leading-relaxed text-[#8B949E] space-y-1 mt-4">
              <span className="font-semibold text-white block">Cara Aktifkan Google Auth:</span>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Buka Console Google Cloud, buat client id kredensial OAuth 2.0 baru.</li>
                <li>Salin Authorized Redirect URL dari dashboard Supabase Anda di menu Autentikasi &rarr; Providers &rarr; Google.</li>
                <li>Simpan Client ID ke sini atau simpan di config server Anda.</li>
              </ol>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#30363D] flex items-center justify-center">
                <Key className="w-5 h-5 text-[#00B4D8]" />
              </div>
              <div>
                <h3 className="text-md font-bold text-white">Setup Google Gemini API</h3>
                <p className="text-xs text-[#8B949E]">Diperlukan untuk otak pasang surut pikiran bertenaga Gemini AI</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#8B949E] mb-1.5 uppercase font-mono">GEMINI API KEY (Wajib untuk AI)</label>
                <input
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="Paste key Anda di sini... (12 karakter)"
                  className="w-full bg-[#1C2430] border border-[#30363D] rounded-xl px-4 py-3 text-sm focus:border-[#00B4D8]/80 focus:outline-none transition-colors text-white"
                />

                {/* --- TOMBOL DEMO KEY --- */}
                <div className="flex justify-end mt-2">
                  <button
                    type="button"
                    onClick={() => setGeminiApiKey('USE_DEMO_KEY')}
                    className="text-[10px] text-[#00B4D8] hover:underline font-mono cursor-pointer flex items-center gap-1 transition-all active:scale-95"
                  >
                    ⚡ Gunakan Akses Demo (Khusus Review)
                  </button>
                </div>
                {/* ----------------------- */}

              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8B949E] mb-1.5 uppercase font-mono font-mono">MODEL INTELEGENSIA GEMINI</label>
                <select
                  value={geminiModel}
                  onChange={(e) => setGeminiModel(e.target.value)}
                  className="w-full bg-[#1C2430] border border-[#30363D] rounded-xl px-4 py-3 text-sm focus:border-[#00B4D8]/80 focus:outline-none transition-colors text-white"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Rekomendasi - Cepat, Responsif & Gratis/Hemat)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (Sangat Cerdas, Detail & Akurat / Berbayar)</option>
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash (Klasik & Stabil)</option>
                </select>
                <p className="text-[10px] text-[#8B949E] leading-relaxed mt-1">
                  💡 *Model 2.5-Flash sangat cocok untuk menyusun rencana harian secara gratis atau murah di Google AI Studio. Naikkan ke 2.5-Pro untuk penganalisisan curah pikir berskala rumit.*
                </p>
              </div>

              <button
                type="button"
                onClick={handleTestKey}
                disabled={testing}
                className="w-full py-2.5 px-4 rounded-xl border border-[#30363D] hover:bg-[#21262D] text-xs font-semibold text-white transition-colors flex items-center justify-center gap-2"
              >
                {testing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-400 border-t-white rounded-full animate-spin"></div>
                    Memeriksa Ketersediaan API...
                  </>
                ) : '⚡ Test Koneksi API Key'}
              </button>

              {testResult && (
                <div className={`p-4 rounded-xl flex gap-2 text-xs leading-relaxed ${testResult.success
                  ? 'bg-[#3FB950]/10 border border-[#3FB950]/30 text-[#3FB950]'
                  : 'bg-[#F85149]/10 border border-[#F85149]/30 text-[#F85149]'
                  }`}>
                  {testResult.success ? <Check className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                  <div>
                    <span className="font-bold block mb-0.5">{testResult.success ? 'Koneksi Berhasil' : 'Koneksi Gagal'}</span>
                    <p>{testResult.message}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-[#1C2430] rounded-xl p-4 border border-[#2A3A4A] text-[11px] leading-relaxed text-[#8B949E] space-y-1">
              <span className="font-semibold text-white block">Cara Mendapatkan Gemini API Key:</span>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Buka <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer" className="text-[#00B4D8] hover:underline inline-flex items-center">Google AI Studio</a></li>
                <li>Klik tombol **"Get API Key"** di sidebar.</li>
                <li>Klik **"Create API Key"** &rarr; buat project baru atau gunakan project yang ada.</li>
                <li>Salin kunci yang muncul (biasanya 12 karakter).</li>
              </ol>
            </div>
          </div>
        )}

        {/* Buttons footer */}
        <div className="mt-8 flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-3 sm:gap-0 pt-5 border-t border-[#30363D]">
          <button
            type="button"
            onClick={handlePrev}
            disabled={step === 1}
            className={`w-full sm:w-auto flex justify-center items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${step === 1
              ? 'opacity-30 cursor-not-allowed text-[#8B949E]'
              : 'text-white hover:bg-[#21262D]'
              }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="w-full sm:w-auto flex justify-center items-center gap-1.5 bg-[#00B4D8] hover:bg-[#0096B7] active:scale-95 text-[#0D1117] px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-[0_0_15px_rgba(0,180,216,0.3)] hover:shadow-[0_0_20px_rgba(0,180,216,0.45)]"
          >
            {step === totalSteps ? 'Selesai & Masuk' : 'Lanjutkan'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
