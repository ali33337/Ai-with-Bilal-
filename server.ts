/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;

// API routes go here FIRST before Vite middleware
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    hasApiKey: !!apiKey,
    platform: 'AI Studio',
    currentTime: new Date().toISOString(),
  });
});

// Main chat route - supports both SSE streaming and standard JSON
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const {
      messages,
      model = 'gemini-3.5-flash',
      systemInstruction,
      temperature = 0.7,
      topP = 0.95,
      stream = true,
    } = req.body;

    if (!apiKey) {
      return res.status(500).json({
        error: 'Missing GEMINI_API_KEY environment variable. Please configure it in Settings > Secrets.',
      });
    }

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    // Format history messages for the @google/genai SDK
    // The SDK expects: { role: 'user' | 'model', parts: [{ text: string }] }
    const formattedContents = messages.map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const config: any = {
      temperature,
      topP,
    };

    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }

    const startTime = Date.now();

    if (stream) {
      // Set headers for Server-Sent Events (SSE)
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders(); // Flush the headers to establish the stream

      try {
        const streamResponse = await ai.models.generateContentStream({
          model,
          contents: formattedContents,
          config,
        });

        for await (const chunk of streamResponse) {
          if (chunk.text) {
            res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
          }
        }

        const durationMs = Date.now() - startTime;
        res.write(`data: ${JSON.stringify({ done: true, durationMs })}\n\n`);
        res.end();
      } catch (streamError: any) {
        console.error('Streaming error:', streamError);
        res.write(`data: ${JSON.stringify({ error: streamError.message || 'Stream processing failed' })}\n\n`);
        res.end();
      }
    } else {
      // Standard JSON Response
      const response = await ai.models.generateContent({
        model,
        contents: formattedContents,
        config,
      });

      const text = response.text || '';
      const durationMs = Date.now() - startTime;

      return res.json({
        text,
        durationMs,
        modelUsed: model,
      });
    }
  } catch (error: any) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: error.message || 'An error occurred while generating content',
    });
  }
});

// Configure Vite middleware or static serving
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    console.log('Running server in development mode with Vite middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('Running server in production mode...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error('Failed to start server:', err);
});
