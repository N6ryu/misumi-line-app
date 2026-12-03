/*
 * 三角線リアルタイムナビ：両端駅の次発案内 v1
 * 既存の app.js / firebase-live.js / Firestore は変更しません。
 * GitHub に収録された timetable-data.js の「所定時刻」を使用します。
 * 臨時・運転日限定の A列車は運転日が判定できないため案内から除外します。
 */
(() => {
  'use strict';
  const STYLE_ID = 'misumi-next-departure-style';
  const LAYER_ID = 'nextDepartureBubbles';
  const BUBBLE_W = 158;
  const BUBBLE_H = 84;
  // 三角線列車が画面にいないとき、両端駅に次の発車案内を出します。
  // 常時表示にしたい場合は false に変更してください。
  const SHOW_ONLY_WHEN_NO_TRAINS = true;

  const TERMINALS = [
    { station: '熊本', side: 'down', destination: '三角', title: '熊本駅 → 三角方面' },
    { station: '三角', side: 'up', destination: '熊本', title: '三角駅 → 熊本方面' }
  ];

  function jstParts(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false, hourCycle: 'h23'
    }).formatToParts(now);
    const get = name => Number(parts.find(p => p.type === name)?.value);
    return { hour: get('hour') % 24, minute: get('minute'), second: get('second') };
  }

  function departureList(terminal) {
    if (typeof timetableData === 'undefined') return [];
    const entries = timetableData?.[terminal.station]?.[terminal.side];
    if (!Array.isArray(entries)) return [];
    return entries
      .filter(e => typeof e?.label === 'string' &&
                   e.label.includes(terminal.destination) &&
                   !e.label.includes('A列車') &&
                   typeof e.time === 'string' &&
                   /^([01]\d|2[0-3]):[0-5]\d$/.test(e.time))
      .map(e => ({
        time: e.time,
        minuteOfDay: Number(e.time.slice(0, 2)) * 60 + Number(e.time.slice(3, 5))
      }))
      .sort((a, b) => a.minuteOfDay - b.minuteOfDay);
  }

  function nextDeparture(terminal, now = new Date()) {
    const departures = departureList(terminal);
    if (!departures.length) return { departure: '—', remaining: '時刻表を確認', tomorrow: false };
    const jst = jstParts(now);
    const current = jst.hour * 60 + jst.minute + jst.second / 60;
    const today = departures.find(d => d.minuteOfDay > current);
    if (!today) {
      // 収録時刻表に曜日・運転日情報がないため翌日の時刻は参考値です。
      return { departure: `明日${departures[0].time}`, remaining: '本日終了', tomorrow: true };
    }
    const remaining = Math.ceil(today.minuteOfDay - current);
    return {
      departure: today.time,
      remaining: remaining <= 1 ? 'まもなく発車' : `あと${remaining}分`,
      tomorrow: false
    };
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .next-departure-layer { position:absolute; inset:0; z-index:3; pointer-events:none; overflow:hidden; }
      .next-departure-bubble {
        position:absolute; box-sizing:border-box; width:${BUBBLE_W}px; min-height:${BUBBLE_H}px;
        background:rgba(255,255,255,.96); border:2px solid #1782c6; border-radius:13px;
        box-shadow:0 4px 14px rgba(15,50,80,.24); padding:7px 9px;
        color:#17364c; font-family:inherit; line-height:1.25;
      }
      .next-departure-bubble::after {
        content:""; position:absolute; width:8px; height:8px; background:#fff;
        border-right:2px solid #1782c6; border-bottom:2px solid #1782c6;
        transform:rotate(45deg); bottom:-6px; left:15px;
      }
      .next-departure-title {font-weight:900; font-size:11px; margin-bottom:4px;}
      .next-departure-line {display:flex; justify-content:space-between; gap:3px; align-items:baseline;}
      .next-departure-time {font-size:14px; font-weight:900; white-space:nowrap;}
      .next-departure-remaining {font-size:11px; font-weight:900; color:#047eb9; white-space:nowrap;}
      .next-departure-note {margin-top:4px; font-size:9px; color:#617481;}
    `;
    document.head.appendChild(style);
  }

  function ensureLayer(map) {
    let layer = document.getElementById(LAYER_ID);
    if (!layer) {
      layer = document.createElement('div');
      layer.id = LAYER_ID;
      layer.className = 'next-departure-layer';
      layer.setAttribute('aria-label', '次の三角線列車の所定発車時刻');
      map.appendChild(layer);
    }
    return layer;
  }

  function updateBubbles() {
    const map = document.getElementById('simpleMap');
    if (!map || typeof mapScreenPoint !== 'function' || typeof stations === 'undefined') return;
    const layer = ensureLayer(map);
    if (map.clientWidth < 100 || map.clientHeight < 100) { layer.replaceChildren(); return; }
    if (SHOW_ONLY_WHEN_NO_TRAINS && Array.isArray(loadedTrains) && loadedTrains.length) {
      layer.replaceChildren();
      return;
    }
    ensureStyle();
    layer.replaceChildren();
    for (const terminal of TERMINALS) {
      const st = stations.find(s => s.name === terminal.station);
      if (!st || !Number.isFinite(st.lat) || !Number.isFinite(st.lng)) continue;
      const p = mapScreenPoint(st.lat, st.lng);
      if (p.x < -15 || p.x > map.clientWidth + 15 || p.y < -15 || p.y > map.clientHeight + 15) continue;

      const info = nextDeparture(terminal);
      const bubble = document.createElement('div');
      bubble.className = 'next-departure-bubble';
      const xPrefer = terminal.station === '熊本' ? p.x - BUBBLE_W - 16 : p.x + 16;
      const x = Math.max(7, Math.min(map.clientWidth - BUBBLE_W - 7, xPrefer));
      const yPrefer = terminal.station === '熊本' ? p.y + 17 : p.y - BUBBLE_H - 17;
      const y = Math.max(7, Math.min(map.clientHeight - BUBBLE_H - 7, yPrefer));
      bubble.style.left = `${Math.round(x)}px`;
      bubble.style.top = `${Math.round(y)}px`;

      const title = document.createElement('div');
      title.className = 'next-departure-title';
      title.textContent = terminal.title;
      const line = document.createElement('div');
      line.className = 'next-departure-line';
      const time = document.createElement('span');
      time.className = 'next-departure-time';
      time.textContent = info.tomorrow ? info.departure : `次発 ${info.departure}`;
      const remaining = document.createElement('span');
      remaining.className = 'next-departure-remaining';
      remaining.textContent = info.remaining;
      line.append(time, remaining);
      const note = document.createElement('div');
      note.className = 'next-departure-note';
      note.textContent = '所定時刻（参考・運転日未確認）';
      bubble.append(title, line, note);
      layer.appendChild(bubble);
    }
  }

  const originalRenderRouteAndMarkers = window.renderRouteAndMarkers;
  if (typeof originalRenderRouteAndMarkers === 'function') {
    window.renderRouteAndMarkers = function (...args) {
      const result = originalRenderRouteAndMarkers.apply(this, args);
      updateBubbles();
      return result;
    };
  }
  // 発車までの残り時間を、地図操作なしでも更新する。
  window.setInterval(updateBubbles, 15000);
  window.addEventListener('pageshow', updateBubbles);
  updateBubbles();
})();
