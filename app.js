let selectedStation=null,loadedTrains=[],currentView=0;
let positionDisplayMode = "list"; // "list" または "map"
let simpleMapState={
  zoom:10,
  centerLat:32.700,
  centerLng:130.585,
  dragging:false,
  moved:false,
  startX:0,
  startY:0,
  startCenterPx:null
};

/* 各メニュー（タブ）ごとのスポット・注釈説明データ */
const menuSpotData = {
  0: {
    icon: "📍",
    title: "三角駅",
    desc: "海に面した終着駅。海と一緒に電車を待てる。"
  },
  1: {
    icon: "🖼️",
    title: "あじさいとA列車で行こう",
    desc: "沿線に咲く綺麗なあじさいを見に、A列車で行こう。"
  },
  2: {
    icon: "📍",
    title: "長部田海床路",
    desc: "潮の満ち引きで姿を変える、海へ続く道。"
  }
};

/* 各駅の駅舎写真・周辺おすすめスポットデータ（photos に複数枚指定可能） */
const STATION_AREA_GUIDES = {
  "三角": {
    stationName: "三角駅",
    stationPhoto: "./assets/misumieki_home.webp",
    stationPhotoCaption: "三角駅 駅舎",
    stationTag: "終着駅・海辺の駅",
    stationDesc: "海に面した三角線の終着駅。南蛮風の駅舎や「海のピラミッド」が目の前に広がります。",
    stationMeta: "トイレ：あり / 観光案内所：駅隣接 / バス・フェリー連絡",
    spots: [
      {
        category: "📍展望スポット",
        name: "海のピラミッド（三角港フェリーターミナル）",
        distance: "駅から徒歩約2分",
        desc: "三角と言えば海のピラミッドとして有名な三角港フェリーターミナル。屋上から三角の町を一望出来るほか、建物内には誰でも弾けるピアノがあります。",
        photos: [
          "./assets/misumitower_naibu.webp",
          "./assets/misumitower.webp",
          "./assets/misumitower_keshiki.webp"
        ]
      },
      {
        category: "☕カフェ",
        name: "天城鐡道",
        distance: "駅から徒歩約3分(月・火 定休日)",
        desc: "お店に入ると鉄道ジオラマが広がるカフェ。店員さんこだわりのジオラマは長い月日をかけ作られているだけあり、見ていて飽きません。レンタルレイアウトも予約できるのでぜひ三角に来た際は訪れてみてください。",
        photos: [
          "./assets/tenjotetsudo_gaikan.webp",
          "./assets/tenjotetsudo_3.webp",
          "./assets/tenjotetsudo_1.webp",
          "./assets/tenjotetsudo_4.webp"
        ]
      },
      {
        category: "🛍ショッピング",
        name: "サンサンうきっ子みすみ",
        distance: "駅から徒歩約3分",
        desc: "三角ならではの近くの海でとれたての新鮮な海鮮も多く並ぶ物産館です。地元の方が作られるお惣菜やパンなどもあるので立ち寄ってみてはいかがでしょうか。",
        photos: [
          "./assets/sansanukikkomisumi_soto.webp",
          "./assets/sansanukikkomisumi_gaikan.webp",
          "./assets/sansanukikkomisumi_tennnai_1.webp",
          "./assets/sansanukikkomisumi_tennnai_2.webp"
        ]
      },
      {
        category: "📖有形文化財",
        name: "旧三角簡易裁判所",
        distance: "駅から車で約5分",
        desc: "現在の地では大正9年から平成4年まで使われていた裁判所。平成19年に有形文化財になってからは観光スポットの1つして活用されています。",
        photos: []
      }
    ]
  },
  "波多浦": {
    stationName: "波多浦駅",
    stationPhoto: "./assets/hatauraekikan.webp",
    stationPhotoCaption: "波多浦駅 駅舎",
    stationTag: "海辺の無人駅",
    stationDesc: "穏やかな内海とみかん畑に囲まれた静かな無人駅です。",
    stationMeta: "無人駅 / 駐輪場あり",
    spots: []
  },
  "石打ダム": {
    stationName: "石打ダム駅",
    stationPhoto: "./assets/ishiuchieki_home.webp",
    stationPhotoCaption: "石打ダム駅 駅舎",
    stationTag: "山あいの駅",
    stationDesc: "緑豊かな山間に位置し、石打ダム資料館や自然公園への最寄り駅です。",
    stationMeta: "無人駅 / 自然散策拠点",
    spots: [
      {
        category: "公園・自然",
        name: "石打ダム",
        distance: "駅から徒歩約10分",
        desc: "三角町の生活用水を支える石打ダム。ダムの中央部には鉄琴が設置され、ベンチや三角の街に関するパネルもあります。資料館ではダムカードがゲットできるのでぜひ資料館にも訪れてください(資料館は土日祝のみ営業※予約で平日も可能に)",
        photos: [
          "./assets/ishiuchidamu2.webp",
          "./assets/ishiuchidamu1.webp"
        ]
      }
    ]
  },
  "赤瀬": {
    stationName: "赤瀬駅",
    stationPhoto: "./assets/akase_home.webp",
    stationPhotoCaption: "赤瀬駅 駅舎",
    stationTag: "海岸沿いの秘境駅風",
    stationDesc: "トンネルと海の間にある小さな駅。ホームから海を間近に望めます。",
    stationMeta: "無人駅",
    spots: []
  },
  "網田": {
    stationName: "網田駅",
    stationPhoto: "./assets/oodaeki.webp",
    stationPhotoCaption: "網田駅 駅舎",
    stationTag: "熊本県最古の木造駅舎",
    stationDesc: "明治32年（1899年）開業当時の姿を残すレトロな木造駅舎。週末は駅カフェも営業します。",
    stationMeta: "登録有形文化財 / 土日祝カフェ営業",
    spots: [
      {
        category: "⛩神社",
        name: "大榮稲荷神社（だいえいいなりじんじゃ）",
        distance: "駅から徒歩約20分・車約5分",
        desc: "丘の上にずらりと並ぶ、真っ赤な鳥居。神社の鳥居越しに、日本渚百選のひとつ「御輿来海岸」を一望できることから、写真愛好家にも人気のスポットとなっています",
        photos: [
          "./assets/daieiinarijinnja.webp",
          "./assets/daieiinarijinnjanai.webp"
        ]
      }
    ]
  },
  "肥後長浜": {
    stationName: "肥後長浜駅",
    stationPhoto: "./assets/higonagahama_ekisha.webp",
    stationPhotoCaption: "肥後長浜駅 駅舎",
    stationTag: "有明海を望む駅",
    stationDesc: "有明海と雲仙普賢岳を対岸に望む海沿いの駅です。",
    stationMeta: "無人駅",
    spots: [
      {
        category: "スポット",
        name: "長浜海岸（国道57号沿い）",
        distance: "駅から徒歩約3分",
        desc: "晴れた日には海越しに長崎県の雲仙岳がくっきりと見えるビューポイント。",
        photos: [
          "./assets/higonagahama_neko.webp"
        ]
      }
    ]
  },
  "住吉": {
    stationName: "住吉駅",
    stationPhoto: "./assets/sumiyoshistation.webp",
    stationPhotoCaption: "住吉駅 駅舎",
    stationTag: "あじさいと海の駅",
    stationDesc: "初夏には沿線にあじさいが咲き、観光列車「A列車で行こう」も通過する海辺の駅。",
    stationMeta: "無人駅 / 駐輪場あり",
    spots: [
      {
        category: "観光スポット",
        name: "長部田海床路",
        distance: "駅から徒歩約23分",
        desc: "海の中へひたすらつづく道と、沿うように連なる電柱の組み合わせが「インスタ映え」で一躍有名になったスポット。",
        photos: [
          "./assets/nagabetakaishoro.webp"
        ]
      },
      {
        category: "観光スポット",
        name: "ジンベエ像",
        distance: "駅から徒歩約23分",
        desc: "住吉海岸公園内にあり長部田海床路との２ショットを撮ることもできます。",
        photos: [
          "./assets/jinbe.webp"
        ]
      },
      {
        category: "🛍ショッピング",
        name: "住吉海苔本舗",
        distance: "駅から徒歩約23分",
        desc: "有明海産一番海苔を使用した、おいしさと品質にこだわった海苔製造加工の会社です。海苔やふりかけ、海産加工食品が販売されています。",
        photos: [
          "./assets/sumiyoshinorihonpo.webp"
        ]
      }
    ]
  },
  "緑川": {
    stationName: "緑川駅",
    stationPhoto: "./assets/midorikawa_ekikan.webp",
    stationPhotoCaption: "緑川駅 駅舎",
    stationTag: "田園と川の駅",
    stationDesc: "一級河川・緑川の南側に位置する、のどかな田園風景の中の駅です。",
    stationMeta: "無人駅 / 駐輪場あり",
    spots: []
  },
  "宇土": {
    stationName: "宇土駅",
    stationPhoto: "./assets/uto-station.webp",
    stationPhotoCaption: "宇土駅 駅舎",
    stationTag: "鹿児島本線との分岐駅",
    stationDesc: "JR鹿児島本線と三角線が分岐する乗換駅。駅周辺には商業施設も充実しています。",
    stationMeta: "有人駅 / みどりの窓口・自動改札・コンビニあり",
    spots: [
      {
        category: "歴史・史跡",
        name: "宇土城跡（西岡台）",
        distance: "駅から徒歩約25分・車約6分",
        desc: "小西行長が築いた城跡。高台から宇土市街や有明海方面を見渡せます。",
        photos: []
      }
    ]
  },
  "富合": {
    stationName: "富合駅",
    stationPhoto: "./assets/tomiaistation.webp",
    stationPhotoCaption: "富合駅 駅舎",
    stationTag: "九州新幹線全線開業と同時開業した駅",
    stationDesc: "近くには九州新幹線の車両基地がある駅で、ここから三角線への乗り換えも可能です。",
    stationMeta: "無人駅 / 駐輪場あり",
    spots: [
      {
        category: "鉄道スポット",
        name: "熊本総合車両基地",
        distance: "駅から徒歩約20分",
        desc: "九州新幹線を走る新幹線の検査や車庫となっている施設で、タイミングによっては沢山の新幹線を見ることができます",
        photos: [
          "./assets/sharyokichi.webp"
        ]
      }
    ]
  },
  "川尻": {
    stationName: "川尻駅",
    stationPhoto: "./assets/kawashiri_station.webp",
    stationPhotoCaption: "川尻駅 駅舎",
    stationTag: "伝統の和菓子や刃物、お酒の町に降り立つ駅",
    stationDesc: "伝統の和菓子や刃物、お酒の町が集まる街で近くの酒蔵では不定期でお酒のイベントが行われています。",
    stationMeta: "無人駅 / 駐輪場・駐車場あり",
    spots: [
      {
        category: "観光スポット",
        name: "くまもと工芸会館",
        distance: "駅から徒歩約6分",
        desc: "川尻の伝統工芸品のほか、熊本の伝統工芸品も見ることができます。",
        photos: [
          "./assets/kumamotokougeikaikan.webp"
        ]
      },
      {
        category: "和菓子",
        name: "天明堂",
        distance: "駅から徒歩約5分",
        desc: "名物の天明饅頭から全国菓子大博覧会で農林水産大臣賞を受賞したショコラカスターニャ、さらにケーキなどの洋菓子もそろう、伝統的な和菓子屋さん。",
        photos: [
          "./assets/tenmeido.webp",
          "./assets/tenmeido_in.webp"
        ]
      },
      {
        category: "和菓子",
        name: "お菓子のいしはら",
        distance: "駅から徒歩約7分",
        desc: "上生菓子をはじめ“桜餅”のような季節商品、“ようかん”や“もなか”などの銘菓が20種類以上並び、創業当時からあったという“カステラ”も人気です。",
        photos: [
          "./assets/ishihara.webp"
        ]
      },
      {
        category: "和菓子",
        name: "菓匠 たてやま",
        distance: "駅から徒歩約10分",
        desc: "和菓子を使った工芸菓子が有名で実際に本物の和菓子で作られたキャラクターなどが店内にも飾られています。",
        photos: [
          "./assets/tateyama.webp",
          "./assets/tateyama_in.webp"
        ]
      }
    ]
  },
  "西熊本": {
    stationName: "西熊本駅",
    stationPhoto: "./assets/nishikumamoto_station.webp",
    stationPhotoCaption: "西熊本駅 駅舎",
    stationTag: "市民の声が集まりできた駅",
    stationDesc: "近くにはショッピング施設も宿泊施設も揃い、快適にアクセスできる場所となっています。",
    stationMeta: "無人駅 / 駐輪場あり",
    spots: []
  },
  "熊本": {
    stationName: "熊本駅",
    stationPhoto: "./assets/kumamotostation.jpg",
    stationPhotoCaption: "熊本駅 駅舎",
    stationTag: "熊本の玄関駅",
    stationDesc: "新幹線と在来線の乗り換えが可能な駅で隣接する建物にアミュプラザ熊本がある。",
    stationMeta: "駐車場・駐輪場あり",
    spots: []
  }
};

