// No L on the web: the same files the app reads. Links: ?league=ncaa-m-d1&team=<id>
'use strict';
(() => {
  const H = Hoops, esc = H.esc;
  const BASE = 'https://busgood.com/app/no-l/';
  const LEAGUES = { 'ncaa-m-d1': { short: 'Men', name: "D1 men's" }, 'ncaa-w-d1': { short: 'Women', name: "D1 women's" } };
  const files = {}, firstLs = {};
  let state = readURL();

  function readURL() {
    const q = new URLSearchParams(location.search);
    const league = LEAGUES[q.get('league')] ? q.get('league') : 'ncaa-m-d1';
    return { league, team: q.get('team') || null };
  }
  function link(league, team) {
    const q = new URLSearchParams({ league });
    if (team) q.set('team', team);
    return BASE + '?' + q;
  }
  function go(league, team, push = true) {
    state = { league, team };
    if (push) history.pushState(null, '', '?' + new URLSearchParams(team ? { league, team } : { league }));
    H.smartBanner('6842217269');
    render();
    if (team) document.getElementById('detail').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  // MARK: Words (mirrors NoL/Shared/GameText.swift)
  const opponent = (g, id) => { const o = H.other(g, id); return o ? `${H.venueWord(g, id)} ${H.ranked(o)}` : ''; };
  function tipTime(g, now = new Date()) {
    const s = new Date(g.start);
    if (isNaN(s)) return g.status;
    if (H.sameDay(s, now)) return H.time(s);
    const days = Math.round((new Date(s.toDateString()) - new Date(now.toDateString())) / 86400000);
    return days < 7 ? `${H.weekday(s)} ${H.time(s)}` : H.day(s);
  }
  function status(g, id) {
    const mine = H.side(g, id)?.score, theirs = H.other(g, id)?.score;
    switch (g.state) {
      case 'scheduled': return tipTime(g);
      case 'live': return mine == null || theirs == null ? g.status : `${mine > theirs ? 'Up' : mine < theirs ? 'Down' : 'Tied'} ${mine}-${theirs}, ${g.status}`;
      case 'final': return mine == null || theirs == null ? 'Final' : `${mine > theirs ? 'Won' : 'Lost'} ${mine}-${theirs}`;
      default: return 'Postponed';
    }
  }
  function nextText(g, id) {
    const s = new Date(g.start), tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    return `Next: ${H.sameDay(s, tomorrow) ? 'Tomorrow' : H.weekday(s)} ${opponent(g, id)}`;
  }
  const scoreText = r => `${r.score}-${r.opponentScore}${r.overtime ? ' OT' : ''}`;
  const resultOpponent = r => `${r.venue === 'away' ? 'at' : 'vs'} ${r.opponentRank ? `No. ${r.opponentRank} ${r.opponent.name}` : r.opponent.name}`;
  const ended = f => f.startWins === 0 ? 'Lost their opener' : `Ended a ${f.startWins}-0 start`;
  const upset = f => !f.loss.rank ? 'Upset' : `Upset: No. ${f.loss.rank} lost to ${f.loss.opponentRank ? 'No. ' + f.loss.opponentRank : 'an unranked team'}`;
  const lossLine = f => `L to ${f.loss.opponent.name}, ${scoreText(f.loss)}`;
  const tonight = file => file.unbeaten.filter(t => t.today && (t.today.state === 'live' || t.today.state === 'scheduled'))
    .sort((a, b) => (a.today.start < b.today.start ? -1 : 1));
  function shownFirstLs(file, list) { return file.count <= 25 ? (list || []).slice(0, 25 - file.count) : []; }

  // MARK: Share text
  function teamShare(t, fell) {
    const name = t.team.name;
    if (fell && t.today) return `${name} took their first L today, ${status(t.today, t.team.id).replace(/^Lost /, '')} ${opponent(t.today, t.team.id)}.`;
    if (t.today && t.today.state !== 'final') return `${name} is ${H.record(t.record)} and still hasn't lost. Today: ${opponent(t.today, t.team.id)}.`;
    return `${name} is ${H.record(t.record)} and still hasn't lost.`;
  }
  const firstLShare = f => `${f.team.name} took their first L on ${H.day(new Date(f.loss.start))}, ${scoreText(f.loss)} ${resultOpponent(f.loss)}. ${ended(f)}.`;

  // MARK: Rows
  function rowGame(t, showGame) {
    if (showGame && t.today) return t.today;
    if (t.today && t.today.state !== 'final') return t.today;
    return t.next;
  }
  function teamRow(t, file, showGame, fell) {
    const id = t.team.id;
    let sub;
    if (showGame && t.today) sub = `${opponent(t.today, id)}, ${status(t.today, id)}`;
    else if (t.today && t.today.state !== 'final') sub = `${t.conference.name}. Today ${opponent(t.today, id)}`;
    else if (t.next) sub = `${t.conference.name}. ${nextText(t.next, id)}`;
    else sub = t.conference.name;
    const g = rowGame(t, showGame), tv = g && H.watchText(g);
    const url = link(state.league, id);
    return `<li><a class="row" href="${esc(url)}" data-team="${esc(id)}">${H.logo(t.team, file.showLogos)}
      <span class="txt"><span class="name">${t.rank ? `<span class="rank">${t.rank}</span>` : ''}${esc(t.team.name)}</span>
      <div class="line2">${esc(sub)}</div>${tv ? `<div class="tv">${esc(tv)}</div>` : ''}</span>
      <span class="end">${H.record(t.record)}</span></a>${H.shareButton(teamShare(t, fell), url, `Share ${t.team.name}`)}</li>`;
  }
  function firstLRow(f, file) {
    const url = link(state.league, f.team.id);
    return `<li><a class="row" href="${esc(url)}" data-team="${esc(f.team.id)}">${H.logo(f.team, file.showLogos)}
      <span class="txt"><span class="name">${esc(f.team.name)}</span><div class="line2">${esc(lossLine(f))}</div></span>
      <span class="end muted">${esc(H.day(new Date(f.loss.start)))}</span></a>${H.shareButton(firstLShare(f), url, `Share ${f.team.name}`)}</li>`;
  }
  const group = (title, rows, foot) => rows.length ? `<section class="group"><h2>${esc(title)}</h2><ul class="list">${rows.join('')}</ul>${foot ? `<p class="foot">${esc(foot)}</p>` : ''}</section>` : '';

  // MARK: Detail
  function gameRows(g) {
    let s = '';
    const w = H.watchText(g), l = H.localTVText(g), e = g.espnURL && H.espnLink(g.espnURL);
    if (w) s += `<dt>Watch</dt><dd>${esc(w)}</dd>`;
    if (l) s += `<dt>Local TV</dt><dd>${esc(l)}</dd>`;
    return { rows: s, espn: e };
  }
  function bar(text, url, espn) {
    return `<div class="bar"><a class="back" href="?league=${esc(state.league)}" data-back>‹ All teams</a>
      ${espn ? `<a class="pill" href="${esc(espn)}">Open in ESPN</a>` : ''}
      ${H.sharePill(text, url)}</div>`;
  }
  function teamDetail(t, file, fell) {
    const id = t.team.id;
    let html = `<div class="detail"><div class="head">${H.logo(t.team, file.showLogos)}<div>
      <h2>${esc(t.rank ? `No. ${t.rank} ${t.team.displayName}` : t.team.displayName)}</h2><div class="muted">${esc(t.conference.name)}</div></div></div>
      <dl><dt>Record</dt><dd>${H.record(t.record)}</dd><dt>Conference</dt><dd>${H.record(t.conferenceRecord)}</dd></dl>`;
    let espn = null;
    if (t.today) {
      const r = gameRows(t.today); espn = r.espn;
      html += `<h3>Today</h3><dl><dt>${esc(opponent(t.today, id))}</dt><dd>${esc(status(t.today, id))}</dd>${r.rows}</dl>`;
    }
    if (t.next) {
      const r = gameRows(t.next); espn = espn || r.espn;
      html += `<h3>Next Game</h3><dl><dt>${esc(opponent(t.next, id))}</dt><dd>${esc(tipTime(t.next))}</dd>${r.rows}</dl>`;
    }
    return html + bar(teamShare(t, fell), link(state.league, id), espn) + '</div>';
  }
  function firstLDetail(f, file) {
    let html = `<div class="detail"><div class="head">${H.logo(f.team, file.showLogos)}<div>
      <h2>${esc(f.rank ? `No. ${f.rank} ${f.team.displayName}` : f.team.displayName)}</h2><div class="muted">${esc(f.conference.name)}</div></div></div>
      <dl><dt>Record</dt><dd>${H.record(f.record)}</dd><dt>Since First L</dt><dd>${H.record(f.sinceRecord)}</dd></dl>
      <h3>First L</h3><p><strong>${esc(ended(f))}</strong></p>
      <dl><dt>${esc(resultOpponent(f.loss))}</dt><dd>Lost ${esc(scoreText(f.loss))}</dd>
      <dt>Date</dt><dd>${esc(new Date(f.loss.start).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }))}</dd>
      ${f.loss.rank ? `<dt>Ranked then</dt><dd>No. ${f.loss.rank}</dd>` : ''}</dl>
      ${f.upset ? `<p class="hot"><strong>⚡ ${esc(upset(f))}</strong></p>` : ''}`;
    if (f.since?.length) {
      html += '<h3>Since</h3><dl>' + f.since.map(r => `<dt>${esc(resultOpponent(r))} <span class="muted">${esc(H.day(new Date(r.start)))}</span></dt><dd>${r.score > r.opponentScore ? 'Won' : 'Lost'} ${esc(scoreText(r))}</dd>`).join('') + '</dl>';
    }
    if (f.next) {
      const r = gameRows(f.next);
      html += `<h3>Next Game</h3><dl><dt>${esc(opponent(f.next, f.team.id))}</dt><dd>${esc(tipTime(f.next))}</dd>${r.rows}</dl>`;
    }
    const espn = f.loss.espnURL && H.espnLink(f.loss.espnURL);
    return html + bar(firstLShare(f), link(state.league, f.team.id), espn) + '</div>';
  }

  // MARK: Page
  function render() {
    document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.league === state.league)));
    const file = files[state.league], page = document.getElementById('page'), detail = document.getElementById('detail');
    if (file === undefined) { detail.innerHTML = ''; return; }
    if (file === null) {
      detail.innerHTML = '';
      page.innerHTML = `<div class="empty" style="margin-top:20px"><strong>Can't reach the scores</strong><p class="muted">Reload the page to try again.</p></div>`;
      return;
    }
    const lg = LEAGUES[state.league], fl = firstLs[state.league];

    // The shared team, from wherever it is today.
    detail.innerHTML = '';
    if (state.team) {
      const fell = file.fellToday.find(t => t.team.id === state.team);
      const t = fell || file.unbeaten.find(t => t.team.id === state.team);
      const f = !t && (fl || []).find(f => f.team.id === state.team);
      if (t) detail.innerHTML = teamDetail(t, file, !!fell);
      else if (f) detail.innerHTML = firstLDetail(f, file);
      else if (fl !== undefined) detail.innerHTML = `<div class="detail"><p>That team isn't on today's list. Here's everyone who's still perfect.</p></div>`;
    }

    const noun = file.count === 1 ? 'team' : 'teams';
    let html = `<div class="big"><div class="num">${file.count}</div><div class="cap">unbeaten ${esc(lg.name)} ${noun}\nof ${file.teamCount}</div>
      <div class="fresh">${esc(H.freshness(file.updated))}</div>
      ${H.isStale(file.updated) ? '<div class="stale">These numbers may be out of date.</div>' : ''}
      <div style="margin-top:8px">${H.sharePill(`${file.count} ${lg.name} ${noun} still haven't lost.`, link(state.league))}</div></div>`;

    if (file.count === 1 && file.lastUnbeaten) {
      html += `<div class="empty"><strong class="hot">The last unbeaten</strong><p>Only ${esc(file.lastUnbeaten.name)} hasn't lost.</p></div>`;
    } else if (file.count === 0 && file.allFellOn) {
      const d = new Date(file.allFellOn + 'T12:00:00').toLocaleDateString([], { month: 'long', day: 'numeric' });
      html += `<div class="empty"><strong class="hot">Everybody has an L</strong><p>${file.lastUnbeaten ? `${esc(file.lastUnbeaten.name)} was the last to fall, on ${d}.` : `The last unbeaten fell on ${d}.`}</p></div>`;
    } else if (file.count === 0) {
      html += `<div class="empty">The season hasn't tipped off yet. Every team is perfect until it plays.</div>`;
    }

    html += group('On the Line Tonight', tonight(file).map(t => teamRow(t, file, true, false)),
      "Unbeaten teams playing today. One loss and they're off the list. TV and streaming from ESPN's listings; local channels are on the team's page.");
    html += group('Took Their First L Today', file.fellToday.map(t => teamRow(t, file, true, true)));
    html += group('Still Perfect', file.unbeaten.map(t => teamRow(t, file, false, false)));
    html += group('Recent First Ls', shownFirstLs(file, fl).map(f => firstLRow(f, file)));
    page.innerHTML = html;
  }

  async function refresh() {
    await Promise.all(Object.keys(LEAGUES).map(async id => {
      try { files[id] = await H.load(`nol/${id}.json`); } catch { if (!files[id]) files[id] = null; }
      try { firstLs[id] = (await H.load(`nol/${id}-firstls.json`)).firstLs; } catch { if (!firstLs[id]) firstLs[id] = []; }
    }));
    render();
  }

  document.addEventListener('click', e => {
    const seg = e.target.closest('.seg button');
    if (seg) { go(seg.dataset.league, null); return; }
    if (e.target.closest('[data-back]')) { e.preventDefault(); go(state.league, null); return; }
    const row = e.target.closest('a[data-team]');
    if (row && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(state.league, row.dataset.team); }
  });
  addEventListener('popstate', () => { state = readURL(); render(); });
  H.wireShare('No L');
  H.smartBanner('6842217269');
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 60000);
})();
