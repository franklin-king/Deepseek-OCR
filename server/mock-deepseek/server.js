const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: 'http://localhost:4000' }));
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/infer', async (req, res) => {
  try {
    const { prompt, image_base64, mode } = req.body || {};
    if (!image_base64) {
      return res.status(400).json({ error: 'image_base64 is required' });
    }
    const text = `[Mock OCR] Prompt: ${prompt || 'N/A'} | Mode: ${mode || 'image'} | Image bytes: ${image_base64.length}`;
    return res.json({ text, confidence: 0.9 });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server error' });
  }
});

const port = process.env.PORT || 8000;
app.listen(port, () => {
  console.log(`DeepSeek-OCR mock server running at http://localhost:${port}`);
});

