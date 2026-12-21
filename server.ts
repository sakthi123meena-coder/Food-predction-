import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '12mb' }));

const MODEL_NAME = 'gemini-helium';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: 'AI service key is not configured on the server. Please check Settings > Secrets.' };
  }
  if (msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID') || msg.includes('403') || msg.includes('400')) {
    return { status: 400, message: 'Please verify your Gemini API key in Settings > Secrets.' };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return { status: 429, message: 'AI quota limit reached. Please try again shortly or check Settings > Secrets.' };
  }
  return { status: 500, message: msg || 'An unexpected error occurred while contacting FoodGuard AI.' };
}

app.post('/api/scan', async (req: Request, res: Response) => {
  try {
    const {
      foodName,
      category,
      purchaseDate,
      storageCondition,
      imageDataUrl,
    } = req.body as {
      foodName?: string;
      category?: string;
      purchaseDate?: string;
      storageCondition?: string;
      imageDataUrl?: string;
    };

    const ai = getAiClient();
    const today = new Date().toISOString().slice(0, 10);

    const promptText = [
      `Analyze this food item for illustrative freshness, remaining shelf life, and safe storage.`,
      `Today's date: ${today}`,
      `Food Name: ${foodName || 'Unknown food item'}`,
      `Category: ${category || 'General food'}`,
      `Purchase / Prep Date: ${purchaseDate || 'Not specified'}`,
      `Storage Condition: ${storageCondition || 'Refrigerator (4°C)'}`,
      `Provide practical, food-safety-conscious estimates (USDA/FDA aligned). If an image is provided, inspect visible cues like discoloration, bruising, wilting, moisture, or mold. Always remind users that visual inspection cannot detect invisible pathogens.`,
    ].join('\n');

    const inputBlocks: Array<
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'text'; text: string }
    > = [];

    if (imageDataUrl && typeof imageDataUrl === 'string') {
      const parsed = parseDataUrl(imageDataUrl);
      if (parsed) {
        inputBlocks.push({
          type: 'image',
          mime_type: parsed.mimeType,
          data: parsed.data,
        });
      }
    }
    inputBlocks.push({ type: 'text', text: promptText });

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: inputBlocks,
      system_instruction:
        'You are FoodGuard AI, a cautious food safety and shelf-life specialist. Return strictly JSON matching the requested schema. Classify status strictly as "Fresh", "Use Soon", or "High Risk". Keep guidance concise, clear, and practical.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            name: { type: 'string', description: 'Refined food item name.' },
            category: { type: 'string', description: 'Food category.' },
            status: {
              type: 'string',
              enum: ['Fresh', 'Use Soon', 'High Risk'],
              description: 'Freshness risk tier.',
            },
            statusLabel: {
              type: 'string',
              description: 'Display label such as "Fresh", "Use Soon / Needs Attention", or "High Risk / Do Not Consume".',
            },
            shelfLife: {
              type: 'string',
              description: 'Short remaining shelf-life window, e.g. "4–5 Days" or "< 24 Hours".',
            },
            estimatedDays: {
              type: 'integer',
              description: 'Estimated days remaining from today (0 if expired/high risk).',
            },
            confidence: {
              type: 'integer',
              description: 'Illustrative confidence percentage between 50 and 96.',
            },
            warnings: {
              type: 'string',
              description: 'Specific spoilage warning signs to inspect for.',
            },
            storage: {
              type: 'string',
              description: 'Practical storage recommendations to maximize freshness.',
            },
            safety: {
              type: 'string',
              description: 'Important food safety disclaimer and tip.',
            },
          },
          required: [
            'name',
            'category',
            'status',
            'statusLabel',
            'shelfLife',
            'estimatedDays',
            'confidence',
            'warnings',
            'storage',
            'safety',
          ],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      throw new Error('No analysis returned from FoodGuard AI.');
    }
    const result = JSON.parse(raw);
    res.json(result);
  } catch (err) {
    console.error('Error in /api/scan:', err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/predict', async (req: Request, res: Response) => {
  try {
    const {
      foodType,
      purchaseDate,
      storageMethod,
      storageTemp,
      packaging,
      condition,
    } = req.body as {
      foodType?: string;
      purchaseDate?: string;
      storageMethod?: string;
      storageTemp?: number;
      packaging?: string;
      condition?: string;
    };

    const ai = getAiClient();
    const today = new Date().toISOString().slice(0, 10);

    const promptText = [
      `Estimate remaining shelf life and expiry range using these parameters:`,
      `Today's date: ${today}`,
      `Food Type: ${foodType || 'Leafy Greens'}`,
      `Purchase / Prep Date: ${purchaseDate || today}`,
      `Storage Method: ${storageMethod || 'Refrigerator'}`,
      `Storage Temperature: ${storageTemp ?? 4}°C`,
      `Packaging Type: ${packaging || 'Airtight Container'}`,
      `Current Condition: ${condition || 'Firm & Fresh'}`,
      `Provide 3 timeline phases (optimal, use soon, high risk) and a concise scientific explanation grounded in temperature and moisture effects.`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: promptText,
      system_instruction:
        'You are FoodGuard AI, a shelf-life modeling assistant. Return strictly JSON matching the schema. Use realistic USDA/FDA storage timelines. Never claim guarantees of safety.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            remainingShelfLife: { type: 'string', description: 'e.g. "3–4 Days" or "30–60 Days" or "< 24 Hours"' },
            expiryRange: { type: 'string', description: 'Formatted date range, e.g. "Dec 24 – Dec 25, 2026"' },
            recommendedStorage: { type: 'string', description: 'e.g. "Refrigerator at 1–4°C"' },
            riskTier: { type: 'string', enum: ['Fresh', 'Use Soon', 'High Risk'] },
            riskLabel: { type: 'string', description: 'e.g. "Low Risk (Illustrative)", "Moderate Risk", or "High Risk (Illustrative)"' },
            timeline: {
              type: 'object',
              properties: {
                peakWindow: { type: 'string' },
                peakLabel: { type: 'string' },
                warningWindow: { type: 'string' },
                warningLabel: { type: 'string' },
                riskWindow: { type: 'string' },
                riskLabel: { type: 'string' },
              },
              required: ['peakWindow', 'peakLabel', 'warningWindow', 'warningLabel', 'riskWindow', 'riskLabel'],
            },
            explanation: { type: 'string', description: '2-3 sentence scientific explanation of temperature, packaging, and spoilage risk.' },
          },
          required: [
            'remainingShelfLife',
            'expiryRange',
            'recommendedStorage',
            'riskTier',
            'riskLabel',
            'timeline',
            'explanation',
          ],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      throw new Error('No prediction returned from FoodGuard AI.');
    }
    res.json(JSON.parse(raw));
  } catch (err) {
    console.error('Error in /api/predict:', err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/assistant', async (req: Request, res: Response) => {
  try {
    const { messages, inventory, userName } = req.body as {
      messages?: Array<{ role: 'user' | 'assistant'; text: string }>;
      inventory?: Array<{ name: string; category: string; purchase: string; expiry: string; status: string }>;
      userName?: string;
    };

    const ai = getAiClient();
    const today = new Date().toISOString().slice(0, 10);

    const inventorySummary = Array.isArray(inventory) && inventory.length > 0
      ? inventory
          .map((item) => `- ${item.name} (${item.category}): purchased ${item.purchase}, est. expiry ${item.expiry}, status ${item.status}`)
          .join('\n')
      : 'No items currently logged.';

    const conversation = Array.isArray(messages)
      ? messages
          .slice(-10)
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
          .join('\n')
      : '';

    const systemInstruction = [
      `You are FoodGuard AI Assistant, helping ${userName || 'the user'} manage kitchen food safety, freshness, storage, and waste reduction.`,
      `Today's date is ${today}.`,
      `Current kitchen inventory:`,
      inventorySummary,
      `Give clear, concise, friendly, USDA/FDA-aligned advice in 2–4 sentences. Reference their actual inventory items when relevant. Remind users to discard food if it smells, looks, or feels off.`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: conversation || 'Hello, what should I know about my food inventory today?',
      system_instruction: systemInstruction,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      throw new Error('No response returned from FoodGuard AI Assistant.');
    }
    res.json({ reply });
  } catch (err) {
    console.error('Error in /api/assistant:', err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FoodGuard AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