function updateMenuSpotCards() {
  const setIfExist = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  const pData = menuSpotData[0];
  if (pData) {
    setIfExist("spotIconPosition", pData.icon);
    setIfExist("spotTitlePosition", pData.title);
    setIfExist("spotDescPosition", pData.desc);
  }
  const tData = menuSpotData[1];
  if (tData) {
    setIfExist("spotIconTimetable", tData.icon);
    setIfExist("spotTitleTimetable", tData.title);
    setIfExist("spotDescTimetable", tData.desc);
  }
  const eData = menuSpotData[2];
  if (eData) {
    setIfExist("spotIconEvent", eData.icon);
    setIfExist("spotTitleEvent", eData.title);
    setIfExist("spotDescEvent", eData.desc);
  }
}

const gate=document.getElementById("stationGate");
const views=[...document.querySelectorAll(".view")];
const navButtons=[...document.querySelectorAll(".nav-btn[data-target]")];
const bottomNav=document.getElementById("bottomNav");
const stationFab=document.getElementById("stationFab");
const sheet=document.getElementById("bottomSheet");
const backdrop=document.getElementById("sheetBackdrop");
const stationModal=document.getElementById("stationModal");
const stationModalBackdrop=document.getElementById("stationModalBackdrop");
const fixedBg=document.getElementById("fixedBg");

const toggleListBtn = document.getElementById("toggleListBtn");
const toggleMapBtn = document.getElementById("toggleMapBtn");
const dualRoute = document.getElementById("dualRoute");
const routeColumnsHead = document.getElementById("routeColumnsHead");
const mapContainer = document.getElementById("mapContainer");

