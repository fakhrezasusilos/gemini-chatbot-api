import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'node:url';
import { GoogleGenerativeAI } from '@google/genai';

const _filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_filename);

const app = express();

const genAI = new GoogleGenerativeAI(process.env.API_KEY);

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(_dirname, 'public')));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

app.post('/api/chat', async (req, res) => {
  try {
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const { messages } = req.body;
    if (!Array.isArray(messages)) throw new Error('Messages must be an array');

    const contents = messages.map(msg => ({
      // The Gemini API expects 'model' for the bot's role
      role: msg.role === 'bot' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const result = await model.generateContent({
      contents: contents,
      generationConfig: {
        temperature: 0.2,
      }
    });
    const response = result.response;
    res.json({ response: response.text() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});