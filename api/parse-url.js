import axios from 'axios';
import * as cheerio from 'cheerio';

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
    const { url } = req.body || {};
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'No URL provided' });
    }

    const response = await axios.get(url.trim(), {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      timeout: 15000,
      maxRedirects: 5,
      validateStatus: (status) => status >= 200 && status < 400,
    });

    const $ = cheerio.load(response.data);
    $('script, style, nav, footer, header, aside, .ad, .advertisement, .sidebar, .comments').remove();

    const selectors = [
      'article',
      '[role="main"]',
      '.post-content',
      '.article-content',
      '.entry-content',
      '.content',
      'main',
      '.story-body',
      '#article-body',
      '.post-body',
      '.article-body',
    ];

    let text = '';
    for (const selector of selectors) {
      const content = $(selector).text();
      if (content && content.length > text.length) {
        text = content;
      }
    }

    if (!text || text.length < 100) {
      text = $('body').text();
    }

    text = cleanText(text);
    if (!text || text.length < 10) {
      return res.status(400).json({ error: 'Could not extract text from URL' });
    }

    return res.status(200).json({
      text,
      wordCount: text.split(/\s+/).filter((w) => w).length,
    });
  } catch (error) {
    console.error('parse-url error:', error);
    const message =
      error.response?.status === 404
        ? 'Page not found (404)'
        : error.code === 'ENOTFOUND'
          ? 'Could not reach URL'
          : error.response?.status
            ? `Server returned ${error.response.status}`
            : 'Failed to fetch URL';
    return res.status(500).json({ error: message });
  }
}
