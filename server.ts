import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Sécurisation de l'application avec Helmet (en préservant la compatibilité iFrame d'AI Studio)
  app.use(
    helmet({
      contentSecurityPolicy: false, // Désactivé pour la compatibilité avec Vite et l'injection de styles
      frameguard: false, // Désactivé impérativement pour permettre le rendu dans l'iFrame de prévisualisation d'AI Studio
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: false,
      crossOriginResourcePolicy: false,
    })
  );

  // Protection contre le force brute et les attaques par déni de service (DDoS) sur les API
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, // Limite de 100 requêtes par adresse IP par fenêtre de 15 minutes
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      error: "Trop de requêtes de sécurité détectées. Veuillez patienter 15 minutes avant de réessayer.",
    },
  });

  // Application de la limitation de requêtes sur toutes les routes API
  app.use("/api/", apiLimiter);

  // Protection contre la divulgation d'en-tête (Désactivation de l'en-tête X-Powered-By)
  app.disable("x-powered-by");

  // API Route for Gemini analysis
  app.post("/api/gemini/analyze", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Missing prompt payload" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Le token GEMINI_API_KEY n'est pas configuré dans les secrets globaux AI Studio." });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      return res.json({ text: response.text });
    } catch (err: any) {
      console.error("Gemini API Error:", err);
      return res.status(500).json({ error: err.message || "Erreur interne de communication avec l'intelligence artificielle Gemini." });
    }
  });

  // Serve static assets / Vite pages
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[GEMA-SERVER] Serveur opérationnel sur http://0.0.0.0:${PORT}`);
  });
}

startServer();
