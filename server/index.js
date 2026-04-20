import express from 'express';
import cors from 'cors';
import fileUpload from 'express-fileupload';
import mammoth from 'mammoth';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Use dynamic import for pdfjs-dist
let pdfjsLib = null;

async function initPdfJs() {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjsLib = pdfjs;
}

initPdfJs();

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use(fileUpload({
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
}));

// Parse PDF using pdfjs-dist
async function parsePDF(buffer) {
  if (!pdfjsLib) {
    await initPdfJs();
  }

  const uint8Array = new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
  const pdf = await loadingTask.promise;

  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map(item => item.str).join(' ');
    fullText += pageText + ' ';
  }

  return fullText;
}

function getUploadedFile(req) {
  if (req.files?.file?.data && req.files?.file?.name) {
    return {
      buffer: req.files.file.data,
      filename: req.files.file.name,
    };
  }

  const { file, filename } = req.body || {};
  if (file && filename) {
    return {
      buffer: Buffer.from(file, 'base64'),
      filename,
    };
  }

  return null;
}

// Parse uploaded file (PDF, DOCX, TXT)
app.post('/api/parse-file', async (req, res) => {
  try {
    const uploadedFile = getUploadedFile(req);

    if (!uploadedFile) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { buffer, filename } = uploadedFile;
    const normalizedFilename = filename.toLowerCase();
    let text = '';

    console.log(`Processing file: ${normalizedFilename}, size: ${buffer.length} bytes`);

    if (normalizedFilename.endsWith('.pdf')) {
      text = await parsePDF(buffer);
    } else if (normalizedFilename.endsWith('.docx') || normalizedFilename.endsWith('.doc')) {
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else if (normalizedFilename.endsWith('.txt')) {
      text = buffer.toString('utf-8');
    } else {
      return res.status(400).json({ error: 'Unsupported file type. Please upload PDF, DOCX, or TXT.' });
    }

    text = cleanText(text);

    if (!text || text.length < 10) {
      return res.status(400).json({ error: 'Could not extract text from file' });
    }

    console.log(`Extracted ${text.split(/\s+/).filter(w => w).length} words`);
    res.json({ text, wordCount: text.split(/\s+/).filter(w => w).length });
  } catch (error) {
    console.error('File parsing error:', error);
    res.status(500).json({ error: 'Failed to parse file: ' + error.message });
  }
});

// Extract text from URL
app.post('/api/parse-url', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'No URL provided' });
    }

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
      },
      timeout: 10000
    });

    const $ = cheerio.load(response.data);

    // Remove script, style, nav, footer, header elements
    $('script, style, nav, footer, header, aside, .ad, .advertisement, .sidebar, .comments').remove();

    // Try to find the main content
    let text = '';

    // Common article selectors
    const selectors = [
      'article',
      '[role="main"]',
      '.post-content',
      '.article-content',
      '.entry-content',
      '.content',
      'main',
      '.story-body',
      '#article-body'
    ];

    for (const selector of selectors) {
      const content = $(selector).text();
      if (content && content.length > text.length) {
        text = content;
      }
    }

    // Fallback to body if no content found
    if (!text || text.length < 100) {
      text = $('body').text();
    }

    text = cleanText(text);

    if (!text || text.length < 10) {
      return res.status(400).json({ error: 'Could not extract text from URL' });
    }

    res.json({ text, wordCount: text.split(/\s+/).filter(w => w).length });
  } catch (error) {
    console.error('URL parsing error:', error);
    res.status(500).json({ error: 'Failed to fetch and parse URL' });
  }
});

function cleanText(text) {
  return text
    .replace(/\s+/g, ' ')           // Normalize whitespace
    .replace(/\n+/g, ' ')           // Remove newlines
    .replace(/[^\w\s.,!?;:'"()-]/g, '') // Keep only basic punctuation
    .trim();
}

app.listen(PORT, () => {
  console.log(`Ease Read server running on http://localhost:${PORT}`);
});
