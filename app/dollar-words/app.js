// Dollar Words on the web: the page a shared word links to, and a box to try
// words. Links: ?w=<word>&b=founder,first,top10 (the app builds these, see
// ShareLink.swift). Letter values mirror LetterValue.swift: A = 1¢ … Z = 26¢,
// anything else 0¢.
'use strict';
(() => {
  const APP_ID = '6462712171';
  // CloudKit web API token: read-only, public database only, and limited to
  // the busgood.com origin in the CloudKit Console. Meant to sit in a web page.
  const CK = 'https://api.apple-cloudkit.com/database/1/iCloud.com.timhibbard.dollarword/production/public/records/query'
    + '?ckAPIToken=cfdbf52fe742106f7e3c8215dcc003663e54aa3a952f6b346d8823a103895e52';
  const BADGES = { founder: ['★', 'Founder'], first: ['🏆', 'First'], top10: ['🏅', 'Top Ten'] };

  const cents = ch => { const c = ch.toUpperCase().charCodeAt(0); return ch.length === 1 && c >= 65 && c <= 90 ? c - 64 : 0; };
  const letters = word => [...word.toUpperCase()].map(ch => ({ ch, cents: cents(ch) }));
  const total = word => letters(word).reduce((s, l) => s + l.cents, 0);
  const money = c => '$' + (c / 100).toFixed(2);
  const esc = s => s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const title = w => w.charAt(0).toUpperCase() + w.slice(1);
  const chips = word => letters(word).map(l => `<span class="chip"><b>${esc(l.ch)}</b><small>${l.cents}¢</small></span>`).join('');

  async function query(body) {
    const r = await fetch(CK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('CloudKit ' + r.status);
    const d = await r.json();
    if (d.serverErrorCode) throw new Error(d.serverErrorCode);
    return d;
  }

  // The word as the app stored it when someone found it, or null if nobody has
  async function lookUp(word) {
    const d = await query({ query: { recordType: 'dollarWords', filterBy: [{ fieldName: 'word', comparator: 'EQUALS', fieldValue: { value: word } }] },
                            resultsLimit: 1, desiredKeys: ['word'] });
    return d.records && d.records[0] || null;
  }

  // How many players have found it: one log record each
  async function players(record) {
    let count = 0, marker;
    for (let page = 0; page < 20; page++) {
      const body = { query: { recordType: 'foundWordLog', filterBy: [{ fieldName: 'dollarWord', comparator: 'EQUALS',
                     fieldValue: { value: { recordName: record.recordName, action: 'NONE' }, type: 'REFERENCE' } }] },
                     resultsLimit: 200, desiredKeys: ['dollarWord'] };
      if (marker) body.continuationMarker = marker;
      const d = await query(body);
      count += (d.records || []).length;
      marker = d.continuationMarker;
      if (!marker) break;
    }
    return count;
  }

  // MARK: The shared word
  const shared = document.getElementById('shared');
  function show(html) { shared.innerHTML = html; shared.hidden = false; }

  async function showShared() {
    const q = new URLSearchParams(location.search);
    const word = (q.get('w') || '').trim().toLowerCase().slice(0, 30);
    if (!word) return;
    // Open in the app when it's installed (Smart App Banner on Safari)
    document.querySelector('meta[name="apple-itunes-app"]').content = `app-id=${APP_ID}, app-argument=${location.href}`;
    show('<p class="note checking">Checking this word…</p>');
    let record;
    try {
      record = total(word) === 100 ? await lookUp(word) : null;
    } catch {
      show('<p class="note">Couldn’t check this word right now. Try the box below.</p>');
      return;
    }
    // Only words players have found get shown: a made-up link can't put words on this page
    if (!record) {
      show('<div class="card plain"><h1>Not a word we know</h1><p>That link’s word isn’t one Dollar Words players have found. Try one below.</p></div>');
      return;
    }
    const badges = (q.get('b') || '').split(',').filter(b => BADGES[b])
      .map(b => `<span class="pill">${BADGES[b][0]} ${BADGES[b][1]}</span>`).join('');
    document.title = `${title(word)} is a dollar word | Dollar Words`;
    show(`<div class="card">
      <p class="brand">$ DOLLAR WORDS</p>
      <h1>${esc(title(word))}</h1>
      <div class="chips">${chips(word)}</div>
      <p class="sum">✓ = $1.00</p>
      ${badges ? `<p class="pills">${badges}</p>` : ''}
      <p class="found" id="found"></p>
    </div>
    <p class="lede">${esc(title(word))} is a dollar word: its letters add up to exactly $1.00. Can you find one?</p>`);
    try {
      const n = await players(record);
      if (n > 0) document.getElementById('found').textContent = n === 1 ? 'Found by 1 player' : `Found by ${n.toLocaleString()} players`;
    } catch { /* the count is a nice extra; leave it off */ }
  }

  // MARK: Try a word
  const input = document.getElementById('try'), out = document.getElementById('total'), fill = document.getElementById('fill'),
        status = document.getElementById('status'), chipRow = document.getElementById('chips');
  function update() {
    const word = input.value.trim(), c = total(word);
    out.value = money(c);
    fill.style.width = Math.min(100, c) + '%';
    fill.classList.toggle('over', c > 100);
    fill.classList.toggle('done', c === 100);
    chipRow.innerHTML = word ? chips(word) : '';
    status.textContent = !word ? '' : c === 100 ? `That adds up to exactly $1.00! If it’s a real word, find it in the app to keep it.`
      : c < 100 ? `${money(100 - c)} to go` : `${money(c - 100)} over`;
    status.classList.toggle('win', c === 100);
  }
  input.addEventListener('input', update);
  update();
  showShared();
})();
