/* どこココ？ 地図クイズモード（2択・4択の早押し）
   index.html の window.DK（部屋・同期・Googleマップ読み込み）を使う。
   問題の種類:
     sv4   … ストリートビューの景色を見て、4つの都市から選ぶ
     pin4  … 地名を消した地図のピンがどこかを4つから選ぶ
     dir2  … 2つの都市のうち、北／南／東／西にあるのはどっち？
     near2 … ある都市から近いのはどっち？
*/
(function(){
'use strict';

/* ---------- 都市データ ---------- */
// 世界: [名前, 国, 大陸, 緯度, 経度, ストリートビューあり]
const W=[
 ['東京','日本','as',35.68,139.77,1],['大阪','日本','as',34.69,135.50,1],['ソウル','韓国','as',37.57,126.98,1],['釜山','韓国','as',35.18,129.08,1],
 ['台北','台湾','as',25.03,121.56,1],['香港','香港','as',22.32,114.17,1],['上海','中国','as',31.23,121.47,0],['北京','中国','as',39.90,116.40,0],
 ['バンコク','タイ','as',13.76,100.50,1],['ハノイ','ベトナム','as',21.03,105.85,1],['ホーチミン','ベトナム','as',10.82,106.63,1],['シンガポール','シンガポール','as',1.29,103.85,1],
 ['クアラルンプール','マレーシア','as',3.14,101.69,1],['ジャカルタ','インドネシア','as',-6.21,106.85,1],['マニラ','フィリピン','as',14.60,120.98,1],['デリー','インド','as',28.61,77.21,1],
 ['ムンバイ','インド','as',19.08,72.88,1],['ドバイ','UAE','as',25.20,55.27,1],['ウランバートル','モンゴル','as',47.89,106.91,1],['イスタンブール','トルコ','eu',41.01,28.98,1],
 ['モスクワ','ロシア','eu',55.76,37.62,1],['ロンドン','イギリス','eu',51.51,-0.13,1],['エディンバラ','イギリス','eu',55.95,-3.19,1],['ダブリン','アイルランド','eu',53.35,-6.26,1],
 ['パリ','フランス','eu',48.86,2.35,1],['マルセイユ','フランス','eu',43.30,5.37,1],['ベルリン','ドイツ','eu',52.52,13.40,1],['ミュンヘン','ドイツ','eu',48.14,11.58,1],
 ['アムステルダム','オランダ','eu',52.37,4.90,1],['ブリュッセル','ベルギー','eu',50.85,4.35,1],['マドリード','スペイン','eu',40.42,-3.70,1],['バルセロナ','スペイン','eu',41.39,2.17,1],
 ['リスボン','ポルトガル','eu',38.72,-9.14,1],['ローマ','イタリア','eu',41.90,12.50,1],['ミラノ','イタリア','eu',45.46,9.19,1],['ウィーン','オーストリア','eu',48.21,16.37,1],
 ['プラハ','チェコ','eu',50.08,14.44,1],['ワルシャワ','ポーランド','eu',52.23,21.01,1],['ストックホルム','スウェーデン','eu',59.33,18.07,1],['オスロ','ノルウェー','eu',59.91,10.75,1],
 ['コペンハーゲン','デンマーク','eu',55.68,12.57,1],['ヘルシンキ','フィンランド','eu',60.17,24.94,1],['アテネ','ギリシャ','eu',37.98,23.73,1],['レイキャビク','アイスランド','eu',64.15,-21.94,1],
 ['カイロ','エジプト','af',30.04,31.24,0],['ナイロビ','ケニア','af',-1.29,36.82,1],['ケープタウン','南アフリカ','af',-33.92,18.42,1],['ヨハネスブルグ','南アフリカ','af',-26.20,28.05,1],
 ['ニューヨーク','アメリカ','na',40.71,-74.01,1],['ロサンゼルス','アメリカ','na',34.05,-118.24,1],['サンフランシスコ','アメリカ','na',37.77,-122.42,1],['シカゴ','アメリカ','na',41.88,-87.63,1],
 ['シアトル','アメリカ','na',47.61,-122.33,1],['マイアミ','アメリカ','na',25.76,-80.19,1],['ホノルル','アメリカ','na',21.31,-157.86,1],['ラスベガス','アメリカ','na',36.17,-115.14,1],
 ['トロント','カナダ','na',43.65,-79.38,1],['バンクーバー','カナダ','na',49.28,-123.12,1],['モントリオール','カナダ','na',45.50,-73.57,1],['メキシコシティ','メキシコ','na',19.43,-99.13,1],
 ['リオデジャネイロ','ブラジル','sa',-22.91,-43.17,1],['サンパウロ','ブラジル','sa',-23.55,-46.63,1],['ブエノスアイレス','アルゼンチン','sa',-34.60,-58.38,1],['サンティアゴ','チリ','sa',-33.45,-70.67,1],
 ['リマ','ペルー','sa',-12.05,-77.04,1],['ボゴタ','コロンビア','sa',4.71,-74.07,1],['シドニー','オーストラリア','oc',-33.87,151.21,1],['メルボルン','オーストラリア','oc',-37.81,144.96,1],
 ['パース','オーストラリア','oc',-31.95,115.86,1],['オークランド','ニュージーランド','oc',-36.85,174.76,1]
];
// 日本: [名前, 都道府県, エリア, 緯度, 経度]
const J=[
 ['札幌','北海道','hokkaido',43.06,141.35],['函館','北海道','hokkaido',41.77,140.73],['旭川','北海道','hokkaido',43.77,142.37],['釧路','北海道','hokkaido',42.98,144.38],
 ['帯広','北海道','hokkaido',42.92,143.20],['小樽','北海道','hokkaido',43.19,141.00],['稚内','北海道','hokkaido',45.42,141.67],['網走','北海道','hokkaido',44.02,144.27],
 ['室蘭','北海道','hokkaido',42.32,140.97],['北見','北海道','hokkaido',43.80,143.89],
 ['青森','青森','tohoku',40.82,140.74],['盛岡','岩手','tohoku',39.70,141.15],['仙台','宮城','tohoku',38.27,140.87],['秋田','秋田','tohoku',39.72,140.10],
 ['山形','山形','tohoku',38.24,140.36],['福島','福島','tohoku',37.75,140.47],['八戸','青森','tohoku',40.51,141.49],['弘前','青森','tohoku',40.60,140.46],
 ['郡山','福島','tohoku',37.40,140.36],['石巻','宮城','tohoku',38.43,141.30],['会津若松','福島','tohoku',37.49,139.93],['酒田','山形','tohoku',38.91,139.84],
 ['東京','東京','kanto',35.68,139.77],['横浜','神奈川','kanto',35.44,139.64],['さいたま','埼玉','kanto',35.86,139.65],['千葉','千葉','kanto',35.61,140.12],
 ['水戸','茨城','kanto',36.37,140.47],['宇都宮','栃木','kanto',36.56,139.88],['前橋','群馬','kanto',36.39,139.06],['日光','栃木','kanto',36.75,139.60],
 ['鎌倉','神奈川','kanto',35.32,139.55],['銚子','千葉','kanto',35.73,140.83],['高崎','群馬','kanto',36.32,139.00],['つくば','茨城','kanto',36.08,140.11],
 ['小田原','神奈川','kanto',35.26,139.15],
 ['新潟','新潟','chubu',37.92,139.04],['富山','富山','chubu',36.70,137.21],['金沢','石川','chubu',36.56,136.66],['福井','福井','chubu',36.06,136.22],
 ['甲府','山梨','chubu',35.66,138.57],['長野','長野','chubu',36.65,138.18],['岐阜','岐阜','chubu',35.42,136.76],['静岡','静岡','chubu',34.98,138.38],
 ['名古屋','愛知','chubu',35.17,136.91],['松本','長野','chubu',36.24,137.97],['浜松','静岡','chubu',34.71,137.73],['高山','岐阜','chubu',36.14,137.25],
 ['上越','新潟','chubu',37.15,138.24],
 ['大阪','大阪','kinki',34.69,135.50],['京都','京都','kinki',35.01,135.77],['神戸','兵庫','kinki',34.69,135.20],['奈良','奈良','kinki',34.69,135.80],
 ['大津','滋賀','kinki',35.00,135.87],['和歌山','和歌山','kinki',34.23,135.17],['津','三重','kinki',34.73,136.51],['姫路','兵庫','kinki',34.82,134.69],
 ['伊勢','三重','kinki',34.49,136.71],['白浜','和歌山','kinki',33.68,135.35],['舞鶴','京都','kinki',35.47,135.39],['彦根','滋賀','kinki',35.27,136.26],
 ['新宮','和歌山','kinki',33.72,135.99],
 ['広島','広島','chushikoku',34.39,132.46],['岡山','岡山','chushikoku',34.66,133.93],['鳥取','鳥取','chushikoku',35.50,134.24],['松江','島根','chushikoku',35.47,133.05],
 ['山口','山口','chushikoku',34.18,131.47],['下関','山口','chushikoku',33.96,130.94],['徳島','徳島','chushikoku',34.07,134.55],['高松','香川','chushikoku',34.34,134.05],
 ['松山','愛媛','chushikoku',33.84,132.77],['高知','高知','chushikoku',33.56,133.53],['倉敷','岡山','chushikoku',34.59,133.77],['尾道','広島','chushikoku',34.41,133.20],
 ['出雲','島根','chushikoku',35.37,132.75],['宇和島','愛媛','chushikoku',33.22,132.56],
 ['福岡','福岡','kyushu',33.59,130.40],['北九州','福岡','kyushu',33.88,130.88],['佐賀','佐賀','kyushu',33.25,130.30],['長崎','長崎','kyushu',32.75,129.87],
 ['熊本','熊本','kyushu',32.80,130.71],['大分','大分','kyushu',33.24,131.61],['宮崎','宮崎','kyushu',31.91,131.42],['鹿児島','鹿児島','kyushu',31.60,130.56],
 ['那覇','沖縄','kyushu',26.21,127.68],['別府','大分','kyushu',33.28,131.49],['佐世保','長崎','kyushu',33.18,129.72],['延岡','宮崎','kyushu',32.58,131.67],
 ['名護','沖縄','kyushu',26.59,127.98],['唐津','佐賀','kyushu',33.45,129.97]
];

const LIMIT={sv4:25,pin4:20,dir2:15,near2:15};
const KIND_NM={sv4:'4択・景色',pin4:'4択・地図',dir2:'2択・方角',near2:'2択・きょり'};
const DIR_NM={n:'北',s:'南',e:'東',w:'西'};
const NOLABEL=[{elementType:'labels',stylers:[{visibility:'off'}]}];

const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rid=n=>{let s='';const a=new Uint8Array(n);crypto.getRandomValues(a);for(const x of a)s+='abcdefghijkmnpqrstuvwxyz23456789'[x%32];return s};
const r2=v=>Math.round(v*100)/100;

function pool(region){
  if(region==='world')return W.map(c=>({n:c[0],s:c[1],c:c[2],lat:c[3],lng:c[4],sv:!!c[5]}));
  const all=J.map(c=>({n:c[0],s:c[1],c:c[2],lat:c[3],lng:c[4],sv:true}));
  if(region==='japan')return all;
  const a=all.filter(c=>c.c===region);return a.length>=6?a:all;
}
let bare=false;
const label=c=>c.n===c.s||bare?c.n:`${c.n}（${c.s}）`;
const pack=c=>({n:label(c),lat:r2(c.lat),lng:r2(c.lng)});
const scaleOf=region=>region==='world'?{deg:3,km:400,near:200}:region==='japan'?{deg:0.8,km:40,near:30}:{deg:0.2,km:12,near:8};

/* 正解の都市から、まぎらわしい選択肢を3つ選ぶ */
function distractors(ans,P,region,k){
  const sc=scaleOf(region),km=DK.km,out=[];
  const world=region==='world';
  let cand;
  if(world)cand=shuffle(P.filter(c=>c.c===ans.c)).concat(shuffle(P.filter(c=>c.c!==ans.c)));
  else if(region==='japan'){const near=P.slice().sort((a,b)=>km(a,ans)-km(b,ans));cand=shuffle(near.slice(1,16)).concat(shuffle(near.slice(16)))}
  else cand=shuffle(P);
  const usedS=new Set([ans.s]);
  for(const c of cand){
    if(out.length>=k)break;
    if(c===ans||c.n===ans.n)continue;
    if((world||region==='japan')&&usedS.has(c.s))continue;
    if(km(c,ans)<sc.km||out.some(o=>km(o,c)<sc.km))continue;
    out.push(c);usedS.add(c.s);
  }
  // 足りなければ条件をゆるめる
  for(const c of shuffle(P)){if(out.length>=k)break;if(c!==ans&&!out.includes(c)&&c.n!==ans.n)out.push(c)}
  return out;
}
function four(ans,P,region){
  const ch=shuffle([ans].concat(distractors(ans,P,region,3)));
  return {ch:ch.map(pack),a:ch.indexOf(ans)};
}
function makeDir(P,region){
  const sc=scaleOf(region);const d=rnd(region==='world'?['n','s']:['n','s','e','w']);
  for(let i=0;i<80;i++){
    const a=rnd(P),b=rnd(P);if(a===b||a.n===b.n)continue;
    const diff=(d==='n'||d==='s')?a.lat-b.lat:a.lng-b.lng;
    if(Math.abs(diff)<sc.deg)continue;
    const aWins=(d==='n'||d==='e')?diff>0:diff<0;
    return {k:'dir2',d,ch:[pack(a),pack(b)],a:aWins?0:1,q:`もっと${DIR_NM[d]}にあるのはどっち？`};
  }
  return null;
}
function makeNear(P,region){
  const sc=scaleOf(region),km=DK.km;
  for(let i=0;i<200;i++){
    const ref=rnd(P),a=rnd(P),b=rnd(P);
    if(new Set([ref.n,a.n,b.n]).size<3)continue;
    const da=km(ref,a),db=km(ref,b);
    if(Math.min(da,db)<sc.near)continue;
    const ratio=Math.max(da,db)/Math.min(da,db);if(ratio<1.25||(i<150&&ratio>3))continue;
    return {k:'near2',ref:pack(ref),ch:[pack(a),pack(b)],a:da<db?0:1,q:`${label(ref)}から近いのはどっち？`};
  }
  return null;
}
async function makeSv(P,region,used){
  const svc=new google.maps.StreetViewService();
  const cand=shuffle(P.filter(c=>c.sv&&!used.has(c.n)));
  const pref=google.maps.StreetViewPreference;
  for(const ans of cand.slice(0,6)){
    try{
      const req={location:{lat:ans.lat,lng:ans.lng},radius:region==='world'?1500:900,preference:pref&&pref.BEST?pref.BEST:(pref?pref.NEAREST:'nearest')};
      if(google.maps.StreetViewSource&&google.maps.StreetViewSource.GOOGLE)req.sources=[google.maps.StreetViewSource.GOOGLE];else req.source='outdoor';
      const r=await svc.getPanorama(req);const loc=r&&r.data&&r.data.location;
      if(loc&&loc.pano){used.add(ans.n);return Object.assign({k:'sv4',p:loc.pano,h:Math.floor(Math.random()*360),q:'この景色はどこ？'},four(ans,P,region))}
    }catch(e){}
  }
  return null;
}
async function build(region,n,onProg){
  const P=pool(region),used=new Set(),qs=[];bare=new Set(P.map(c=>c.s)).size===1;
  let bag=[];while(bag.length<n)bag=bag.concat(shuffle(['sv4','pin4','dir2','near2']));
  bag=shuffle(bag.slice(0,n));
  for(const k of bag){
    let q=null;
    if(k==='sv4')q=await makeSv(P,region,used);
    else if(k==='dir2')q=makeDir(P,region);
    else if(k==='near2')q=makeNear(P,region);
    if(!q){const c=shuffle(P.filter(c=>!used.has(c.n)))[0]||rnd(P);used.add(c.n);q=Object.assign({k:'pin4',q:'ピンの場所はどこ？'},four(c,P,region))}
    qs.push(q);onProg&&onProg(qs.length);
  }
  return qs;
}

/* ---------- 画面 ---------- */
const css=`
#quiz .qvis{position:relative;flex:1 1 0;min-height:0;background:#1d3442}
#qpano,#qmap{position:absolute;inset:0}
#qmap{background:#aad3df}
#quiz .qtag{position:absolute;left:10px;top:10px;z-index:5;background:rgba(0,0,0,.62);color:#fff;font-weight:800;font-size:13px;padding:4px 10px;border-radius:999px;pointer-events:none}
#quiz .waitmsg{bottom:12px;top:auto}
#quiz .qpanel{background:var(--card);padding:10px 12px calc(12px + env(safe-area-inset-bottom));box-shadow:0 -2px 0 var(--line);max-height:62%;overflow-y:auto;z-index:4}
#quiz .qq{font-size:19px;font-weight:800;margin:2px 0 10px;line-height:1.35}
#quiz .qch{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#quiz .qch button{min-height:58px;font-size:16px;line-height:1.25;position:relative;padding:8px 10px}
#quiz .qch.two button{min-height:76px;font-size:18px}
#quiz .qch button:disabled{opacity:1}
#quiz .qch button.mine{box-shadow:0 0 0 3px var(--acc2) inset}
#quiz .qch button.ok{background:#18a058;color:#fff;box-shadow:none}
#quiz .qch button.ng{background:#d23b1f;color:#fff;box-shadow:none}
#quiz .qch button.dim{opacity:.5}
#quiz .qch .who{position:absolute;right:6px;top:6px;display:flex;gap:3px}
#quiz .qch .who i{width:13px;height:13px;border-radius:50%;border:2px solid #fff;display:block}
#quiz .qhead{font-size:24px;font-weight:800;margin:10px 0 4px}
#quiz .qans{color:var(--sub);font-weight:800;margin:0 0 6px;font-size:15px}
#quiz .qrow{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;font-weight:800;padding:5px 0}
#quiz .qrow .km{color:var(--sub);font-weight:500;font-size:14px}
#quiz .qrow .pts{font-size:20px}
#quiz .fast{display:inline-block;background:var(--acc);color:#fff;border-radius:999px;font-size:12px;padding:1px 8px;margin-left:4px}
@media (orientation:landscape) and (min-width:760px){#quiz .stage{flex-direction:row}#quiz .qpanel{max-height:none;width:44%;box-shadow:-2px 0 0 var(--line)}}
`;
const html=`
<div class="top"><span class="pill" id="qRound">1/5</span><span class="pill" id="qKind">クイズ</span><span class="grow"></span><span class="pill t" id="qTimer" hidden></span><span class="pill" id="qScore">0点</span></div>
<div class="stage">
 <div class="qvis"><div id="qmap"></div><div id="qpano"></div><span class="qtag" id="qtag"></span><div class="waitmsg" id="qwait"></div></div>
 <div class="qpanel"><p class="qq" id="qq"></p><div class="qch" id="qch"></div><div id="qres"></div></div>
</div>
<div class="loading" id="qload"></div>`;

let qmap=null,qpano=null,objs=[],curKey='',revKey='',startAt=0,tInt=null,busy=false,failing=false,lastLeft=-1;
const $=id=>document.getElementById(id);

function mount(){
  if($('quiz'))return;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const s=document.createElement('section');s.id='quiz';s.className='screen';s.innerHTML=html;document.body.appendChild(s);
  $('qch').addEventListener('click',e=>{const b=e.target.closest('button');if(b)answer(+b.dataset.i)});
}
function ensureMap(){
  if(!qmap)qmap=new google.maps.Map($('qmap'),{center:{lat:30,lng:135},zoom:1,minZoom:1,disableDefaultUI:true,zoomControl:true,gestureHandling:'greedy',clickableIcons:false,keyboardShortcuts:false});
}
function ensurePano(){
  if(!qpano)qpano=new google.maps.StreetViewPanorama($('qpano'),{addressControl:false,showRoadLabels:false,fullscreenControl:false,motionTracking:false,motionTrackingControl:false,enableCloseButton:false,zoomControl:false,panControl:false,linksControl:true,clickToGo:true});
}
function clearObjs(){objs.forEach(o=>o.setMap(null));objs=[]}
function pinSym(col){return {path:'M0-30c-6.6 0-12 5-12 11.6C-12-9.2 0 0 0 0S12-9.2 12-18.4C12-25 6.6-30 0-30z',fillColor:col,fillOpacity:1,strokeColor:'#fff',strokeWeight:2.5,scale:1,labelOrigin:{x:0,y:-38}}}
function marker(pos,col,text){const m=new google.maps.Marker({map:qmap,position:{lat:pos.lat,lng:pos.lng},icon:pinSym(col),label:text?{text,fontWeight:'800',fontSize:'12px',color:'#111'}:null,clickable:false});objs.push(m);return m}
function dot(pos,text){const m=new google.maps.Marker({map:qmap,position:{lat:pos.lat,lng:pos.lng},clickable:false,icon:{path:google.maps.SymbolPath.CIRCLE,scale:9,fillColor:'#111',fillOpacity:1,strokeColor:'#fff',strokeWeight:3,labelOrigin:{x:0,y:-2.6}},label:text?{text,fontWeight:'800',fontSize:'12px',color:'#111'}:null});objs.push(m);return m}
function regionView(region){const A=DK.AREAS[region];qmap.setCenter(A?A.c:region==='japan'?{lat:37,lng:137.5}:{lat:25,lng:20});qmap.setZoom(A?A.z:region==='japan'?4:1)}
function fit(pts,maxZ){
  const b=new google.maps.LatLngBounds();pts.forEach(p=>b.extend({lat:p.lat,lng:p.lng}));
  qmap.fitBounds(b,{top:46,left:36,right:36,bottom:30});
  if(maxZ&&google.maps.event&&google.maps.event.addListenerOnce)google.maps.event.addListenerOnce(qmap,'idle',()=>{if(qmap.getZoom()>maxZ)qmap.setZoom(maxZ)});
}
function showVis(which){$('qpano').style.display=which==='pano'?'block':'none';$('qmap').style.display=which==='map'?'block':'none'}

function loadMsg(t,back){
  const L=$('qload');L.innerHTML=t+(back?'<br><br><button id="qBack">もどる</button>':'');L.classList.add('on');
  const b=$('qBack');if(b)b.onclick=()=>{failing=false;L.classList.remove('on');const G=DK.G;if(!G||G.code==='solo')DK.leaveAll();else DK.show('lobby')};
}

/* ---------- ホスト: 問題づくり ---------- */
async function start(){
  const G0=DK.G;if(!DK.isHost||!G0||busy)return;
  mount();busy=true;failing=false;DK.show('quiz');$('qq').textContent='';$('qch').innerHTML='';$('qres').innerHTML='';
  loadMsg('問題をつくってるよ… 0/'+G0.n);
  try{await DK.loadGoogle()}catch(e){busy=false;failing=true;loadMsg('Googleマップを読み込めなかったよ。電波を確認してね。',true);return}
  let qs=[];
  try{qs=await build(G0.region,G0.n,k=>{$('qload').textContent=`問題をつくってるよ… ${k}/${G0.n}`})}catch(e){qs=[]}
  busy=false;
  if(!DK.G||!DK.isHost)return;
  if(!qs.length){failing=true;loadMsg('問題をつくれなかったよ。',true);return}
  $('qload').classList.remove('on');
  DK.setG(Object.assign({},DK.G,{gid:rid(6),ph:'play',r:0,qs,qres:{},locs:[]}));
}

/* ---------- 回答 ---------- */
function qps(){const T=DK.T;if(!T)return [];const raw={};for(const x of T.peers())raw[x.id]=x.p&&x.p.q;return DK.players().map(p=>Object.assign({},p,{q:raw[p.id]}))}
const myQ=()=>{const m=qps().find(p=>p.me);return m&&m.q};
function answered(p,G){const q=p.q;return q&&typeof q==='object'&&q.gid===G.gid&&q.r===G.r}
// 回線が切れて戻ってきても答えが消えないように、この端末にも覚えておく
function setQ(q){DK.T.setP({q});try{localStorage.setItem('dk.myq',JSON.stringify(q))}catch(e){}}
function restoreQ(G){
  const m=myQ();if(m&&m.gid===G.gid&&m.r===G.r)return;
  let s=null;try{s=JSON.parse(localStorage.getItem('dk.myq'))}catch(e){}
  if(s&&s.gid===G.gid&&s.r===G.r&&Number.isInteger(s.a))DK.T.setP({q:{gid:s.gid,r:s.r,a:s.a,t:+s.t||0}});
}
function answer(i){
  const G=DK.G;if(!G||G.mode!=='quiz'||G.ph!=='play'||!DK.T)return;
  const cur=G.qs[G.r];if(!cur||!(i>=0&&i<cur.ch.length))return;
  const mine=myQ();if(mine&&mine.gid===G.gid&&mine.r===G.r)return;
  const t=Math.max(0,Date.now()-startAt);
  setQ({gid:G.gid,r:G.r,a:i,t});
}
function timeout(){
  const G=DK.G;if(!G||G.ph!=='play')return;
  const mine=myQ();if(mine&&mine.gid===G.gid&&mine.r===G.r)return;
  setQ({gid:G.gid,r:G.r,a:-1,t:LIMIT[G.qs[G.r].k]*1000});
}
function tick(){
  const G=DK.G;
  if(!G||G.mode!=='quiz'||!G.qs||!DK.T){clearInterval(tInt);tInt=null;$('qTimer')&&($('qTimer').hidden=true);return}
  if(G.ph!=='play'){$('qTimer').hidden=true;return}
  const lim=LIMIT[G.qs[G.r].k];const left=Math.max(0,Math.ceil(lim-(Date.now()-startAt)/1000));
  const mine=myQ(),done=mine&&mine.gid===G.gid&&mine.r===G.r;
  const t=$('qTimer');t.hidden=!!done;if(left!==lastLeft){t.textContent=left+'秒';lastLeft=left}
  if(left<=0&&!done)timeout();
  if(DK.isHost)hostCheck();
}

/* ---------- 採点（ホストが決めて G.qres に入れる） ---------- */
function scoreRows(G,ps){
  const cur=G.qs[G.r],lim=LIMIT[cur.k]*1000;
  const rows=ps.map(p=>{const q=answered(p,G)?p.q:null;const a=q&&Number.isInteger(q.a)?q.a:-1;const t=q&&isFinite(q.t)?Math.max(0,Math.min(lim,+q.t)):lim;const ok=a===cur.a;
    return {id:p.id,nm:p.nm,col:p.col,a,t,ok,s:ok?1000+Math.round(500*Math.max(0,1-t/lim)):0,f:false}});
  const oks=rows.filter(r=>r.ok).sort((x,y)=>x.t-y.t);
  if(rows.length>1&&oks.length&&(oks.length===1||oks[0].t<oks[1].t)){oks[0].f=true;oks[0].s+=300}
  return rows;
}
function hostCheck(){
  const G=DK.G;if(!DK.isHost||!G||G.mode!=='quiz'||G.ph!=='play')return false;
  const ps=qps();
  if(!ps.length||!ps.every(p=>answered(p,G)))return false;
  const qres=Object.assign({},G.qres||{});qres[G.r]=scoreRows(G,ps);
  DK.setG(Object.assign({},G,{ph:'reveal',qres}));
  return true;
}
function hostNext(){
  const G=DK.G;if(!DK.isHost||!G)return;
  DK.setG(Object.assign({},G,G.r+1>=G.qs.length?{ph:'end'}:{ph:'play',r:G.r+1}));
}
function resRows(G,r){
  const R=G.qres&&G.qres[r];if(!Array.isArray(R))return null;const myId=DK.T&&DK.T.pid;
  return R.map(x=>({id:String(x.id),me:x.id===myId,nm:DK.clampName(x.nm)||'だれか',col:DK.okCol(x.col),a:Number.isInteger(x.a)?x.a:-1,t:+x.t||0,ok:!!x.ok,f:!!x.f,s:Math.max(0,Math.min(1800,+x.s||0))}));
}
function totals(G){
  const out={};
  for(const r in (G.qres||{})){const R=resRows(G,+r);if(!R)continue;for(const x of R){const P=out[x.id]=out[x.id]||{nm:x.nm,col:x.col,me:x.me,tot:0,ok:0,f:0,by:{}};P.tot+=x.s;P.ok+=x.ok?1:0;P.f+=x.f?1:0;P.by[r]=x}}
  return out;
}

/* ---------- 描画 ---------- */
function render(){
  mount();const ps=qps();
  const G=DK.G;if(!G||!Array.isArray(G.qs)||!G.qs.length)return;
  if(G.ph==='end'){renderFinal(G);return}
  if(!window.google||!google.maps||!google.maps.Map){DK.show('quiz');loadMsg('Googleマップを読み込み中…');DK.loadGoogle().then(()=>{$('qload').classList.remove('on');DK.G&&DK.G.mode==='quiz'&&render()},()=>loadMsg('Googleマップを読み込めなかったよ',true));return}
  if(!$('quiz').classList.contains('on'))DK.show('quiz');
  if(!failing)$('qload').classList.remove('on');
  ensureMap();
  const key=G.gid+':'+G.r;
  if(key!==curKey)newQ(G,key);
  if(!tInt)tInt=setInterval(tick,250);
  if(G.ph==='play')restoreQ(G);
  if(DK.isHost&&G.ph==='play'&&hostCheck())return;
  top(G);
  if(G.ph==='reveal')reveal(G,key);else play(G,ps);
}
function top(G){
  $('qRound').textContent=`${G.r+1}/${G.qs.length}`;
  $('qKind').textContent=KIND_NM[G.qs[G.r].k]||'クイズ';
  const me=Object.values(totals(G)).find(p=>p.me);$('qScore').textContent=`${(me?me.tot:0).toLocaleString()}点`;
}
function newQ(G,key){
  curKey=key;revKey='';startAt=Date.now();lastLeft=-1;
  const cur=G.qs[G.r];clearObjs();
  $('qq').textContent=cur.q;$('qres').innerHTML='';$('qwait').style.display='none';
  $('qtag').textContent=KIND_NM[cur.k];$('qtag').style.display='block';
  const ch=$('qch');ch.className='qch'+(cur.ch.length===2?' two':'');
  ch.innerHTML=cur.ch.map((c,i)=>`<button data-i="${i}">${DK.esc(c.n)}<span class="who"></span></button>`).join('');
  if(cur.k==='sv4'){
    ensurePano();showVis('pano');
    qpano.setPano(cur.p);qpano.setPov({heading:cur.h||0,pitch:0});qpano.setZoom(1);qpano.setVisible(true);
  }else{
    showVis('map');qmap.setOptions({styles:NOLABEL});
    if(cur.k==='pin4'){fit(cur.ch,DK.AREAS[G.region]?9:G.region==='japan'?7:5);marker(cur.ch[cur.a],'#ff5a36','？')}
    else{regionView(G.region);if(cur.k==='near2')dot(cur.ref,cur.ref.n)}
  }
}
function play(G,ps){
  const cur=G.qs[G.r];const mine=myQ();const done=mine&&mine.gid===G.gid&&mine.r===G.r;
  [...$('qch').children].forEach((b,i)=>{b.disabled=!!done;b.classList.toggle('mine',!!done&&mine.a===i);b.classList.remove('ok','ng','dim');b.querySelector('.who').innerHTML=''});
  const w=$('qwait');const others=ps.filter(p=>!p.me);
  if(done){const left=ps.filter(p=>!answered(p,G));w.textContent=mine.a<0?'時間切れ…':left.length?`${left.map(p=>p.nm).join('、')} を待ってるよ…`:'答え合わせ中…';w.style.display='block'}
  else{const d=others.filter(p=>answered(p,G));w.textContent=d.length?`${d.map(p=>p.nm).join('、')} はもう答えたよ！`:'';w.style.display=d.length?'block':'none'}
  if(done)$('qTimer').hidden=true;
}
function reveal(G,key){
  $('qTimer').hidden=true;$('qwait').style.display='none';
  const cur=G.qs[G.r];const R=resRows(G,G.r)||[];
  [...$('qch').children].forEach((b,i)=>{b.disabled=true;b.classList.remove('mine');
    const who=R.filter(x=>x.a===i);b.classList.toggle('ok',i===cur.a);b.classList.toggle('ng',i!==cur.a&&who.length>0);b.classList.toggle('dim',i!==cur.a&&!who.length);
    b.querySelector('.who').innerHTML=who.map(x=>`<i style="background:${x.col}" title="${DK.esc(x.nm)}"></i>`).join('')});
  if(revKey!==key){
    revKey=key;clearObjs();showVis('map');$('qtag').style.display='none';qmap.setOptions({styles:null});
    const pts=cur.ch.slice();
    cur.ch.forEach((c,i)=>marker(c,i===cur.a?'#18a058':'#8a949b',c.n+(i===cur.a?' ✓':'')));
    if(cur.k==='near2'){dot(cur.ref,cur.ref.n);pts.push(cur.ref);cur.ch.forEach((c,i)=>objs.push(new google.maps.Polyline({map:qmap,path:[cur.ref,c].map(p=>({lat:p.lat,lng:p.lng})),geodesic:true,strokeOpacity:0,icons:[{icon:{path:'M 0,-1 0,1',strokeOpacity:1,strokeColor:i===cur.a?'#18a058':'#8a949b',scale:3},offset:'0',repeat:'14px'}]})))}
    setTimeout(()=>fit(pts,DK.AREAS[G.region]?10:G.region==='japan'?8:6),60);
  }
  const sorted=R.slice().sort((a,b)=>b.s-a.s||a.t-b.t);
  let head;
  if(sorted.length<2)head=sorted[0]&&sorted[0].ok?'正解！':'ざんねん…';
  else if(!sorted[0].s)head='みんな不正解…';
  else if(sorted[0].s===sorted[1].s)head='引き分け！';
  else head=`${DK.esc(sorted[0].nm)} の勝ち！`;
  const sec=x=>x.a<0?'時間切れ':`${(x.t/1000).toFixed(1)}秒`;
  const last=G.r+1>=G.qs.length;
  $('qres').innerHTML=`<div class="qhead">${head}</div><p class="qans">正解は「${DK.esc(cur.ch[cur.a].n)}」</p>
   ${sorted.map(x=>`<div class="qrow"><span class="dot" style="background:${x.col}"></span><span>${DK.esc(x.nm)}${x.me?' <span class="you">あなた</span>':''}${x.f?'<span class="fast">いちばん早い！</span>':''}<br><span class="km">${x.ok?'⭕ 正解':'❌ '+(x.a<0?'':'不正解')} ・ ${sec(x)}</span></span><span class="pts">+${x.s.toLocaleString()}</span></div>`).join('')}
   ${DK.isHost?`<button class="main" id="qNext" style="width:100%;margin-top:8px">${last?'結果を見る':'次の問題へ'}</button>`:'<p class="note" style="text-align:center">ホストが次に進めるのを待ってるよ</p>'}`;
  const bn=$('qNext');if(bn)bn.onclick=hostNext;
}
function renderFinal(G){
  clearInterval(tInt);tInt=null;curKey='';
  const list=Object.values(totals(G)).sort((a,b)=>b.tot-a.tot);
  const n=G.qs.length;
  let title;
  if(G.code==='solo'||list.length<2)title=`${(list[0]?list[0].tot:0).toLocaleString()}点！`;
  else title=list[0].tot===list[1].tot?'引き分け！':`${DK.esc(list[0].nm)} の勝ち！`;
  const best=list[0]?list[0].ok/n:0;
  const msg=best>=1?'全問正解！地図マスター。':best>=.8?'かなりの物知り。':best>=.5?'いい線いってる！':'次こそ！';
  const rounds=[...Array(n).keys()];
  $('finalBody').innerHTML=`<p class="lbl" style="margin-top:8px">地図クイズ・${DK.regionName(G.region)}・${n}問</p><div class="big">${title}</div><p class="lead">${msg}</p>
   <div class="card">${list.map(p=>`<div style="margin-bottom:12px"><div class="row" style="align-items:center;font-weight:800"><span class="dot" style="flex:none;background:${p.col}"></span><span style="flex:1">${DK.esc(p.nm)}${p.me?' <span class="you">あなた</span>':''}<br><span class="you">${p.ok}/${n}問正解${p.f?`・早押し${p.f}回`:''}</span></span><span style="flex:none;font-size:22px">${p.tot.toLocaleString()}</span></div><div class="meter" style="margin-top:6px"><i style="width:${Math.min(100,p.tot/(1800*n)*100).toFixed(1)}%;background:${p.col}"></i></div></div>`).join('')}</div>
   <div class="card" style="overflow-x:auto"><table><thead><tr><th>問題</th>${list.map(p=>`<th>${DK.esc(p.nm)}</th>`).join('')}</tr></thead><tbody>${rounds.map(r=>`<tr><td>${r+1}. ${DK.esc(G.qs[r].ch[G.qs[r].a].n)}</td>${list.map(p=>{const x=p.by[r];return `<td>${x?(x.ok?'⭕':'❌')+' '+x.s.toLocaleString():'-'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>
   ${DK.isHost?'<button class="main" id="qAgain" style="width:100%;margin-bottom:10px">もう一回</button>':'<p class="note" style="text-align:center">ホストが「もう一回」を押すと次のゲームの準備になるよ</p>'}
   <button id="qHome" style="width:100%">ホームにもどる</button>`;
  const a=$('qAgain');if(a)a.onclick=()=>{const g=DK.G;if(!g)return;if(g.code==='solo')start();else{DK.setG(Object.assign({},g,{ph:'lobby',gid:'',qs:[],qres:{}}));DK.show('lobby')}};
  $('qHome').onclick=DK.leaveAll;
  DK.show('final');
}

/* ---------- ロビー ---------- */
function lobby(g){
  const quiz=g&&g.mode==='quiz';
  for(const id of ['cMove','cTimer']){const el=$(id);if(!el)continue;el.style.display=quiz?'none':'';const l=el.previousElementSibling;if(l&&l.classList.contains('lbl'))l.style.display=quiz?'none':''}
  if(quiz)$('modeHelp').textContent='クイズ：景色や地図を見て、2択・4択に早押しで答える対戦。早く正解するほど点が高くて、いちばん早い正解にはボーナスがつくよ。';
  if(!busy&&!failing&&$('quiz')&&$('quiz').classList.contains('on'))DK.show('lobby');
}

window.DKQ={start,render,lobby,_build:build,_pool:pool};
})();
