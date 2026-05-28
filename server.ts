/**
 * @file server.ts
 * @description Full-stack Express backend server proxying Google Gemini API calls and serving Vite React frontend.
 * @module server
 */

import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();
// Ubah baris 18 di server.ts menjadi:
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

/**
 * Lazy initialization of the GoogleGenAI client to prevent startup crash when api key is missing.
 */
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(customKey?: string): GoogleGenAI {
  // Pastikan DEMO_KEY kamu sudah benar di sini
  const DEMO_KEY = "AIzaSyAA6fcz0x9ba8pCkCBxDOLHkx2ZrdX6xpY";

  // LOGIKA BARU: Kalau dari depan ngirim 'USE_DEMO_KEY' atau kosong, pakai DEMO_KEY
  let apiKey = customKey;
  if (!apiKey || apiKey === 'USE_DEMO_KEY' || apiKey.trim() === '') {
    apiKey = process.env.GEMINI_API_KEY || DEMO_KEY;
  }

  if (!apiKey || apiKey.trim() === '') {
    throw new Error('API Key tidak ditemukan.');
  }

  return new GoogleGenAI({ apiKey: apiKey });
}

// REST api route for Urai AI Breakdown
app.post('/api/urai', async (req: Request, res: Response) => {
  try {
    const { brainDump, startTime, customApiKey, customModel } = req.body;

    if (!brainDump || brainDump.trim().length === 0) {
      res.status(400).json({ error: 'Uraian pikiran tidak boleh kosong.' });
      return;
    }

    // Initialize/Get Gemini client
    let gemini;
    try {
      gemini = getGeminiClient(customApiKey);
    } catch (apiError: any) {
      res.status(400).json({
        error: apiError.message || 'Gemini API Key hilang. Silakan setup API Key Anda di menu Pengaturan / Setup.'
      });
      return;
    }

    const systemPrompt = `Kamu adalah AI asisten produktivitas bernama UraiNote.
Tugasmu adalah membaca "brain dump" (curahan pikiran) user dan mengurai
menjadi daftar tugas terstruktur dengan estimasi waktu yang realistis.

Aturan Penting:
1. Identifikasi SEMUA tugas, baik eksplisit maupun implisit dari konteks.
2. Pecah tugas besar (misalnya di atas 90 menit) menjadi sub-tugas yang lebih kecil.
3. Tambahkan istirahat 10-15 menit (is_rest: true) setelah setiap 90 menit kerja beruntun, atau secara intuitif setelah tugas yang berat.
4. Estimasi durasi (duration_minutes) harus realistis untuk seorang manusia biasa, berkisar antara 5 sampai 120 menit.
5. Kategorikan setiap tugas ke salah satu kategori ini saja: 'coding' | 'belajar' | 'istirahat' | 'meeting' | 'lainnya'.
6. Tulis nama tugas dalam Bahasa Indonesia, ringkas, jelas, dan actionable (maksimal 60 karakter).
7. Sediakan ringkasan tips opsional (notes) jika relevan untuk mempermudah pengerjaan tugas tersebut.`;

    const promptText = `Uraikan pikiran mentah berikut: "${brainDump}".
Disusun dengan asumsi jam mulai adalah: "${startTime || '08:00'}"`;

    const selectedModel = customModel || process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    const response = await gemini.models.generateContent({
      model: selectedModel,
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              description: 'Daftar tugas terstruktur hasil ekstraksi',
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: 'Nama tugas, ringkas, max 60 karakter' },
                  duration_minutes: { type: Type.INTEGER, description: 'Estimasi durasi tugas dalam menit (min 5, max 120)' },
                  category: { type: Type.STRING, description: "Kategori tugas: 'coding' | 'belajar' | 'istirahat' | 'meeting' | 'lainnya'" },
                  is_rest: { type: Type.BOOLEAN, description: 'true jika ini merupakan waktu istirahat atau jeda santai' },
                  notes: { type: Type.STRING, description: 'deskripsi singkat atau tips tambahan yang berguna, nullable' }
                },
                required: ['name', 'duration_minutes', 'category', 'is_rest']
              }
            }
          },
          required: ['tasks']
        }
      }
    });

    const parsedText = response.text;
    if (!parsedText) {
      throw new Error('Gemini tidak memberikan output text yang valid.');
    }

    const result = JSON.parse(parsedText);
    res.json(result);
  } catch (error: any) {
    console.error('Error in /api/urai:', error);
    res.status(500).json({ error: error.message || 'Terjadi kesalahan sistem saat menghubungi AI.' });
  }
});

// Configure Vite middleware or serve static build
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`[UraiNote Backend] Server running on port ${PORT}`);
  });
}

setupServer();
