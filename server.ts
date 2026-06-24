import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  app.post('/api/generate-report', async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Raw notes text is required' });
      }

      if (!process.env.GEMINI_API_KEY) {
         return res.status(500).json({ error: 'GEMINI_API_KEY map is missing in server environment' });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const promptContext = `Raw Pasted Dump:
${text}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are an expert bug bounty hunter and report writer. The user has pasted a single chaotic dump of notes, which may include the target program, scope/domain, HTTP requests, and the findings. Your task is to parse this dump, extract the target project and scope (if identifiable), and transform the findings into a professional bug bounty report. Also provide feedback on what might be missing.
        
${promptContext}

Extract and structure this information. Output the result in JSON format matching the given schema.`,
        config: {
          responseMimeType: "application/json",
          tools: [{
            googleSearch: {}
          }],
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "A concise and professional title for the vulnerability" },
              project: { type: Type.STRING, description: "The extracted target project name or domain (if found in notes)" },
              scope: { type: Type.STRING, description: "The extracted scope or affected asset (if found in notes)" },
              report: { type: Type.STRING, description: "The full professional bug bounty report in Markdown format. Should include Title, Description, Impact, Reproduction Steps, Proof of Concept, and Mitigation if possible." },
              missingInfo: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of specific pieces of information missing from the notes that would make the report better (e.g. 'Missing browser version', 'Needs clear PoC payload request/response')." },
              bountyEstimate: { type: Type.STRING, description: "An estimated bounty tier or amount based on common platforms (e.g., Low ($50-$200), High ($1000+)) and reasoning based on the impact." },
              duplicateConsideration: { type: Type.STRING, description: "Analysis on whether this type of bug is commonly a duplicate (dup) and what to consider when reporting." }
            },
            required: ["title", "report", "missingInfo", "bountyEstimate", "duplicateConsideration"]
          }
        }
      });

      let responseText = response.text;
      if (!responseText) {
        throw new Error('No text returned from AI model');
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error('Error generating report:', error);
      const errorMessage = error.message || '';
      if (error.status === 429 || errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({ error: 'Gemini API rate limit exceeded. You may have run out of quota. Please check your billing details at Google AI Studio.' });
      }
      res.status(500).json({ error: error.message || 'An error occurred during generation' });
    }
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const { messages, mode } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Messages array is required' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY map is missing in server environment' });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      let model = 'gemini-3.5-flash';
      let config: any = {
        systemInstruction: 'You are an expert bug bounty assistant. Help users write scripts, identify bypasses, or evaluate severity for their vulnerabilties. Provide actionable, concise advice. Also utilize Immunefi logic (Web3/Crypto focus) when relevant.'
      };

      if (mode === 'fast') {
        model = 'gemini-3.1-flash-lite';
      } else if (mode === 'think') {
        model = 'gemini-3.1-pro-preview';
        config.thinkingConfig = { thinkingLevel: 'HIGH' };
      }

      const response = await ai.models.generateContent({
        model,
        contents: messages,
        config
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error('Error generating chat:', error);
      const errorMessage = error.message || '';
      if (error.status === 429 || errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({ error: 'Gemini API rate limit exceeded. You may have run out of quota. Please check your billing details at Google AI Studio.' });
      }
      res.status(500).json({ error: error.message || 'An error occurred during chat generation' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
