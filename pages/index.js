// pages/index.js
import { useState } from 'react';
import Head from 'next/head';
import styles from '../styles/Home.module.css';

export default function Home() {
  const [slug, setSlug] = useState('');
  const [novel, setNovel] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [view, setView] = useState('home'); // home | novel | read
  const [readContent, setReadContent] = useState(null);
  const [readLoading, setReadLoading] = useState(false);
  const [chapterPage, setChapterPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [fontSize, setFontSize] = useState(18);
  const [darkMode, setDarkMode] = useState(true);

  const POPULAR = [
    { title: 'Solo Leveling', slug: 'solo-leveling.html' },
    { title: 'Martial God Asura', slug: 'martial-god-asura.html' },
    { title: 'The Beginning After The End', slug: 'the-beginning-after-the-end.html' },
    { title: 'Reincarnation Of The Strongest Sword God', slug: 'reincarnation-of-the-strongest-sword-god.html' },
    { title: 'Overlord', slug: 'overlord.html' },
    { title: 'Coiling Dragon', slug: 'coiling-dragon.html' },
  ];

  async function fetchNovel(novelSlug) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/scrape?action=info&slug=${novelSlug}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setNovel(json.data);

      const chRes = await fetch(`/api/scrape?action=chapters&slug=${novelSlug}&page=1`);
      const chJson = await chRes.json();
      if (chJson.success) {
        setChapters(chJson.data.chapters);
        setLastPage(chJson.data.lastPage);
        setChapterPage(1);
      }
      setView('novel');
    } catch (e) {
      setError('Gagal memuat novel. Coba slug yang lain.');
    } finally {
      setLoading(false);
    }
  }

  async function loadMoreChapters(page) {
    const res = await fetch(`/api/scrape?action=chapters&slug=${novel.slug}&page=${page}`);
    const json = await res.json();
    if (json.success) {
      setChapters(json.data.chapters);
      setChapterPage(page);
    }
  }

  async function readChapter(chapterUrl) {
    setReadLoading(true);
    setView('read');
    try {
      const res = await fetch(`/api/scrape?action=read&chapter=${encodeURIComponent(chapterUrl)}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setReadContent(json.data);
      window.scrollTo(0, 0);
    } catch (e) {
      setError('Gagal memuat chapter.');
    } finally {
      setReadLoading(false);
    }
  }

  const theme = darkMode ? 'dark' : 'light';

  return (
    <div className={`app ${theme}`}>
      <Head>
        <title>NovélArc — Read Web Novels</title>
        <meta name="description" content="Read web novels online" />
        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;900&family=Crimson+Pro:ital,wght@0,300;0,400;0,600;1,300;1,400&display=swap" rel="stylesheet" />
      </Head>

      {/* ── NAVBAR ── */}
      <nav className="navbar">
        <div className="nav-inner">
          <div className="logo" onClick={() => setView('home')}>
            <span className="logo-icon">⚔</span>
            <span className="logo-text">NovélArc</span>
          </div>
          <div className="nav-actions">
            {view !== 'home' && (
              <button className="btn-ghost" onClick={() => setView(view === 'read' ? 'novel' : 'home')}>
                ← Back
              </button>
            )}
            <button className="btn-theme" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? '☀' : '☾'}
            </button>
          </div>
        </div>
      </nav>

      {/* ── HOME VIEW ── */}
      {view === 'home' && (
        <main className="home">
          <div className="hero">
            <div className="hero-bg" />
            <h1 className="hero-title">Enter the<br /><em>World of Stories</em></h1>
            <p className="hero-sub">Read thousands of web novels from NovelFull</p>

            <div className="search-box">
              <input
                className="search-input"
                placeholder="Enter novel slug (e.g. solo-leveling.html)"
                value={slug}
                onChange={e => setSlug(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && slug && fetchNovel(slug)}
              />
              <button
                className="search-btn"
                onClick={() => slug && fetchNovel(slug)}
                disabled={loading}
              >
                {loading ? '...' : 'Read →'}
              </button>
            </div>

            {error && <p className="error">{error}</p>}
          </div>

          <section className="popular-section">
            <h2 className="section-title">Popular Novels</h2>
            <div className="popular-grid">
              {POPULAR.map((n, i) => (
                <div
                  key={i}
                  className="popular-card"
                  onClick={() => fetchNovel(n.slug)}
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  <div className="card-num">{String(i + 1).padStart(2, '0')}</div>
                  <div className="card-info">
                    <div className="card-title">{n.title}</div>
                    <div className="card-action">Read now →</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {/* ── NOVEL DETAIL VIEW ── */}
      {view === 'novel' && novel && (
        <main className="novel-detail">
          <div className="novel-header">
            <div className="novel-cover-wrap">
              {novel.cover && (
                <img src={novel.cover} alt={novel.title} className="novel-cover" />
              )}
            </div>
            <div className="novel-meta">
              <div className="novel-genres">
                {novel.genres.map((g, i) => <span key={i} className="genre-tag">{g}</span>)}
              </div>
              <h1 className="novel-title">{novel.title}</h1>
              <p className="novel-author">by {novel.author}</p>
              {novel.description && (
                <p className="novel-desc">{novel.description.slice(0, 300)}...</p>
              )}
              <button className="btn-primary" onClick={() => chapters[0] && readChapter(chapters[0].url)}>
                Start Reading →
              </button>
            </div>
          </div>

          <div className="chapters-section">
            <div className="chapters-header">
              <h2 className="section-title">Chapters</h2>
              <div className="page-nav">
                <button disabled={chapterPage <= 1} onClick={() => loadMoreChapters(chapterPage - 1)} className="btn-ghost">‹ Prev</button>
                <span className="page-info">Page {chapterPage} / {lastPage}</span>
                <button disabled={chapterPage >= lastPage} onClick={() => loadMoreChapters(chapterPage + 1)} className="btn-ghost">Next ›</button>
              </div>
            </div>
            <div className="chapter-list">
              {chapters.map((ch, i) => (
                <div key={i} className="chapter-item" onClick={() => readChapter(ch.url)}>
                  <span className="ch-title">{ch.title}</span>
                  <span className="ch-arrow">→</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ── READ VIEW ── */}
      {view === 'read' && (
        <main className="reader">
          <div className="reader-controls">
            <button className="btn-ghost" onClick={() => setFontSize(f => Math.max(14, f - 2))}>A−</button>
            <span className="font-label">{fontSize}px</span>
            <button className="btn-ghost" onClick={() => setFontSize(f => Math.min(28, f + 2))}>A+</button>
          </div>

          {readLoading ? (
            <div className="reader-loading">
              <div className="spinner" />
              <p>Loading chapter...</p>
            </div>
          ) : readContent ? (
            <div className="reader-body">
              <h2 className="reader-title">{readContent.title}</h2>
              <div
                className="reader-content"
                style={{ fontSize: `${fontSize}px` }}
                dangerouslySetInnerHTML={{ __html: readContent.content }}
              />
              <div className="reader-nav">
                {readContent.prev && (
                  <button className="btn-primary" onClick={() => readChapter(`https://novelfull.net${readContent.prev}`)}>
                    ← Previous
                  </button>
                )}
                {readContent.next && (
                  <button className="btn-primary" onClick={() => readChapter(`https://novelfull.net${readContent.next}`)}>
                    Next Chapter →
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </main>
      )}

      <style jsx global>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }

        .dark {
          --bg: #0d0c0e;
          --bg2: #13111a;
          --bg3: #1c1928;
          --surface: #1e1b2e;
          --border: #2e2a45;
          --text: #e8e4f0;
          --text2: #9990b8;
          --accent: #c9a84c;
          --accent2: #e8c97a;
          --red: #c0392b;
        }
        .light {
          --bg: #f5f0e8;
          --bg2: #ede7d9;
          --bg3: #e2d9c8;
          --surface: #fff8ee;
          --border: #d4c9b0;
          --text: #1a1208;
          --text2: #6b5c40;
          --accent: #8b6914;
          --accent2: #a07c1e;
          --red: #c0392b;
        }

        body {
          background: var(--bg);
          color: var(--text);
          font-family: 'Crimson Pro', Georgia, serif;
          min-height: 100vh;
          transition: background 0.3s, color 0.3s;
        }

        /* NAVBAR */
        .navbar {
          position: sticky; top: 0; z-index: 100;
          background: var(--bg);
          border-bottom: 1px solid var(--border);
          backdrop-filter: blur(12px);
        }
        .nav-inner {
          max-width: 1100px; margin: 0 auto;
          padding: 0 2rem;
          height: 64px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .logo {
          display: flex; align-items: center; gap: 10px;
          cursor: pointer;
        }
        .logo-icon { font-size: 1.4rem; }
        .logo-text {
          font-family: 'Cinzel', serif;
          font-size: 1.4rem;
          font-weight: 900;
          color: var(--accent);
          letter-spacing: 0.05em;
        }
        .nav-actions { display: flex; align-items: center; gap: 1rem; }
        .btn-ghost {
          background: none;
          border: 1px solid var(--border);
          color: var(--text2);
          padding: 0.4rem 1rem;
          border-radius: 4px;
          cursor: pointer;
          font-family: 'Crimson Pro', serif;
          font-size: 1rem;
          transition: all 0.2s;
        }
        .btn-ghost:hover { border-color: var(--accent); color: var(--accent); }
        .btn-ghost:disabled { opacity: 0.3; cursor: not-allowed; }
        .btn-theme {
          background: none; border: none;
          font-size: 1.3rem; cursor: pointer;
          padding: 4px 8px;
        }

        /* HERO */
        .home { max-width: 1100px; margin: 0 auto; padding: 0 2rem 4rem; }
        .hero {
          position: relative;
          padding: 6rem 0 4rem;
          text-align: center;
          overflow: hidden;
        }
        .hero-bg {
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 60% 50% at 50% 0%, color-mix(in srgb, var(--accent) 12%, transparent), transparent);
          pointer-events: none;
        }
        .hero-title {
          font-family: 'Cinzel', serif;
          font-size: clamp(2.5rem, 6vw, 5rem);
          font-weight: 900;
          line-height: 1.1;
          letter-spacing: -0.01em;
          margin-bottom: 1rem;
        }
        .hero-title em {
          font-style: italic;
          color: var(--accent);
          font-family: 'Cinzel', serif;
        }
        .hero-sub {
          font-size: 1.2rem;
          color: var(--text2);
          margin-bottom: 2.5rem;
        }

        .search-box {
          display: flex;
          max-width: 560px; margin: 0 auto;
          border: 1px solid var(--border);
          border-radius: 6px;
          overflow: hidden;
          background: var(--surface);
          transition: border-color 0.2s;
        }
        .search-box:focus-within { border-color: var(--accent); }
        .search-input {
          flex: 1; padding: 1rem 1.2rem;
          background: none; border: none; outline: none;
          color: var(--text);
          font-family: 'Crimson Pro', serif;
          font-size: 1.1rem;
        }
        .search-input::placeholder { color: var(--text2); }
        .search-btn {
          padding: 1rem 1.8rem;
          background: var(--accent);
          border: none; color: #0d0c0e;
          font-family: 'Cinzel', serif;
          font-size: 0.95rem;
          font-weight: 700;
          cursor: pointer;
          letter-spacing: 0.05em;
          transition: background 0.2s;
        }
        .search-btn:hover { background: var(--accent2); }
        .search-btn:disabled { opacity: 0.5; }
        .error { color: var(--red); margin-top: 1rem; font-size: 1rem; }

        /* POPULAR */
        .section-title {
          font-family: 'Cinzel', serif;
          font-size: 1.3rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--accent);
          margin-bottom: 1.5rem;
        }
        .popular-section { padding-top: 3rem; }
        .popular-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1px;
          border: 1px solid var(--border);
          border-radius: 8px;
          overflow: hidden;
          background: var(--border);
        }
        .popular-card {
          display: flex; align-items: center; gap: 1.2rem;
          padding: 1.2rem 1.5rem;
          background: var(--surface);
          cursor: pointer;
          transition: background 0.2s;
          animation: fadeUp 0.5s ease both;
        }
        .popular-card:hover { background: var(--bg3); }
        .card-num {
          font-family: 'Cinzel', serif;
          font-size: 1.6rem;
          font-weight: 900;
          color: var(--border);
          min-width: 40px;
        }
        .popular-card:hover .card-num { color: var(--accent); }
        .card-title {
          font-size: 1.05rem;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .card-action { font-size: 0.9rem; color: var(--accent); opacity: 0; transition: opacity 0.2s; }
        .popular-card:hover .card-action { opacity: 1; }

        /* NOVEL DETAIL */
        .novel-detail { max-width: 1100px; margin: 0 auto; padding: 3rem 2rem; }
        .novel-header {
          display: flex; gap: 3rem;
          margin-bottom: 3rem;
          padding-bottom: 3rem;
          border-bottom: 1px solid var(--border);
        }
        .novel-cover-wrap { flex-shrink: 0; }
        .novel-cover {
          width: 180px; height: 260px;
          object-fit: cover;
          border-radius: 6px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.5);
          border: 1px solid var(--border);
        }
        .novel-meta { flex: 1; }
        .novel-genres { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
        .genre-tag {
          padding: 3px 12px;
          border: 1px solid var(--accent);
          border-radius: 2px;
          font-size: 0.8rem;
          color: var(--accent);
          font-family: 'Cinzel', serif;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        .novel-title {
          font-family: 'Cinzel', serif;
          font-size: clamp(1.6rem, 4vw, 2.8rem);
          font-weight: 900;
          line-height: 1.2;
          margin-bottom: 0.5rem;
        }
        .novel-author { color: var(--text2); font-size: 1.1rem; margin-bottom: 1rem; font-style: italic; }
        .novel-desc { color: var(--text2); line-height: 1.8; font-size: 1.05rem; margin-bottom: 1.5rem; }
        .btn-primary {
          padding: 0.8rem 2rem;
          background: var(--accent);
          border: none; color: #0d0c0e;
          font-family: 'Cinzel', serif;
          font-size: 0.95rem; font-weight: 700;
          cursor: pointer; border-radius: 4px;
          letter-spacing: 0.05em;
          transition: background 0.2s, transform 0.15s;
        }
        .btn-primary:hover { background: var(--accent2); transform: translateY(-1px); }

        /* CHAPTERS */
        .chapters-header {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 1rem;
        }
        .page-nav { display: flex; align-items: center; gap: 0.8rem; }
        .page-info { color: var(--text2); font-size: 0.9rem; }
        .chapter-list {
          border: 1px solid var(--border);
          border-radius: 6px;
          overflow: hidden;
        }
        .chapter-item {
          display: flex; justify-content: space-between; align-items: center;
          padding: 0.9rem 1.3rem;
          border-bottom: 1px solid var(--border);
          cursor: pointer;
          transition: background 0.15s;
        }
        .chapter-item:last-child { border-bottom: none; }
        .chapter-item:hover { background: var(--bg3); }
        .ch-title { font-size: 1rem; }
        .ch-arrow { color: var(--accent); opacity: 0; transition: opacity 0.15s; }
        .chapter-item:hover .ch-arrow { opacity: 1; }

        /* READER */
        .reader { max-width: 720px; margin: 0 auto; padding: 2rem 2rem 6rem; }
        .reader-controls {
          display: flex; align-items: center; gap: 0.8rem;
          justify-content: flex-end;
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border);
        }
        .font-label { color: var(--text2); font-size: 0.9rem; min-width: 40px; text-align: center; }
        .reader-loading {
          text-align: center;
          padding: 6rem 0;
          color: var(--text2);
        }
        .spinner {
          width: 40px; height: 40px;
          border: 2px solid var(--border);
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 1rem;
        }
        .reader-title {
          font-family: 'Cinzel', serif;
          font-size: 1.5rem;
          font-weight: 600;
          text-align: center;
          margin-bottom: 3rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid var(--border);
          color: var(--accent);
        }
        .reader-content {
          line-height: 2;
          color: var(--text);
          font-weight: 300;
        }
        .reader-content p { margin-bottom: 1.2em; }
        .reader-nav {
          display: flex; justify-content: center; gap: 1rem;
          margin-top: 4rem;
          padding-top: 2rem;
          border-top: 1px solid var(--border);
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 640px) {
          .novel-header { flex-direction: column; }
          .novel-cover { width: 140px; height: 200px; }
          .hero { padding: 4rem 0 2rem; }
        }
      `}</style>
    </div>
  );
}
