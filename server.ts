import express from "express";
import type { Request, Response } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface ChatPart {
  text: string;
}

interface ChatHistoryItem {
  role: string;
  parts: ChatPart[];
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "PLACEHOLDER_API_KEY") {
    throw new Error("Sistem AI belum siap (API Key tidak ditemukan). Silakan hubungi admin.");
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const { history, memberName } = req.body as {
        history?: ChatHistoryItem[];
        memberName?: string;
      };

      if (!Array.isArray(history) || history.length === 0) {
        res.status(400).json({ error: "Riwayat percakapan tidak valid." });
        return;
      }

      const safeMemberName =
        typeof memberName === "string" && memberName.trim().length > 0
          ? memberName.trim()
          : "Anggota";

      const contents = history.map((item) => ({
        role: item.role === "model" ? "model" : "user",
        parts: Array.isArray(item.parts)
          ? item.parts.map((part) => ({ text: String(part?.text ?? "") }))
          : [{ text: "" }],
      }));

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction: `Anda adalah 'Asisten Hikmah', asisten keuangan untuk anggota KSP Al Hikmah.
Nama anggota: ${safeMemberName}. Gunakan Bahasa Indonesia yang sopan dan jelas.
Bantu anggota memahami saldo simpanan dan status pinjaman mereka.`,
        },
      });

      res.json({
        text: response.text || "Maaf, saya tidak dapat memberikan jawaban saat ini.",
      });
    } catch (error: unknown) {
      console.error("Gemini API Error:", error);
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === "number" ? errObj.status : 500;
      const message =
        errObj?.message || "Terjadi gangguan pada koneksi AI. Silakan coba lagi nanti.";
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
