// Triple Digits on the web: the same files the app reads. Links: ?game=<ESPN game id>
'use strict';
(() => {
  const H = Hoops, esc = H.esc;
  const BASE = 'https://busgood.com/app/triple-digits/';
  const SEASON_SHOWN = 10;
  let file, season, teams = {}, failed = false, seeAll = false;
  let gameID = new URLSearchParams(location.search).get('game');

  const link = id => id ? `${BASE}?game=${encodeURIComponent(id)}` : BASE;
  function go(id, push = true) {
    gameID = id;
    if (push) history.pushState(null, '', id ? `?game=${encodeURIComponent(id)}` : location.pathname);
    H.smartBanner('6842217909');
    render();
    if (id) document.getElementById('detail').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  // MARK: Words (mirrors Hundo/Shared/HundoConfig.swift)
  const team = id => teams[id] ? { id, ...teams[id] } : { id, name: 'D1 team', displayName: 'D1 team', abbreviation: 'D1' };
  const projection = t => t.hit100 ? 'Hit 100' : t.projected == null ? 'Too early' : `Projects to ${Math.round(t.projected)}`;
  function played(h) {
    const total = Math.round(h.minutesPlayed * 60), base = `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')} played`;
    return h.length > 40 ? `${base} of ${h.length}` : base;
  }
  const status = g => g.status || 'Live';
  const matchup = g => `${H.ranked(g.away)} ${g.neutralSite ? 'vs' : 'at'} ${H.ranked(g.home)}`;
  function tip(g, now = new Date()) {
    const s = new Date(g.start);
    if (isNaN(s)) return g.status;
    return H.sameDay(s, now) ? H.time(s) : `${H.weekday(s)} ${H.time(s)}`;
  }
  const venueWord = h => h.venue === 'away' ? 'at' : 'vs';
  const hDay = h => H.day(new Date(h.start));
  const rows = h => [[h.away, h.game.away, h.game.home], [h.home, h.game.home, h.game.away]].map(([t, side, opp]) => ({ t, side, opp }));
  const outlook = r => r.t.projected ?? r.t.points;
  const onPace = f => f.live.flatMap(rows).filter(r => r.t.onPace && !r.t.hit100).sort((a, b) => outlook(b) - outlook(a));
  const espnFor = (id, g) => (g && g.espnURL && H.espnLink(g.espnURL)) || `https://www.espn.com/mens-college-basketball/game/_/gameId/${encodeURIComponent(id)}`;

  // MARK: Share text (mirrors Hundo/Hundo/Main/HundoShare.swift)
  // The game clock in words: "with 8:12 left in the 2nd", "at the half", "with 2:10 left in OT".
  function clock(g) {
    if (g.state !== 'live' || !(g.period > 0)) return null;
    const p = g.period, name = p === 1 ? 'the 1st' : p === 2 ? 'the 2nd' : p === 3 ? 'OT' : `${p - 2}OT`;
    const secs = Math.floor(g.clock || 0);
    if ((g.status || '').toLowerCase() === 'halftime') return 'at the half';
    if (secs <= 0) return p === 1 ? 'at the half' : p === 2 ? 'at the end of regulation' : `at the end of ${name}`;
    return `with ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} left in ${name}`;
  }
  const overtime = g => /OT/.test(g.status || '') || (g.period || 0) > 2;
  function liveShare(h) {
    const all = rows(h), g = h.game, when = clock(g);
    const hit = all.filter(r => (r.side.score ?? 0) >= 100).sort((a, b) => b.side.score - a.side.score)[0];
    if (hit) return `${H.ranked(hit.side)} hit 100 against ${H.ranked(hit.opp)}. ${hit.side.score}${hit.opp.score != null ? `-${hit.opp.score}` : ''}${when ? ` ${when}` : ' and counting'}.`;
    const pace = all.filter(r => r.t.onPace).sort((a, b) => (b.t.projected ?? 0) - (a.t.projected ?? 0))[0];
    if (pace && pace.t.projected != null) {
      const onPace = `on pace for ${Math.round(pace.t.projected)}`, mine = pace.side.score, theirs = pace.opp.score;
      if (mine == null || theirs == null) return `${H.ranked(pace.side)} is ${onPace} against ${H.ranked(pace.opp)}.`;
      const lead = mine > theirs ? `leads ${H.ranked(pace.opp)} ${mine}-${theirs}`
        : mine < theirs ? `trails ${H.ranked(pace.opp)} ${mine}-${theirs}` : `is tied with ${H.ranked(pace.opp)} at ${mine}`;
      return `${H.ranked(pace.side)} ${lead}${when ? ` ${when}` : ''}, ${onPace}.`;
    }
    if (g.away.score != null && g.home.score != null) {
      // The leader first; the away side when it's tied.
      const [a, b] = g.home.score > g.away.score ? [g.home, g.away] : [g.away, g.home];
      return `${H.ranked(a)} ${a.score}, ${H.ranked(b)} ${b.score}${when ? ` ${when}` : ''}. Nobody's on pace for 100 yet.`;
    }
    return `${matchup(g)} is live. Nobody's on pace for 100 yet.`;
  }
  // A final: the 100 team's full score, or both scores.
  function finalShare(g) {
    const ot = overtime(g) ? ' (OT)' : '';
    const top = [g.away, g.home].filter(s => (s.score ?? 0) >= 100).sort((a, b) => b.score - a.score)[0];
    if (top) {
      const o = top === g.home ? g.away : g.home;
      return `${H.ranked(top)} scored ${top.score} against ${H.ranked(o)}${o.score != null ? `, ${top.score}-${o.score}${ot}` : ''}.`;
    }
    return `Final${ot}: ${H.ranked(g.away)} ${g.away.score}, ${H.ranked(g.home)} ${g.home.score}.`;
  }
  function hitShare(x) {
    const h = file?.live.find(h => h.game.id === x.game.id);
    if (x.game.state === 'live' && h) return liveShare(h);
    return finalShare(x.game);
  }
  const upcomingShare = g => `${matchup(g)} tips at ${tip(g)}. Will anybody hit 100?`;
  const seasonShare = h => `${team(h.teamId).name} scored ${h.points} against ${team(h.opponentId).name}, ${h.points}-${h.opponentPoints}${h.overtime ? ' (OT)' : ''}, on ${hDay(h)}.`;

  // MARK: Rows
  const shareCell = (text, id, label) => H.shareButton(text, link(id), label);
  function paceLine(r, showLogos) {
    const hot = r.t.onPace || r.t.hit100;
    return `<div class="pline">${H.logo(r.side.team, showLogos, 'logo')}
      <span class="txt"><span class="name">${r.side.rank ? `<span class="rank">${r.side.rank}</span>` : ''}${esc(r.side.team.name)}${r.t.hasBall ? ' <span class="hot" title="Has the ball">🏀</span>' : ''}</span>
      <div class="line2 ${hot ? 'hot' : ''}" style="${hot ? 'font-weight:600' : ''}">${esc(projection(r.t))}</div></span>
      ${r.t.onPace && !r.t.hit100 ? '<span class="hot" title="On pace">🔥</span>' : ''}
      <span class="end score ${r.t.hit100 ? 'hot' : ''}">${r.t.points}</span></div>`;
  }
  function liveCard(h, showLogos) {
    const tv = H.tvLine(h.game);
    return `<li><a class="row" style="display:block" href="${esc(link(h.game.id))}" data-game="${esc(h.game.id)}">
      ${rows(h).map(r => paceLine(r, showLogos)).join('')}
      <div class="line2" style="margin-top:4px"><strong style="color:var(--text)">${esc(status(h.game))}</strong> ${esc(played(h))}${h.length > 40 ? ' · Overtime counts' : ''}</div>
      ${tv ? `<div class="tv">${esc(tv)}</div>` : ''}</a>${shareCell(liveShare(h), h.game.id, 'Share this game')}</li>`;
  }
  function hitRow(x, showLogos) {
    const o = H.other(x.game, x.team.id);
    const sub = o ? `${H.venueWord(x.game, x.team.id)} ${H.ranked(o)}, ${x.game.state === 'final' ? 'Final' : status(x.game)}` : '';
    return `<li><a class="row" href="${esc(link(x.game.id))}" data-game="${esc(x.game.id)}">${H.logo(x.team, showLogos)}
      <span class="txt"><span class="name">${esc(x.team.name)}</span><div class="line2">${esc(sub)}</div></span>
      <span class="end score hot">${x.points}</span></a>${shareCell(hitShare(x), x.game.id, `Share ${x.team.name}`)}</li>`;
  }
  // A game still to tip, like the app's 1.4 rows: each team on its own line ("20 BYU (4-2) @"),
  // then where to watch and the tip time. Nothing cut off.
  function upcomingLine(side, showLogos, joiner) {
    return `<div class="pline">${H.logo(side.team, showLogos, 'logo')}
      <span class="txt" style="white-space:normal"><span class="name">${side.rank ? `<span class="rank">${side.rank}</span>` : ''}${esc(side.team.name)}</span>${side.record ? ` <span class="muted">(${esc(H.record(side.record))})</span>` : ''}${joiner ? ` <span class="muted">${joiner}</span>` : ''}</span></div>`;
  }
  function upcomingRow(g, showLogos) {
    const tv = H.tvLine(g);
    return `<li><a class="row" style="display:block" href="${esc(link(g.id))}" data-game="${esc(g.id)}">
      ${upcomingLine(g.away, showLogos, g.neutralSite ? 'vs' : '@')}${upcomingLine(g.home, showLogos)}
      <div class="line2" style="margin-top:4px;white-space:normal">${tv ? `<span class="tv" style="white-space:normal">${esc(tv)}</span> · ` : ''}<strong style="color:var(--text)">${esc(tip(g))}</strong></div></a>${shareCell(upcomingShare(g), g.id, 'Share this game')}</li>`;
  }
  function seasonRow(h, showLogos) {
    const t = team(h.teamId);
    return `<li><a class="row" href="${esc(link(h.gameId))}" data-game="${esc(h.gameId)}">${H.logo(t, showLogos)}
      <span class="txt"><span class="name">${esc(t.name)}</span>
      <div class="line2">${esc(`${venueWord(h)} ${team(h.opponentId).name}, ${h.points}-${h.opponentPoints}${h.overtime ? ' (OT)' : ''} · ${hDay(h)}`)}</div></span>
      <span class="end score hot">${h.points}</span></a>${shareCell(seasonShare(h), h.gameId, `Share ${t.name}`)}</li>`;
  }
  const group = (title, items, foot) => items.length ? `<section class="group"><h2>${esc(title)}</h2><ul class="list">${items.join('')}</ul>${foot ? `<p class="foot">${foot}</p>` : ''}</section>` : '';

  // MARK: Detail (mirrors DetailGame.find: live, tonight's lists, the season, then tonight's finals)
  function find(id) {
    const h = file?.live.find(h => h.game.id === id);
    if (h) return { id, game: h.game, hundo: h, share: liveShare(h) };
    const hit = file?.hitToday.find(x => x.game.id === id);
    if (hit) return { id, game: hit.game, share: hitShare(hit) };
    const up = file?.upcoming.find(g => g.id === id);
    if (up) return { id, game: up, share: upcomingShare(up) };
    const e = season?.hundreds.find(h => h.gameId === id);
    if (e) {
      const mine = { team: team(e.teamId), score: e.points }, theirs = { team: team(e.opponentId), score: e.opponentPoints };
      const g = { id, start: e.start, state: 'final', status: (e.overtime ? 'Final (OT)' : 'Final') + ` · ${hDay(e)}`,
        home: e.venue === 'away' ? theirs : mine, away: e.venue === 'away' ? mine : theirs, neutralSite: e.venue === 'neutral' };
      return { id, game: g, share: seasonShare(e) };
    }
    const f = file?.finals?.find(f => f.id === id);
    // Finals written since Dec 5 name their teams; build the game from them.
    if (f && f.homeId && f.awayId) {
      const g = { id, start: f.start, state: 'final', status: f.overtime ? 'Final (OT)' : 'Final', neutralSite: !!f.neutralSite,
        home: { team: team(f.homeId), score: f.home }, away: { team: team(f.awayId), score: f.away } };
      return { id, game: g, share: finalShare(g) };
    }
    if (f) return { id, finalOnly: f, share: `Final: ${Math.max(f.home, f.away)}-${Math.min(f.home, f.away)}${f.overtime ? ' (OT)' : ''}.` };
    return null;
  }
  function detailSide(side, d, showLogos) {
    const pace = d.hundo && (d.hundo.home.teamId === side.team.id ? d.hundo.home : d.hundo.away);
    let line = '';
    if (pace) {
      if (pace.hit100) line = 'Hit 100';
      else {
        const left = Math.round((d.hundo.length - d.hundo.minutesPlayed) * 60);
        line = left > 0 ? `${projection(pace)} · needs ${100 - pace.points} in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : projection(pace);
      }
    }
    const score = d.game.state === 'scheduled' ? null : side.score;
    const hot = pace?.onPace || (score ?? 0) >= 100;
    return `<div class="pline big-side">${H.logo(side.team, showLogos)}
      <span class="txt"><span class="name" style="font-size:19px">${side.rank ? `<span class="rank">${side.rank}</span>` : ''}${esc(side.team.name)}${side.record ? ` <span class="rank" title="Record">${esc(H.record(side.record))}</span>` : ''}</span>
      ${line ? `<div class="line2 ${hot ? 'hot' : ''}">${esc(line)}</div>` : ''}</span>
      ${pace?.onPace && !pace.hit100 ? '<span class="hot">🔥</span>' : ''}
      ${score != null ? `<span class="end score ${(score ?? 0) >= 100 ? 'hot' : ''}" style="font-size:32px">${score}</span>` : ''}</div>`;
  }
  function hundredsFor(t, id) {
    if (!season) return '';
    const list = season.hundreds.filter(h => h.teamId === t.id);
    const title = list.length ? `${t.name}: 100 This Season · ${list.length} ${list.length === 1 ? 'Time' : 'Times'}` : `${t.name}: 100 This Season`;
    const body = list.length ? '<dl>' + list.map(h => `<dt>${h.gameId === id ? '' : `<a href="${esc(link(h.gameId))}" data-game="${esc(h.gameId)}">`}<strong class="hot">${h.points}</strong> ${esc(venueWord(h))} ${esc(team(h.opponentId).name)}${h.overtime ? ' OT' : ''}${h.gameId === id ? '' : '</a>'}</dt><dd class="muted">${h.gameId === id ? 'This game' : esc(hDay(h))}</dd>`).join('') + '</dl>'
      : '<p class="muted">No 100-point games yet this season.</p>';
    return `<h3>${esc(title)}</h3>${body}`;
  }
  function detail(d) {
    const showLogos = file?.showLogos ?? true;
    const back = `<a class="back" href="./" data-back>‹ All games</a>`;
    if (d.finalOnly) {
      return `<div class="detail"><h2>Final</h2><p>This game is over: ${d.share.replace(/^Final: /, '').replace(/\.$/, '')}. Nobody reached 100.</p>
        <div class="bar">${back}<a class="pill" href="${esc(espnFor(d.id))}">Open in ESPN</a>${H.sharePill(d.share, link(d.id))}</div></div>`;
    }
    const g = d.game;
    let facts = '';
    if (g.state === 'scheduled') facts = `Tips ${tip(g)}`;
    else if (g.state === 'live') facts = d.hundo ? `${status(g)} · ${played(d.hundo)}${d.hundo.length > 40 ? ' · Overtime counts' : ''}` : status(g);
    else facts = g.state === 'final' && g.status && !/^Final/.test(g.status) ? 'Final' : g.status || 'Final';
    const tv = g.state !== 'final' && H.tvLine(g);
    return `<div class="detail"><h2>${esc(g.away.team.name)} ${g.neutralSite ? 'vs' : 'at'} ${esc(g.home.team.name)}</h2>
      ${detailSide(g.away, d, showLogos)}${detailSide(g.home, d, showLogos)}
      <p class="muted" style="margin:6px 0 0">${esc(facts)}${tv ? `<br>📺 ${esc(tv)}` : ''}</p>
      ${hundredsFor(g.away.team, d.id)}${hundredsFor(g.home.team, d.id)}
      <div class="bar">${back}<a class="pill" href="${esc(espnFor(d.id, g))}">Open in ESPN</a>${H.sharePill(d.share, link(d.id))}</div></div>`;
  }

  // MARK: Page
  function render() {
    const page = document.getElementById('page'), det = document.getElementById('detail');
    det.innerHTML = '';
    if (!file) {
      if (failed) page.innerHTML = `<div class="empty" style="margin-top:20px"><strong>Can't reach the scores</strong><p class="muted">Reload the page to try again.</p></div>`;
      return;
    }
    if (gameID) {
      const d = find(gameID);
      det.innerHTML = d ? detail(d) : `<div class="detail"><p><strong>Game not found.</strong> It may have moved off tonight's list. Here's what's on now.</p></div>`;
    }
    const count = onPace(file).length, n = file.live.length;
    let html = `<div class="big"><div class="num">${count}</div><div class="cap">${count === 1 ? 'team on pace for 100' : 'teams on pace for 100'}</div>
      ${n ? `<div class="sub">${n} D1 men's ${n === 1 ? 'game' : 'games'} live</div>` : ''}
      <div class="fresh">${esc(H.freshness(file.updated))}</div>
      ${H.isStale(file.updated) ? '<div class="stale">These numbers may be out of date.</div>' : ''}
      <div style="margin-top:8px">${H.sharePill(count ? `${count} ${count === 1 ? 'team is' : 'teams are'} on pace for 100 right now.` : 'Who will hit 100 tonight?', link())}</div></div>`;

    if (!n) {
      const next = [...file.upcoming].sort((a, b) => (a.start < b.start ? -1 : 1))[0];
      html += `<div class="empty"><strong>No games live right now</strong><p class="muted">If a team keeps scoring at its current pace, will it hit 100?</p>
        ${next ? `<p><strong>${esc(`Next tip ${tip(next)}: ${matchup(next)}`)}</strong></p>` : ''}</div>`;
    }
    html += group('Live', file.live.map(h => liveCard(h, file.showLogos)));
    html += group('Hit 100 Tonight', file.hitToday.map(x => hitRow(x, file.showLogos)));
    html += group(`Up Next · ${file.upcoming.length}`, file.upcoming.map(g => upcomingRow(g, file.showLogos)));
    if (season?.hundreds.length) {
      const all = season.hundreds, shown = seeAll ? all : all.slice(0, SEASON_SHOWN);
      const more = !seeAll && all.length > SEASON_SHOWN ? `<button class="pill" type="button" data-see-all>See all ${all.length}</button>` : '';
      html += group(`100-Point Games This Season · ${all.length}`, shown.map(h => seasonRow(h, file.showLogos)), `D1 vs D1 games only.${more ? '<br><br>' + more : ''}`);
    }
    page.innerHTML = html;
  }

  async function refresh() {
    const [f, s] = await Promise.allSettled([H.load('hundo/live.json'), H.load('hundo/season.json')]);
    if (f.status === 'fulfilled') file = f.value; else failed = true;
    if (s.status === 'fulfilled') season = s.value;
    render();
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-see-all]')) { seeAll = true; render(); return; }
    if (e.target.closest('[data-back]')) { e.preventDefault(); go(null); return; }
    const a = e.target.closest('a[data-game]');
    if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(a.dataset.game); }
  });
  addEventListener('popstate', () => { gameID = new URLSearchParams(location.search).get('game'); render(); });
  H.wireShare('Hang 100');
  H.smartBanner('6842217909');
  fetch('teams.json').then(r => r.json()).then(t => { teams = t; render(); }).catch(() => {});
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 30000);
})();