/* 駅選択画面 → 列車位置画面への遷移時専用フェードイン */
function triggerTrainPositionFadeIn(delayOffset = 0.25) {
  if (dualRoute) {
    const nodes = [...dualRoute.querySelectorAll(".route-node")];
    dualRoute.classList.remove("fade-in-ready");
    dualRoute.classList.add("fade-in-wait");
    nodes.forEach((node, i) => {
      const nodeDelay = delayOffset + i * 0.055;
      node.style.animationDelay = `${nodeDelay.toFixed(3)}s`;
      node.querySelectorAll(".track-train").forEach((train, tIdx) => {
        train.style.animationDelay = `${(nodeDelay + 0.14 + tIdx * 0.05).toFixed(3)}s`;
      });
    });
    void dualRoute.offsetWidth;
    requestAnimationFrame(() => {
      dualRoute.classList.remove("fade-in-wait");
      dualRoute.classList.add("fade-in-ready");
    });
  }

  const markers = document.getElementById("mapMarkers");
  if (markers) {
    const items = [...markers.querySelectorAll(".simple-train-marker")];
    markers.classList.remove("fade-in-ready");
    markers.classList.add("fade-in-wait");
    items.forEach((item, i) => {
      item.style.animationDelay = `${(delayOffset + 0.1 + i * 0.08).toFixed(3)}s`;
    });
    void markers.offsetWidth;
    requestAnimationFrame(() => {
      markers.classList.remove("fade-in-wait");
      markers.classList.add("fade-in-ready");
    });
  }
}

// 表示切替（リスト ↔ 地図）
function setPositionDisplayMode(mode) {
  positionDisplayMode = mode;
  if (mode === "list") {
    toggleListBtn?.classList.add("active");
    toggleMapBtn?.classList.remove("active");
    if (dualRoute) dualRoute.hidden = false;
    if (routeColumnsHead) routeColumnsHead.style.display = "grid";
    if (mapContainer) mapContainer.hidden = true;
    requestAnimationFrame(layoutRouteTrainPositions);
    if (selectedStation) setTimeout(() => scrollToSelectedStation(false), 80);
  } else {
    toggleMapBtn?.classList.add("active");
    toggleListBtn?.classList.remove("active");
    if (dualRoute) dualRoute.hidden = true;
    if (routeColumnsHead) routeColumnsHead.style.display = "none";
    if (mapContainer) mapContainer.hidden = false;

    const scroller = document.getElementById("positionScroller");
    if (scroller) scroller.scrollTo({ top: 0, behavior: "auto" });

    setTimeout(() => {
      resetSimpleMapToRoute();
      renderSimpleMap();
    }, 80);
  }
}

if (toggleListBtn && toggleMapBtn) {
  toggleListBtn.addEventListener("click", () => setPositionDisplayMode("list"));
  toggleMapBtn.addEventListener("click", () => setPositionDisplayMode("map"));
}

function updateDynamicBg(viewType) {
  if (!fixedBg) return;
  fixedBg.className = "gate-fixed-bg";
  if (viewType === "gate" || viewType === 0) {
    fixedBg.classList.add("bg-gate");
  } else if (viewType === 1) {
    fixedBg.classList.add("bg-timetable");
  } else if (viewType === 2) {
    fixedBg.classList.add("bg-event");
  }
}

let isViewAnimating = false;

function applyViewContent(i) {
  currentView = i;
  if (gate) gate.hidden = true;
  views.forEach((v, n) => v.classList.toggle("active", n === currentView));
  navButtons.forEach((b, n) => b.classList.toggle("active", n === currentView));
  updateDynamicBg(currentView);

  if (currentView === 0) {
    if (positionDisplayMode === "list" && selectedStation) setTimeout(() => scrollToSelectedStation(false), 60);
    if (positionDisplayMode === "map") {
      const scroller = document.getElementById("positionScroller");
      if (scroller) scroller.scrollTo({ top: 0, behavior: "auto" });
      setTimeout(() => { resetSimpleMapToRoute(); renderSimpleMap(); }, 60);
    }
  }
  if (currentView === 1) {
    if (selectedStation) setTimetableStation(selectedStation);
    renderTimetable();
  }
  if (currentView === 2) {
    renderStationAreaGuide();
    setTimeout(() => scrollToAreaStation(false), 60);
  }
}

function setView(i, slideDirection = null) {
  const nextIndex = Math.max(0, Math.min(2, i));
  if (nextIndex === currentView && gate && gate.hidden) return;
  if (isViewAnimating) return;

  if (!slideDirection || !views[currentView] || !views[nextIndex]) {
    applyViewContent(nextIndex);
    return;
  }

  isViewAnimating = true;
  const prevView = views[currentView];
  const nextView = views[nextIndex];

  const exitClass = slideDirection === "left" ? "swipe-exit-left" : "swipe-exit-right";
  const enterStartClass = slideDirection === "left" ? "swipe-enter-right" : "swipe-enter-left";

  currentView = nextIndex;
  navButtons.forEach((b, n) => b.classList.toggle("active", n === currentView));
  updateDynamicBg(currentView);

  if (currentView === 0) {
    if (positionDisplayMode === "list" && selectedStation) scrollToSelectedStation(false);
    if (positionDisplayMode === "map") {
      const scroller = document.getElementById("positionScroller");
      if (scroller) scroller.scrollTo({ top: 0, behavior: "auto" });
      resetSimpleMapToRoute();
      renderSimpleMap();
    }
  } else if (currentView === 1) {
    if (selectedStation) setTimetableStation(selectedStation);
    renderTimetable();
  } else if (currentView === 2) {
    renderStationAreaGuide();
    scrollToAreaStation(false);
  }

  nextView.classList.add("active", "is-sliding", enterStartClass);
  prevView.classList.add("is-sliding");

  void nextView.offsetWidth;

  requestAnimationFrame(() => {
    prevView.classList.add(exitClass);
    nextView.classList.remove(enterStartClass);
    nextView.classList.add("swipe-enter-active");

    if (currentView === 2) scrollToAreaStation(false);
    if (currentView === 0 && positionDisplayMode === "list" && selectedStation) {
      scrollToSelectedStation(false);
    }
  });

  setTimeout(() => {
    prevView.classList.remove("active", "is-sliding", "swipe-exit-left", "swipe-exit-right");
    nextView.classList.remove("is-sliding", "swipe-enter-left", "swipe-enter-right", "swipe-enter-active");
    isViewAnimating = false;
  }, 320);
}

navButtons.forEach(b=>b.addEventListener("click",()=>setView(Number(b.dataset.target))));

function showGate(){
  views.forEach(v=>v.classList.remove("active"));
  document.querySelectorAll("#stationGrid .station-picked").forEach(b=>b.classList.remove("station-picked"));
  if (gate) {
    gate.classList.remove("gate-leaving");
    gate.hidden=false;
  }
  if (bottomNav) bottomNav.hidden=true;
  if (stationFab) stationFab.hidden=true;
  updateDynamicBg("gate");
}

function stationButtonHTML(s){
  return `<button class="station-pick-btn" data-station="${s.name}">
    <span class="station-mark"></span><strong>${s.name}</strong>
  </button>`;
}

let stationModalTarget = "timetable"; // "timetable" または "area"

