// Shared by the No L and Triple Digits web versions. No frameworks. Analytics comes from the site-wide /analytics.js, not this file.
'use strict';
const Hoops = (() => {
  const DATA = 'https://hoops-data666c94c7-hje2oxxeefu6.s3.us-east-1.amazonaws.com/v1/';

  async function load(path) {
    const r = await fetch(DATA + path, { cache: 'no-cache' });
    if (!r.ok) throw new Error(path + ' ' + r.status);
    return r.json();
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  const time = d => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const day = d => d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  const weekday = d => d.toLocaleDateString([], { weekday: 'short' });

  /** "Updated just now", "Updated 12 min ago", "Updated 2 hr ago", "Updated Dec 1". */
  function freshness(iso, now = new Date()) {
    const s = Math.max(0, (now - new Date(iso)) / 1000);
    if (s < 60) return 'Updated just now';
    if (s < 3600) return `Updated ${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `Updated ${Math.floor(s / 3600)} hr ago`;
    return 'Updated ' + day(new Date(iso));
  }
  const isStale = (iso, now = new Date()) => now - new Date(iso) > 30 * 60 * 1000;

  const record = r => `${r.wins}-${r.losses}`;
  const side = (g, id) => g.home.team.id === id ? g.home : g.away.team.id === id ? g.away : null;
  const other = (g, id) => g.home.team.id === id ? g.away : g.away.team.id === id ? g.home : null;
  const venueWord = (g, id) => g.neutralSite || g.home.team.id === id ? 'vs' : 'at';
  const ranked = s => s.rank ? `No. ${s.rank} ${s.team.name}` : s.team.name;

  function tvLabel(t) { return t.kind === 'streaming' ? `${t.name} (streaming)` : t.name; }
  function watchText(g) {
    const all = g.tv || [];
    const national = all.filter(t => t.market === 'national');
    const shown = national.length ? national : all.filter(t => t.kind === 'streaming');
    return shown.length ? shown.map(tvLabel).join(', ') : null;
  }
  function localTVText(g) {
    const local = (g.tv || []).filter(t => t.market !== 'national' && t.kind === 'tv');
    return local.length ? local.map(t => `${t.name} (${t.market === 'home' ? 'home' : 'away'} market)`).join(', ') : null;
  }
  const tvLine = g => watchText(g) || localTVText(g);
  function espnLink(url) {
    try { const u = new URL(url); return u.protocol === 'https:' && (u.host === 'www.espn.com' || u.host === 'espn.com') ? u.href : null; }
    catch { return null; }
  }

  function logo(team, show, cls = 'logo') {
    if (!show) return '';
    const src = team.logo || `https://a.espncdn.com/i/teamlogos/ncaa/500/${encodeURIComponent(team.id)}.png`;
    return `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
  }

  const SHARE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  /** A share button; data lives on the element and the page wires one click handler. */
  function shareButton(text, url, label = 'Share') {
    return `<button class="share" type="button" data-share-text="${esc(text)}" data-share-url="${esc(url)}" aria-label="${esc(label)}">${SHARE_ICON}</button>`;
  }

  /** The same, as a labeled pill for headers and detail cards. */
  function sharePill(text, url, label = 'Share') {
    return `<button class="pill" type="button" data-share-text="${esc(text)}" data-share-url="${esc(url)}">${esc(label)}</button>`;
  }

  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('on'), 1800);
  }

  async function share(title, text, url) {
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); toast('Link copied'); }
    catch { prompt('Copy this link', url); }
  }

  function wireShare(title) {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-share-url]');
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      share(title, b.dataset.shareText, b.dataset.shareUrl);
    });
  }

  /** Points the Smart App Banner at the page being looked at, so the app opens the same thing. */
  function smartBanner(appID) {
    let m = document.querySelector('meta[name="apple-itunes-app"]');
    if (!m) { m = document.createElement('meta'); m.name = 'apple-itunes-app'; document.head.append(m); }
    m.content = `app-id=${appID}, app-argument=${location.href}`;
  }

  return { load, esc, sameDay, time, day, weekday, freshness, isStale, record, side, other, venueWord, ranked,
           watchText, localTVText, tvLine, espnLink, logo, shareButton, sharePill, share, wireShare, smartBanner, toast };
})();
