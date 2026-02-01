import mammoth from 'mammoth';

// Dynamic import for pdfjs (avoids top-level issues in serverless)
let pdfjsLib = null;
async function getPdfJs() {
  if (!pdfjsLib) {
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    pdfjsLib = pdfjs;
  }
  return pdfjsLib;
}

async function parsePDF(buffer) {
  const pdfjs = await getPdfJs();
  const uint8Array = new Uint8Array(buffer);
  const loadingTask = pdfjs.getDocument({ data: uint8Array });
  const pdf = await loadingTask.promise;
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    fullText += textContent.items.map((item) => item.str).join(' ') + ' ';
  }
  return fullText;
}

function cleanText(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, ' ')
    .replace(/[^\w\s.,!?;:'"()-]/g, '')
    .trim();
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { file, filename } = req.body || {};
    if (!file || !filename) {
      return res.status(400).json({ error: 'No file uploaded. Send JSON: { file: base64String, filename: "x.pdf" }' });
    }

    const buffer = Buffer.from(file, 'base64');
    const name = filename.toLowerCase();
    let text = '';

    if (name.endsWith('.pdf')) {
      text = await parsePDF(buffer);
    } else if (name.endsWith('.docx') || name.endsWith('.doc')) {
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else if (name.endsWith('.txt')) {
      text = buffer.toString('utf-8');
    } else {
      return res.status(400).json({ error: 'Unsupported file type. Use PDF, DOCX, or TXT.' });
    }

    text = cleanText(text);
    if (!text || text.length < 10) {
      return res.status(400).json({ error: 'Could not extract text from file' });
    }

    return res.status(200).json({
      text,
      wordCount: text.split(/\s+/).filter((w) => w).length,
    });
  } catch (error) {
    console.error('parse-file error:', error);
    return res.status(500).json({ error: 'Failed to parse file: ' + (error.message || 'Unknown error') });
  }
}
