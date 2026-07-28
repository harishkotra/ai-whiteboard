import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';
import { WHITEBOARD_SYSTEM_PROMPT } from './src/services/aiService.js';
import { generateRevideoCode } from './src/utils/revideoGenerator.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API Route: Generate Animation Plan JSON from LLM
  app.post('/api/generate-plan', async (req, res) => {
    try {
      const { prompt, config, theme } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      let jsonResponseText = '';

      // Case 1: Custom OpenAI-compatible API Credentials provided by user
      if (config && config.apiKey) {
        const openai = new OpenAI({
          baseURL: config.baseUrl || 'https://api.openai.com/v1',
          apiKey: config.apiKey,
        });

        const completion = await openai.chat.completions.create({
          model: config.modelName || 'gpt-4o',
          messages: [
            { role: 'system', content: WHITEBOARD_SYSTEM_PROMPT },
            { role: 'user', content: `Create a whiteboard explanation animation plan for: "${prompt}". Selected Theme: ${theme || 'sketch'}.` },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7,
        });

        jsonResponseText = completion.choices[0]?.message?.content || '';
      } else {
        // Case 2: Fallback to Server Gemini API Key if available
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          throw new Error('No API key provided and server GEMINI_API_KEY is not configured.');
        }

        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            {
              role: 'user',
              parts: [
                { text: WHITEBOARD_SYSTEM_PROMPT },
                { text: `Create a whiteboard explanation animation plan for: "${prompt}". Selected Theme: ${theme || 'sketch'}.` },
              ],
            },
          ],
        });

        jsonResponseText = response.text || '';
      }

      // Clean markdown wrapping if present
      const cleanedJson = jsonResponseText.replace(/```json\n?|\n?```/g, '').trim();
      const plan = JSON.parse(cleanedJson);

      return res.json({ plan });
    } catch (err: any) {
      console.error('Error generating plan in server:', err);
      return res.status(500).json({ error: err.message || 'Failed to generate whiteboard plan' });
    }
  });

  // API Route: Convert Plan JSON to Revideo TypeScript
  app.post('/api/generate-revideo-ts', (req, res) => {
    try {
      const { plan } = req.body;
      if (!plan) {
        return res.status(400).json({ error: 'Plan is required' });
      }
      const code = generateRevideoCode(plan);
      return res.json({ code });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to generate Revideo code' });
    }
  });

  // Vite middleware setup for Development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Static production serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