function renderStationGrid(){
  if (typeof stations === "undefined") return;
  const e=document.getElementById("stationGrid");
  if (e) {
    e.innerHTML=stations.map(s=>stationButtonHTML(s)).join("");
    e.querySelectorAll("[data-station]").forEach(b=>b.addEventListener("click",()=>selectStation(b.dataset.station)));
  }

  const tt=document.getElementById("ttStationGrid");
  if (tt) {
    tt.innerHTML=stations.map(s=>stationButtonHTML(s)).join("");
    tt.querySelectorAll("[data-station]").forEach(b=>b.addEventListener("click",()=>{
      const stationName = b.dataset.station;
      if (stationModalTarget === "area") {
        setAreaStation(stationName, true);
      } else {
        setTimetableStation(stationName);
      }

      tt.querySelectorAll(".station-picked").forEach(btn=>btn.classList.remove("station-picked"));
      b.classList.add("station-picked");

      setTimeout(()=>{
        closeStationModal();
      },150);
    }));
  }
}

function selectStation(name){
  selectedStation=name;
  setTimetableStation(name);
  setAreaStation(name, false);
  renderDualRoute();
  if(positionDisplayMode==="map") renderSimpleMap();

  document.querySelectorAll("#stationGrid .station-picked").forEach(b=>b.classList.remove("station-picked"));
  const selectedBtn=document.querySelector(`#stationGrid [data-station="${name}"]`);
  if(selectedBtn) selectedBtn.classList.add("station-picked");

  if(gate && gate.hidden) return;

  setTimeout(()=>{
    if (bottomNav) bottomNav.hidden=false;
    if (stationFab) stationFab.hidden=false;

    currentView=0;
    views.forEach((v,n)=>v.classList.toggle("active",n===0));
    navButtons.forEach((b,n)=>b.classList.toggle("active",n===0));
    updateDynamicBg(0);

    const positionView=document.getElementById("viewPosition");
    positionView?.classList.add("view-arriving");

    if(positionDisplayMode==="list"){
      scrollToSelectedStation(false);
    }else if(positionDisplayMode==="map"){
      const scroller = document.getElementById("positionScroller");
      if (scroller) scroller.scrollTo({ top: 0, behavior: "auto" });
      resetSimpleMapToRoute();
      renderSimpleMap();
    }

    triggerTrainPositionFadeIn(0.25);

    gate?.classList.add("gate-leaving");
    requestAnimationFrame(()=>{
      requestAnimationFrame(()=>positionView?.classList.add("view-arriving-active"));
    });

    setTimeout(()=>{
      if (gate) {
        gate.hidden=true;
        gate.classList.remove("gate-leaving");
      }
      positionView?.classList.remove("view-arriving","view-arriving-active");
      if(selectedBtn) selectedBtn.classList.remove("station-picked");
    },1250);
  },150);
}

function scrollToSelectedStation(smooth=true){
  if(!selectedStation)return;
  const scroller=document.getElementById("positionScroller");
  const target=document.querySelector(`.route-node[data-station="${selectedStation}"]`);
  if(!scroller||!target)return;
  const sr=scroller.getBoundingClientRect(),tr=target.getBoundingClientRect();
  const desired=tr.top-sr.top+scroller.scrollTop-(scroller.clientHeight*.46)+(tr.height/2);
  scroller.scrollTo({top:Math.max(0,desired),behavior:smooth?"smooth":"auto"});
}

const routeSide=t=>(t.derivedDirection||t.rawDirection)==="上り"?"up":"down";

function trainChip(t){
  const side=routeSide(t);
  const icon = side === "up"
    ? "./assets/student_train.webp?v=20261213"
    : "./assets/red_train.webp?v=20261213";
  const isWaiting=t.operationalState==="出発待ち";
  const state=isWaiting?`出発待ち ${t.inferredDeparture||""}`.trim():"";
  const dirLabel=side==="up"?"↑：上り方面":"↓：下り方面";
  return `<button class="track-train ${side} ${isWaiting?"waiting":"compact"}" data-train="${t.id}">
    <span class="train-gif-col">
      <img class="train-gif" src="${icon}" alt="${side==="up"?"上り":"下り"}列車">
      <span class="train-dir-caption ${side}">${dirLabel}</span>
    </span>
    ${state?`<span class="train-chip-copy"><strong>${state}</strong></span>`:""}
  </button>`;
}

// 地図と共通の線路投影位置を使用。小数部分は駅間の進行率。
function routeListPosition(t){
  const p=t.currentStation===t.nextStation
    ? stations.findIndex(s=>s.name===t.currentStation)
    : t.positionIndex;
  return Number.isFinite(p)&&p>=0&&p<=stations.length-1 ? p : null;
}

function renderDualRoute(){
  const e=document.getElementById("dualRoute");
  if (!e || typeof stations === "undefined") return;
  const entries=loadedTrains.map(t=>({t,p:routeListPosition(t)}))
    .filter(x=>x.p!==null);
  let h="";
  stations.forEach((s,i)=>{
    const at=entries.filter(x=>Math.floor(x.p)===i);
    const left=at.filter(x=>routeSide(x.t)==="up");
    const right=at.filter(x=>routeSide(x.t)==="down");
    const chip=({t,p})=>`<div class="route-train-position" data-route-position="${p}">${trainChip(t)}</div>`;
    h+=`<div class="route-node ${s.name===selectedStation?"selected":""}" data-station="${s.name}">
      <div class="side left">${left.map(chip).join("")}</div>
      <button class="center-station" data-station-button="${s.name}"><i></i><strong>${s.name}</strong></button>
      <div class="side right">${right.map(chip).join("")}</div>
    </div>`;
  });
  e.innerHTML=h;
  e.querySelectorAll("[data-train]").forEach(b=>b.addEventListener("click",()=>openTrainDetail(b.dataset.train)));
  e.querySelectorAll("[data-station-button]").forEach(b=>b.addEventListener("click",()=>openStationInfo(b.dataset.stationButton)));
  layoutRouteTrainPositions();
}

// 実際に描画された駅マークの中心間を補間する。
// 駅選択によるマークの拡大・文字サイズ・端末幅の違いにも追従する。
function layoutRouteTrainPositions(){
  const e=document.getElementById("dualRoute");
  if(!e || !e.clientWidth || !e.clientHeight) return;
  const dots=[...e.querySelectorAll(".route-node .center-station i")];
  const centers=dots.map(dot=>{const r=dot.getBoundingClientRect();return r.top+r.height/2;});
  const items=[...e.querySelectorAll(".route-train-position")];
  items.forEach(item=>{
    const p=Number(item.dataset.routePosition), i=Math.floor(p), f=p-i;
    if(!Number.isFinite(p)||i<0||i>=centers.length) return;
    const y=centers[i]+((centers[i+1]??centers[i])-centers[i])*f;
    const side=item.parentElement;
    const img=item.querySelector(".train-gif");
    // ボタン全体ではなく列車画像の中心を駅間位置に合わせる。
    const ir=img?.getBoundingClientRect();
    const wr=item.getBoundingClientRect();
    const imageCenter=ir ? ir.top+ir.height/2-wr.top : wr.height/2;
    item.style.top=`${y-side.getBoundingClientRect().top-imageCenter}px`;
  });
}

// 非表示状態から路線図へ戻った時や端末サイズ変更時も位置を再計算。
if(dualRoute && typeof ResizeObserver!=="undefined"){
  const routeLayoutObserver=new ResizeObserver(layoutRouteTrainPositions);
  routeLayoutObserver.observe(dualRoute);
}

