// pages/api/scrape.js
// Vercel Serverless Function - scrapes NovelFull.net

import axios from 'axios';
import * as cheerio from 'cheerio';

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

async function fetchHtml(url) {
  const res = await axios.get(url, { headers: HEADERS, timeout: 15000 });
  return cheerio.load(res.data);
}

async function getNovelInfo(slug) {
  const url = `https://novelfull.net/${slug}`;
  const $ = await fetchHtml(url);

  const title = $('h3.title').text().trim() || $('h1').first().text().trim() || 'Unknown Title';
  const author = $('div.info a[href*="author"]').first().text().trim() || 'Unknown Author';
  const cover = $('div.book img').attr('src') || '';
  const coverUrl = cover.startsWith('http') ? cover : `https://novelfull.net${cover}`;
  const description = $('div.desc-text').text().trim() || $('div.description').text().trim();
  const status = $('div.info .l-chapter').closest('li').find('a').first().text().trim();

  const genres = [];
  $('div.info a[href*="genre"]').each((_, el) => {
    genres.push($(el).text().trim());
  });

  return { title, author, cover: coverUrl, description, genres, status, slug, url };
}

async function getChapterList(slug, page = 1) {
  const url = `https://novelfull.net/${slug}?page=${page}`;
  const $ = await fetchHtml(url);

  const chapters = [];
  $('ul.list-chapter li a').each((_, el) => {
    const href = $(el).attr('href') || '';
    const title = $(el).text().trim();
    if (href && title) {
      chapters.push({ title, url: `https://novelfull.net${href}`, slug: href });
    }
  });

  const lastPage = parseInt($('ul.pagination li:last-child a').attr('data-page') || '1');
  return { chapters, lastPage };
}

async function getChapterContent(chapterPath) {
  const url = chapterPath.startsWith('http') ? chapterPath : `https://novelfull.net${chapterPath}`;
  const $ = await fetchHtml(url);

  const title = $('a.chapter-title').text().trim() || $('h2').first().text().trim();

  // Remove ads and scripts
  $('script, .ads, .adsbygoogle, #adv').remove();

  const content = $('#chapter-content').html() || '';
  const cleanContent = content
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();

  // Get prev/next
  const prevHref = $('a#prev_chap').attr('href') || '';
  const nextHref = $('a#next_chap').attr('href') || '';

  return {
    title,
    content: cleanContent,
    prev: prevHref,
    next: nextHref,
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const { action, slug, page, chapter } = req.query;

  try {
    if (action === 'info') {
      const data = await getNovelInfo(slug);
      return res.status(200).json({ success: true, data });
    }

    if (action === 'chapters') {
      const data = await getChapterList(slug, parseInt(page || '1'));
      return res.status(200).json({ success: true, data });
    }

    if (action === 'read') {
      const data = await getChapterContent(decodeURIComponent(chapter));
      return res.status(200).json({ success: true, data });
    }

    return res.status(400).json({ success: false, error: 'Invalid action' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: err.message });
  }
}
