/* 三角線 次発案内 v2: 地図と路線図リストに所定発車時刻を表示。
 * 既存 timetable-data.js 参照。実際の運転日・運行情報は反映されません。
 * Firebase / Node.js / app.js への変更なし。列車0本のときのみ表示。
 */
(() => {
  'use strict';
  const TERMINALS = [
    { station:'熊本', side:'down', dest:'三角', title:'熊本駅 → 三角方面' },
    { station:'三角', side:'up', dest:'熊本', title:'三角駅 → 熊本方面' }
  ];
  const STYLE_ID='misumi-next-departures-v2-style';
  const LAYER_ID='nextDepartureBubbles';
  const BUBBLE_W=158, BUBBLE_H=86;
  const noTrains=()=>typeof loadedTrains!=='undefined'&&Array.isArray(loadedTrains)&&loadedTrains.length===0;

  function nowJstMinutes(){
    const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(new Date());
    const get=key=>Number(parts.find(p=>p.type===key)?.value||0);
    return (get('hour')%24)*60+get('minute')+get('second')/60;
  }
  function departure(t){
    const rows=typeof timetableData!=='undefined'?timetableData[t.station]?.[t.side]:null;
    if(!Array.isArray(rows))return {time:'—',remaining:'時刻表未取得'};
    const sorted=rows.filter(r=>typeof r?.label==='string'&&r.label.includes(t.dest)&&!r.label.includes('A列車')&&/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time||''))
      .map(r=>({time:r.time,min:Number(r.time.slice(0,2))*60+Number(r.time.slice(3))})).sort((a,b)=>a.min-b.min);
    if(!sorted.length)return {time:'—',remaining:'発車時刻なし'};
    const next=sorted.find(r=>r.min>nowJstMinutes());
    if(!next)return {time:'明日 '+sorted[0].time,remaining:'本日終了'};
    const m=Math.ceil(next.min-nowJstMinutes());
    return {time:next.time+' 発',remaining:m<=1?'まもなく':'あと'+m+'分'};
  }
  function style(){
    if(document.getElementById(STYLE_ID))return;
    const s=document.createElement('style');s.id=STYLE_ID;s.textContent=`
      .misumi-next-list{display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;
        width:100%;max-width:124px;min-width:0;padding:5px 2px;background:rgba(255,255,255,.97);
        border:1.5px solid #1479bd;border-radius:10px;color:#17364c;line-height:1.4;text-align:center;
        box-shadow:0 2px 9px rgba(15,50,80,.16);font-family:inherit;}
      .misumi-next-list strong{font-size:9px}.misumi-next-list span{font-size:12px;font-weight:900;white-space:nowrap}
      .misumi-next-list b{font-size:10px;color:#047eb9;white-space:nowrap}
      .misumi-next-map-layer{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden}
      .misumi-next-map-bubble{position:absolute;width:${BUBBLE_W}px;min-height:${BUBBLE_H}px;box-sizing:border-box;
        background:rgba(255,255,255,.97);border:2px solid #1479bd;border-radius:13px;padding:8px 9px;
        box-shadow:0 4px 14px rgba(15,50,80,.24);color:#17364c;line-height:1.3;font-family:inherit}
      .misumi-next-map-bubble strong{display:block;font-size:11px;margin-bottom:3px}
      .misumi-next-map-bubble span{display:block;font-size:15px;font-weight:900}
      .misumi-next-map-bubble b{display:block;font-size:12px;color:#047eb9}
      .misumi-next-map-bubble small{display:block;font-size:9px;margin-top:3px;color:#617481}`;
    document.head.appendChild(s);
  }
  function renderList(){
    const route=document.getElementById('dualRoute');if(!route)return;
    for(const t of TERMINALS){
      const node=Array.from(route.querySelectorAll('.route-node')).find(n=>n.dataset.station===t.station);
      const side=node?.querySelector(t.side==='up'?'.side.left':'.side.right');
      if(!side)continue;
      let bubble=side.querySelector('.misumi-next-list');
      if(!noTrains()){bubble?.remove();continue;}
      if(!bubble){bubble=document.createElement('div');bubble.className='misumi-next-list';bubble.setAttribute('role','note');side.appendChild(bubble);}
      const d=departure(t);
      const heading=document.createElement('strong');heading.textContent='次の所定発';
      const time=document.createElement('span');time.textContent=d.time;
      const countdown=document.createElement('b');countdown.textContent=d.remaining;
      bubble.replaceChildren(heading,time,countdown);
      bubble.title='所定時刻（参考・運転日未確認・A列車を除く）';
    }
  }
  function renderMap(){
    const map=document.getElementById('simpleMap');
    if(!map||typeof mapScreenPoint!=='function'||typeof stations==='undefined')return;
    let layer=document.getElementById(LAYER_ID);
    if(!layer){layer=document.createElement('div');layer.id=LAYER_ID;layer.className='misumi-next-map-layer';map.appendChild(layer);}
    layer.replaceChildren();
    if(!noTrains()||map.clientWidth<190||map.clientHeight<180)return;
    for(const t of TERMINALS){
      const st=stations.find(s=>s.name===t.station);if(!st)continue;
      const p=mapScreenPoint(st.lat,st.lng);
      if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x< -15||p.x>map.clientWidth+15||p.y< -15||p.y>map.clientHeight+15)continue;
      const d=departure(t);const b=document.createElement('div');b.className='misumi-next-map-bubble';
      const x=t.station==='熊本'?p.x-BUBBLE_W-15:p.x+15;
      const y=t.station==='熊本'?p.y+16:p.y-BUBBLE_H-16;
      b.style.left=Math.max(6,Math.min(map.clientWidth-BUBBLE_W-6,x))+'px';
      b.style.top=Math.max(6,Math.min(map.clientHeight-BUBBLE_H-6,y))+'px';
      const heading=document.createElement('strong');heading.textContent=t.title;
      const time=document.createElement('span');time.textContent=d.time;
      const count=document.createElement('b');count.textContent=d.remaining;
      const note=document.createElement('small');note.textContent='所定時刻（参考・運転日未確認）';
      b.append(heading,time,count,note);layer.appendChild(b);
    }
  }
  function refresh(){style();renderList();renderMap();}
  const original=window.renderRouteAndMarkers;
  if(typeof original==='function'){
    window.renderRouteAndMarkers=function(...args){const result=original.apply(this,args);refresh();return result;};
  }
  const route=document.getElementById('dualRoute');
  if(route)new MutationObserver(refresh).observe(route,{childList:true});
  // Firestoreが路線図を書き直した際と、地図への切替時にも更新する。
  document.getElementById('toggleMapBtn')?.addEventListener('click',()=>requestAnimationFrame(refresh));
  document.getElementById('toggleListBtn')?.addEventListener('click',()=>requestAnimationFrame(refresh));
  window.addEventListener('pageshow',refresh);
  window.setInterval(refresh,15000);
  refresh();
})();