function openSheet(title,body){
  const titleEl = document.getElementById("sheetTitle");
  const bodyEl = document.getElementById("sheetBody");
  if (!titleEl || !bodyEl || !sheet || !backdrop) return;
  titleEl.textContent=title;
  bodyEl.innerHTML=body;
  sheet.hidden=false;backdrop.hidden=false;
  requestAnimationFrame(()=>{sheet.classList.add("open");backdrop.classList.add("open")});
}
function closeSheet(){
  if (!sheet || !backdrop) return;
  sheet.classList.remove("open");backdrop.classList.remove("open");
  setTimeout(()=>{sheet.hidden=true;backdrop.hidden=true},180);
}
document.getElementById("sheetClose")?.addEventListener("click",closeSheet);
backdrop?.addEventListener("click",closeSheet);

function openStationInfo(name){
  const areaObj = (typeof stationAreaInfo !== "undefined") ? stationAreaInfo : {};
  const info = areaObj[name] || {
    stationImage: "",
    image: "",
    tag: "JR三角線（あまくさみすみ線）",
    spot: `${name}駅周辺エリア`,
    desc: `${name}駅の周辺情報です。`,
    access: "JR三角線"
  };

  const guide = STATION_AREA_GUIDES[name];
  const photoSrc = (guide && guide.stationPhoto) || info.stationImage || info.image;
  const photoHtml = photoSrc ? `
    <div class="station-spot-photo-wrap">
      <img class="station-spot-photo" src="${photoSrc}" alt="${name}駅の風景" onerror="this.parentElement.style.display='none'">
    </div>
  ` : "";

  openSheet(`${name}駅 周辺情報`, `
    ${photoHtml}
    <div class="station-spot-box">
      <span class="station-spot-tag">${(guide && guide.stationTag) || info.tag}</span>
      <h3>📍 ${(guide && guide.stationName) || info.spot}</h3>
      <p>${(guide && guide.stationDesc) || info.desc}</p>
    </div>
    <div class="train-detail-summary">
      <div><span>アクセス・特徴</span><strong>${(guide && guide.stationMeta) || info.access}</strong></div>
    </div>
    <div class="station-action-row">
      <button class="station-action-btn primary" id="sheetSelectStationBtn">この駅を現在地に設定</button>
      <button class="station-action-btn secondary" id="sheetAreaGuideBtn">駅舎・周辺スポット詳細</button>
    </div>
  `);

  document.getElementById("sheetSelectStationBtn")?.addEventListener("click", () => {
    selectedStation = name;
    setTimetableStation(name);
    setAreaStation(name, false);
    renderDualRoute();
    if (positionDisplayMode === "map") renderSimpleMap();
    closeSheet();
    if (positionDisplayMode === "list") setTimeout(() => scrollToSelectedStation(true), 200);
  });

  document.getElementById("sheetAreaGuideBtn")?.addEventListener("click", () => {
    setAreaStation(name, false);
    closeSheet();
    setTimeout(() => setView(2), 180);
  });
}

function openTrainDetail(id){
  const t=loadedTrains.find(x=>x.id===id);if(!t)return;
  const side=routeSide(t);
  const sheetHeading=side==="up"?"上り列車（熊本方面）":"下り列車（三角方面）";
  const rows=t.timetable.map((r,i)=>{
    const isStart=i===0&&t.operationalState==="出発待ち";
    const final=i===t.timetable.length-1&&!isStart;
    const time=isStart?(r.departure||r.arrival):(final?(r.arrival||r.departure):(r.departure||r.arrival));
    return `<div class="schedule-row ${final?"final":""}">
      <span class="schedule-dot"></span>
      <div><strong>${r.station}</strong><small>${isStart?"出発待ち":(final?"終着":"停車駅")}</small></div>
      <b>${time||"—"}</b><em>${isStart?"発":(final?"着":"発")}</em>
    </div>`;
  }).join("");
  openSheet(sheetHeading,`
    <div class="train-detail-summary">
      <div><span>現在位置</span><strong>${t.currentStation===t.nextStation?t.currentStation+"駅":t.currentStation+" → "+t.nextStation}</strong></div>
      <div><span>方面</span><strong>${t.displayDirection}</strong></div>
      <div><span>状態</span><strong>${t.operationalState}</strong></div>
    </div>
    <h3 class="sheet-subtitle">ここから終着駅までの予定</h3>
    <div class="remaining-schedule">${rows}</div>
    ${t.operationalState==="出発待ち"?'<div class="inference-note"><strong>判定：</strong>ビーコン発信から5分以上経過し、三角駅に停車したままのため「上り・出発待ち」と判定しています。</div>':""}
    <p class="source-note">${t.timetableNote}</p>`);
}

// Simple Map
const TILE_SIZE=256;
function lonToWorldX(lon,zoom){ return ((lon+180)/360)*TILE_SIZE*Math.pow(2,zoom); }
function latToWorldY(lat,zoom){ const sin=Math.sin(lat*Math.PI/180); return (0.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*TILE_SIZE*Math.pow(2,zoom); }
function worldXToLon(x,zoom){ return x/(TILE_SIZE*Math.pow(2,zoom))*360-180; }
function worldYToLat(y,zoom){ const n=Math.PI-2*Math.PI*y/(TILE_SIZE*Math.pow(2,zoom)); return 180/Math.PI*Math.atan(0.5*(Math.exp(n)-Math.exp(-n))); }

function routeBounds(){
  if (typeof stations === "undefined") return { minLat:32.6, maxLat:32.8, minLng:130.4, maxLng:130.7 };
  const lats=stations.map(s=>s.lat), lngs=stations.map(s=>s.lng);
  return { minLat:Math.min(...lats), maxLat:Math.max(...lats), minLng:Math.min(...lngs), maxLng:Math.max(...lngs) };
}

function resetSimpleMapToRoute(){
  const el=document.getElementById("simpleMap");
  if(!el)return;
  const b=routeBounds(), width=Math.max(280,el.clientWidth), height=Math.max(360,el.clientHeight), pad=34;
  let chosen=9;
  for(let z=13;z>=7;z--){
    const x1=lonToWorldX(b.minLng,z),x2=lonToWorldX(b.maxLng,z);
    const y1=latToWorldY(b.maxLat,z),y2=latToWorldY(b.minLat,z);
    if((x2-x1)<=width-pad*2 && (y2-y1)<=height-pad*2){ chosen=z;break; }
  }
  simpleMapState.zoom=chosen;
  simpleMapState.centerLat=(b.minLat+b.maxLat)/2;
  simpleMapState.centerLng=(b.minLng+b.maxLng)/2;
}

function mapScreenPoint(lat,lng){
  const el=document.getElementById("simpleMap");
  const z=simpleMapState.zoom;
  const cx=lonToWorldX(simpleMapState.centerLng,z), cy=latToWorldY(simpleMapState.centerLat,z);
  return { x:lonToWorldX(lng,z)-cx+el.clientWidth/2, y:latToWorldY(lat,z)-cy+el.clientHeight/2 };
}

function renderTiles(){
  const el=document.getElementById("simpleMap"), layer=document.getElementById("mapTiles");
  if(!el||!layer)return;
  const z=simpleMapState.zoom;
  const cx=lonToWorldX(simpleMapState.centerLng,z), cy=latToWorldY(simpleMapState.centerLat,z);
  const left=cx-el.clientWidth/2, top=cy-el.clientHeight/2, right=cx+el.clientWidth/2, bottom=cy+el.clientHeight/2;
  const minTX=Math.floor(left/TILE_SIZE)-1, maxTX=Math.floor(right/TILE_SIZE)+1;
  const minTY=Math.floor(top/TILE_SIZE)-1, maxTY=Math.floor(bottom/TILE_SIZE)+1;
  const maxTile=Math.pow(2,z);
  let html="";
  for(let tx=minTX;tx<=maxTX;tx++){
    for(let ty=minTY;ty<=maxTY;ty++){
      if(ty<0||ty>=maxTile)continue;
      const wrappedX=((tx%maxTile)+maxTile)%maxTile;
      const x=tx*TILE_SIZE-left, y=ty*TILE_SIZE-top;
      html+=`<img class="osm-tile" src="https://tile.openstreetmap.org/${z}/${wrappedX}/${ty}.png" style="left:${x}px;top:${y}px" alt="">`;
    }
  }
  layer.innerHTML=html;
}

function renderRouteAndMarkers(){
  const svg=document.getElementById("mapRouteSvg"), markers=document.getElementById("mapMarkers"), map=document.getElementById("simpleMap");
  if(!svg||!markers||!map||typeof stations==="undefined")return;
  svg.setAttribute("viewBox",`0 0 ${map.clientWidth} ${map.clientHeight}`);
  svg.setAttribute("width",map.clientWidth);
  svg.setAttribute("height",map.clientHeight);

  const defs = `
    <defs>
      <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0b72d9" />
        <stop offset="52%" stop-color="#2497f1" />
        <stop offset="100%" stop-color="#58b8f6" />
      </linearGradient>
    </defs>
  `;

  const routeLineSvg = (typeof routeGeometry !== "undefined" && Array.isArray(routeGeometry) && routeGeometry.length > 1)
    ? `<polyline points="${routeGeometry.map(([lat,lng])=>{ const p=mapScreenPoint(lat,lng); return `${p.x},${p.y}`; }).join(" ")}" fill="none" stroke="url(#blueGradient)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />`
    : "";

  const stationSvg=stations.map(s=>{
    const p=mapScreenPoint(s.lat,s.lng);
    const isSelected = s.name === selectedStation;
    return `<g class="map-station-group ${isSelected ? "selected" : ""}" data-station-map="${s.name}">
      <circle cx="${p.x}" cy="${p.y}" r="26" fill="transparent"></circle>
      <rect x="${p.x + 8}" y="${p.y - 22}" width="68" height="26" fill="transparent"></rect>
      <circle cx="${p.x}" cy="${p.y}" r="${isSelected ? 12 : 9}" class="map-station-icon-ring"></circle>
      <circle cx="${p.x}" cy="${p.y}" r="${isSelected ? 5.5 : 4.5}" class="map-station-icon-core"></circle>
      <text x="${p.x + (isSelected ? 14 : 11)}" y="${p.y - 7}" class="map-station-label">${s.name}</text>
    </g>`;
  }).join("");

  svg.innerHTML = defs + routeLineSvg + stationSvg;

markers.innerHTML=loadedTrains.map(t=>{
    const p=mapScreenPoint(t.latitude,t.longitude);
    const side=routeSide(t);
    const icon = side === "up"
      ? "./assets/student_train.webp?v=20261213"
      : "./assets/red_train.webp?v=20261213";
    const dirLabel = side === "up" ? "↑：上り方面" : "↓：下り方面";
    const dirTitle = side === "up" ? "上り（熊本方面）" : "下り（三角方面）";
    const label=t.operationalState==="出発待ち" ? `出発待ち ${t.inferredDeparture||""}`.trim() : "";
    return `<button class="simple-train-marker ${side}" data-train="${t.id}" title="${dirTitle}" style="left:${p.x}px;top:${p.y}px">
      <span class="map-train-top">
        <img src="${icon}" alt="${dirTitle}">
        ${label ? `<strong>${label}</strong>` : ""}
      </span>
      <span class="map-train-dir-caption ${side}">${dirLabel}</span>
    </button>`;
  }).join("");

  markers.querySelectorAll("[data-train]").forEach(b=>b.addEventListener("click",e=>{
    e.stopPropagation();
    openTrainDetail(b.dataset.train);
  }));
}

function renderSimpleMap(){ renderTiles(); renderRouteAndMarkers(); }
function zoomSimpleMap(delta){ simpleMapState.zoom=Math.max(7,Math.min(15,simpleMapState.zoom+delta)); renderSimpleMap(); }

function getTouchDistance(t1, t2) {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
}

function setupSimpleMapInteraction(){
  const map=document.getElementById("simpleMap");
  if(!map)return;

  let pinchStartDist = 0;
  let isPinching = false;

  map.addEventListener("touchstart", e => {
    if (e.touches.length === 2) {
      isPinching = true;
      simpleMapState.dragging = false;
      pinchStartDist = getTouchDistance(e.touches[0], e.touches[1]);
    }
  }, { passive: true });

  map.addEventListener("touchmove", e => {
    if (isPinching && e.touches.length === 2) {
      e.preventDefault();
      const currentDist = getTouchDistance(e.touches[0], e.touches[1]);
      if (pinchStartDist > 0) {
        const ratio = currentDist / pinchStartDist;
        if (ratio >= 1.25) {
          zoomSimpleMap(1);
          pinchStartDist = currentDist;
        } else if (ratio <= 0.8) {
          zoomSimpleMap(-1);
          pinchStartDist = currentDist;
        }
      }
    }
  }, { passive: false });

  map.addEventListener("touchend", e => {
    if (e.touches.length < 2) {
      isPinching = false;
      pinchStartDist = 0;
    }
  }, { passive: true });

  map.addEventListener("pointerdown",e=>{
    if (isPinching || e.target.closest(".map-controls, .simple-train-marker")) return;
    simpleMapState.dragging=true;
    simpleMapState.moved=false;
    simpleMapState.startX=e.clientX; simpleMapState.startY=e.clientY;
    simpleMapState.startCenterPx={
      x:lonToWorldX(simpleMapState.centerLng,simpleMapState.zoom),
      y:latToWorldY(simpleMapState.centerLat,simpleMapState.zoom)
    };
  });
  map.addEventListener("pointermove",e=>{
    if(!simpleMapState.dragging || isPinching)return;
    const dx=e.clientX-simpleMapState.startX, dy=e.clientY-simpleMapState.startY;
    if (Math.hypot(dx, dy) > 15) {
      simpleMapState.moved = true;
    }
    if (!simpleMapState.moved) return;
    const cx=simpleMapState.startCenterPx.x-dx, cy=simpleMapState.startCenterPx.y-dy;
    simpleMapState.centerLng=worldXToLon(cx,simpleMapState.zoom);
    simpleMapState.centerLat=worldYToLat(cy,simpleMapState.zoom);
    renderSimpleMap();
  });
  map.addEventListener("pointerup",e=>{
    const wasMoved = simpleMapState.moved;
    simpleMapState.dragging=false;
    simpleMapState.moved=false;

    if (!wasMoved) {
      const stationGroup = e.target.closest("[data-station-map]");
      if (stationGroup) {
        openStationInfo(stationGroup.dataset.stationMap);
      }
    }
  });
  map.addEventListener("pointercancel",()=>{
    simpleMapState.dragging=false;
    simpleMapState.moved=false;
  });
  map.addEventListener("wheel",e=>{ e.preventDefault(); zoomSimpleMap(e.deltaY<0?1:-1); },{passive:false});

  document.getElementById("mapZoomIn")?.addEventListener("click",e=>{ e.stopPropagation(); zoomSimpleMap(1); });
  document.getElementById("mapZoomOut")?.addEventListener("click",e=>{ e.stopPropagation(); zoomSimpleMap(-1); });
  document.getElementById("mapReset")?.addEventListener("click",e=>{ e.stopPropagation(); resetSimpleMapToRoute(); renderSimpleMap(); });

  window.addEventListener("resize",()=>{
    if(currentView===0 && positionDisplayMode==="map"){ resetSimpleMapToRoute(); renderSimpleMap(); }
  });
}

// 時刻表
let timetableStation="三角";
function setTimetableStation(name){
  timetableStation=name;
  const el = document.getElementById("ttStationName");
  if (el) el.textContent=name;
  renderTimetable();
}
function renderTimetable(){
  const ttRowsEl = document.getElementById("timetableRows");
  if (!ttRowsEl) return;
  const data=(typeof timetableData !== 'undefined' && timetableData[timetableStation]) ? timetableData[timetableStation] : {up:[],down:[]};
  const hours={};
  for(let h=5;h<=23;h++) hours[h]={up:[],down:[]};

  function pushItems(items,side){
    if(!items) return;
    for(const item of items){
      const [hh,mm]=item.time.split(":");
      const h=Number(hh);
      if(!hours[h]) hours[h]={up:[],down:[]};
      hours[h][side].push({minute:mm,label:item.label||""});
    }
  }
  pushItems(data.up,"up"); pushItems(data.down,"down");

  const rows=Object.entries(hours)
    .filter(([,v])=>v.up.length||v.down.length)
    .map(([hour,v])=>`
      <div class="hour-row">
        <div class="minute-side up">
          ${v.up.length ? v.up.map(x=>`
            <div class="minute-entry" title="${x.label}">
              <strong>${x.minute}</strong>${x.label ? `<small>${x.label}</small>` : ""}
            </div>`).join("") : '<span class="no-train">—</span>'}
        </div>
        <div class="hour-center">${hour}</div>
        <div class="minute-side down">
          ${v.down.length ? v.down.map(x=>`
            <div class="minute-entry" title="${x.label}">
              <strong>${x.minute}</strong>${x.label ? `<small>${x.label}</small>` : ""}
            </div>`).join("") : '<span class="no-train">—</span>'}
        </div>
      </div>`).join("");

  ttRowsEl.innerHTML=rows || '<div class="tt-empty">表示できる時刻がありません。</div>';
}

/* =========================================
   駅周辺情報（タブ3：全駅表示＆選択駅へ中央スクロール＆複数写真スライダー）
   ========================================= */
let areaStation = "三角";

function setAreaStation(name, shouldScroll = true) {
  areaStation = name;
  const labelEl = document.getElementById("areaStationName");
  if (labelEl) labelEl.textContent = `${name}駅`;
  renderStationAreaGuide();
  if (shouldScroll && currentView === 2) {
    setTimeout(() => scrollToAreaStation(true), 80);
  }
}

function scrollToAreaStation(smooth = true) {
  const scroller = document.getElementById("areaScroller");
  const targetSection = document.querySelector(`.station-area-section[data-area-station="${areaStation}"]`);
  if (!scroller || !targetSection) return;

  const focusCard = targetSection.querySelector(".station-building-card") || targetSection;
  const sr = scroller.getBoundingClientRect();
  const tr = focusCard.getBoundingClientRect();
  const desired = tr.top - sr.top + scroller.scrollTop - (scroller.clientHeight * 0.45) + (tr.height / 2);
  scroller.scrollTo({ top: Math.max(0, desired), behavior: smooth ? "smooth" : "auto" });
}

function renderStationAreaGuide() {
  const container = document.getElementById("stationAreaDetail");
  if (!container) return;

  const areaObj = (typeof stationAreaInfo !== "undefined") ? stationAreaInfo : {};
  const stationList = (typeof stations !== "undefined" && Array.isArray(stations))
    ? stations.map(s => s.name)
    : Object.keys(STATION_AREA_GUIDES);

  container.innerHTML = stationList.map(stName => {
    const info = areaObj[stName] || {
      stationImage: "",
      image: "",
      tag: "JR三角線（あまくさみすみ線）",
      spot: `${stName}駅`,
      desc: `${stName}駅の周辺情報です。`,
      access: "JR三角線",
      spots: []
    };

    const isSelected = stName === areaStation;
    const guide = STATION_AREA_GUIDES[stName] || null;
    const spotsList = (guide && Array.isArray(guide.spots)) ? guide.spots : (info.spots || []);
    const finalStationPhoto = (guide && guide.stationPhoto) ? guide.stationPhoto : (info.stationImage || info.image);

    const finalStationPhotoHtml = finalStationPhoto ? `
      <div class="station-building-photo-wrap">
        <img class="station-building-photo" src="${finalStationPhoto}" alt="${stName}駅" loading="lazy" onerror="this.parentElement.style.display='none'">
        <span class="station-building-photo-badge">${(guide && guide.stationPhotoCaption) || `${stName}駅 駅舎`}</span>
      </div>
    ` : "";

    const spotsHtml = spotsList.map(spot => {
      const photoArray = Array.isArray(spot.photos)
        ? spot.photos
        : (spot.photo ? [spot.photo] : []);

      let photosHtml = "";
      if (photoArray.length === 1) {
        photosHtml = `
          <div class="area-spot-photo-wrap">
            <img class="area-spot-photo" src="${photoArray[0]}" alt="${spot.name}" loading="lazy" onerror="this.parentElement.style.display='none'">
          </div>
        `;
      } else if (photoArray.length > 1) {
        photosHtml = `
          <div class="area-spot-slider-wrap" data-spot-slider>
            <div class="area-spot-slider-track">
              ${photoArray.map((src, idx) => `
                <div class="area-spot-slide">
                  <img class="area-spot-photo" src="${src}" alt="${spot.name} 写真${idx + 1}" loading="lazy" onerror="this.parentElement.style.display='none'">
                </div>
              `).join("")}
            </div>
            <button type="button" class="slider-arrow prev" aria-label="前の写真">‹</button>
            <button type="button" class="slider-arrow next" aria-label="次の写真">›</button>
            <span class="area-spot-photo-badge" data-slider-counter>1 / ${photoArray.length}</span>
            <div class="slider-dots">
              ${photoArray.map((_, idx) => `<span class="slider-dot ${idx === 0 ? "active" : ""}"></span>`).join("")}
            </div>
          </div>
        `;
      }

      return `
        <article class="area-spot-card">
          ${photosHtml}
          <div class="area-spot-body">
            <span class="area-spot-category">${spot.category || "おすすめスポット"}</span>
            <h4>${spot.name}</h4>
            ${spot.distance ? `<p class="area-spot-distance">📍 ${spot.distance}</p>` : ""}
            <p class="area-spot-desc">${spot.desc || ""}</p>
          </div>
        </article>
      `;
    }).join("");

    return `
      <section class="station-area-section ${isSelected ? "selected" : ""}" data-area-station="${stName}" id="area-sec-${stName}">
        <article class="station-building-card">
          ${finalStationPhotoHtml}
          <div class="station-building-body">
            <div class="station-building-badges">
              <span class="station-building-tag">${(guide && guide.stationTag) || info.tag}</span>
              ${isSelected ? `<span class="station-selected-pill">選択中の駅</span>` : ""}
            </div>
            <h3>${(guide && guide.stationName) || `${stName}駅`}</h3>
            <p class="station-building-desc">${(guide && guide.stationDesc) || info.desc}</p>
            <div class="station-building-meta">${(guide && guide.stationMeta) || info.access}</div>
          </div>
        </article>
        ${spotsHtml ? `<h4 class="area-spots-heading">周辺のおすすめスポット</h4>${spotsHtml}` : ""}
      </section>
    `;
  }).join("");

  setupSpotSliders();
}

/* スポット写真スライダーのページ送り＆ドット連動 */
function setupSpotSliders() {
  document.querySelectorAll("[data-spot-slider]").forEach(wrap => {
    const track = wrap.querySelector(".area-spot-slider-track");
    const dots = [...wrap.querySelectorAll(".slider-dot")];
    const counter = wrap.querySelector("[data-slider-counter]");
    const prevBtn = wrap.querySelector(".slider-arrow.prev");
    const nextBtn = wrap.querySelector(".slider-arrow.next");
    const total = dots.length;
    if (!track || total <= 1) return;

    const updateIndicator = () => {
      const width = track.clientWidth || 1;
      const idx = Math.max(0, Math.min(total - 1, Math.round(track.scrollLeft / width)));
      dots.forEach((d, i) => d.classList.toggle("active", i === idx));
      if (counter) counter.textContent = `${idx + 1} / ${total}`;
    };

    track.addEventListener("scroll", updateIndicator, { passive: true });

    prevBtn?.addEventListener("click", e => {
      e.stopPropagation();
      const width = track.clientWidth;
      const idx = Math.round(track.scrollLeft / width);
      const nextIdx = (idx - 1 + total) % total;
      track.scrollTo({ left: nextIdx * width, behavior: "smooth" });
    });

    nextBtn?.addEventListener("click", e => {
      e.stopPropagation();
      const width = track.clientWidth;
      const idx = Math.round(track.scrollLeft / width);
      const nextIdx = (idx + 1) % total;
      track.scrollTo({ left: nextIdx * width, behavior: "smooth" });
    });
  });
}

/* =========================================
   駅選択モーダル＆各種ボタン・スワイプ制御
   ========================================= */
function openStationModal(target = "timetable") {
  stationModalTarget = target;
  const titleEl = document.getElementById("stationModalTitle");
  if (titleEl) {
    titleEl.textContent = target === "area" ? "移動先の駅を選択" : "時刻表の駅を選択";
  }
  if (!stationModal || !stationModalBackdrop) return;
  stationModal.hidden = false;
  stationModalBackdrop.hidden = false;
  requestAnimationFrame(() => {
    stationModal.classList.add("open");
    stationModalBackdrop.classList.add("open");
  });
}

function closeStationModal() {
  if (!stationModal || !stationModalBackdrop) return;
  stationModal.classList.remove("open");
  stationModalBackdrop.classList.remove("open");
  setTimeout(() => {
    stationModal.hidden = true;
    stationModalBackdrop.hidden = true;
  }, 180);
}

document.getElementById("ttStationButton")?.addEventListener("click", () => openStationModal("timetable"));
document.getElementById("areaStationButton")?.addEventListener("click", () => openStationModal("area"));
document.getElementById("stationModalClose")?.addEventListener("click", closeStationModal);
stationModalBackdrop?.addEventListener("click", closeStationModal);
stationFab?.addEventListener("click", showGate);

/* 文字サイズ切替（標準を1.1倍ベースに設定） */
let fontScaleIndex = 0;
const fontScales = [
  { scale: 1.1, label: "文字：標準" },
  { scale: 1.26, label: "文字：大" },
  { scale: 1.42, label: "文字：特大" }
];
document.getElementById("fontBtn")?.addEventListener("click", () => {
  fontScaleIndex = (fontScaleIndex + 1) % fontScales.length;
  const current = fontScales[fontScaleIndex];
  document.documentElement.style.setProperty("--font-scale", current.scale);
  const btn = document.getElementById("fontBtn");
  if (btn) btn.textContent = current.label;
});

/* 横スワイプでスライドしながらタブ切替（地図＆写真スライダー操作中は除外） */
function setupContentSwipe() {
  const mainEl = document.querySelector(".app-main");
  if (!mainEl) return;
  let startX = 0, startY = 0, tracking = false;

  mainEl.addEventListener("touchstart", e => {
    if ((gate && !gate.hidden) || isViewAnimating) return;
    if (e.target.closest("#simpleMap, [data-spot-slider]")) return;
    if (e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    tracking = true;
  }, { passive: true });

  mainEl.addEventListener("touchend", e => {
    if (!tracking) return;
    tracking = false;
    if (e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0 && currentView < 2) setView(currentView + 1, "left");
      if (dx > 0 && currentView > 0) setView(currentView - 1, "right");
    }
  }, { passive: true });
}

/* ライブデータ受け取り口（firebase-live.js から呼び出し） */
window.updateLiveTrains = function(trains, statusText, badgeText) {
  if (Array.isArray(trains)) {
    loadedTrains = trains;
    renderDualRoute();
    if (positionDisplayMode === "map") renderSimpleMap();
  }
  if (statusText) {
    const statusEl = document.getElementById("liveStatus");
    if (statusEl) statusEl.textContent = statusText;
  }
  if (badgeText) {
    const badgeEl = document.getElementById("liveBadge");
    if (badgeEl) badgeEl.textContent = badgeText;
  }
};

/* スプラッシュ画面を閉じる */
function hideSplashScreen() {
  const splash = document.getElementById("splashScreen");
  if (splash) {
    splash.classList.add("hide");
    splash.style.opacity = "0";
    splash.style.pointerEvents = "none";
    setTimeout(() => {
      splash.style.display = "none";
    }, 850);
  }
  document.body.classList.remove("splash-active");
}

/* 初期化処理 */
async function init() {
  setTimeout(hideSplashScreen, 1500);
  document.getElementById("splashScreen")?.addEventListener("click", hideSplashScreen);

  if (!loadedTrains.length && typeof mockTrains !== "undefined" && Array.isArray(mockTrains)) {
    loadedTrains = mockTrains;
  }

  try {
    renderStationGrid();
    renderDualRoute();
    renderTimetable();
    renderStationAreaGuide();
    updateMenuSpotCards();
    setupSimpleMapInteraction();
    setupContentSwipe();
    updateDynamicBg("gate");
  } catch (err) {
    console.error("初期描画エラー:", err);
  }

  if (typeof loadTrainData === "function") {
    try {
      const data = await loadTrainData();
      if (Array.isArray(data) && data.length > 0) {
        loadedTrains = data;
        renderDualRoute();
        if (positionDisplayMode === "map") renderSimpleMap();
      }
    } catch (err) {
      console.warn(err);
    }
  }
}
init().catch(console.error);
/* =========================================================
   4文字駅名（石打ダム・肥後長浜）の変な改行を防ぐ調整
   ========================================================= */

/* 中央カラム（駅名エリア）を広げて4文字駅名が1行に収まるようにする */
.route-node {
  grid-template-columns: minmax(0, 1fr) minmax(92px, auto) minmax(0, 1fr);
}

/* 駅名の途中改行を禁止（常に1行で表示） */
.center-station strong {
  white-space: nowrap;
  word-break: keep-all;
  line-height: 1.25;
}

/* 文字サイズが「大」「特大」のときだけ、駅名文字の最大サイズを少し抑えて収まりをよくする */
:root[style*="--font-scale: 1.26"] .center-station strong,
:root[style*="--font-scale: 1.42"] .center-station strong {
  font-size: clamp(0.82rem, 3.4vw, 1.05rem);
}
