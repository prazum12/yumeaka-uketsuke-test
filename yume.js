// 夢アカ 予約・受付：どの画面でも使う、小さな道具をまとめたもの。
// 受け口のアドレス、受け口の呼び出し、ログインの鍵、端末の中の保管場所、要素を作る関数、日付と時刻。
// 画面ごとの処理は、それぞれのページに残す。ここには、同じものが何か所にもあった部分だけを置く。
(function(){
'use strict';
// 受け口（n8n の Webhook）。ページのCSP（connect-src）も、この行き先だけを許している
var API={
  page:'https://yasuulab-n8n.xvps.jp/webhook/yumeaka-yoyaku-page-api-e7b204',
  kanri:'https://yasuulab-n8n.xvps.jp/webhook/yumeaka-yoyaku-kanri-api-4c81d9',
  uketsuke:'https://yasuulab-n8n.xvps.jp/webhook/yumeaka-yoyaku-uketsuke-api-5f0c2b',
  login:'https://yasuulab-n8n.xvps.jp/webhook/yumeaka-yoyaku-login-api-9d27c4',
  reset:'https://yasuulab-n8n.xvps.jp/webhook/yumeaka-yoyaku-reset-3b9f61'
};
// 端末の中の保管場所の名前
var KEYS={login:'yumeaka_login_v1',staff:'yumeaka_staff_v1',device:'yumeaka_uketsuke_v1',confirmed:'yumeaka_confirmed_v1',kanriTab:'yumeaka_kanri_tab',oauth:'yumeaka_oauth_v1'};

function $(id){return document.getElementById(id)}
// 要素を作る。c：クラス、x：中の文字（なくてもよい）
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
// 受け口を呼ぶ。o の中身を、入れた順にそのまま送る。返事は JSON
function post(url,o){var b=new URLSearchParams();for(var k in o)b.set(k,o[k]);return fetch(url,{method:'POST',body:b}).then(function(x){return x.json()})}

// 端末の中の保管場所（使えない設定の端末でも、止まらないようにする）
var store={
  get:function(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},
  text:function(k){try{return localStorage.getItem(k)||''}catch(e){return ''}},
  set:function(k,v){try{localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));return true}catch(e){return false}},
  del:function(){for(var i=0;i<arguments.length;i++){try{localStorage.removeItem(arguments[i])}catch(e){}}}
};
// ログインの鍵（ログインの画面が保管場所に置く。アドレスには載せない）。ないときは空
function token(){var L=store.get(KEYS.login);return (L&&L.token)||''}

// 日付と時刻。日本の時刻で数える
var WD=['日','月','火','水','木','金','土'];
function jst(){return new Date(Date.now()+9*3600*1000).toISOString()}
function today(){return jst().slice(0,10)}
// '2026-12-05' → '12月5日（土）'
function dayText(d){var p=String(d||'').split('-');if(p.length<3)return '';var w=new Date(Date.UTC(+p[0],p[1]-1,+p[2])).getUTCDay();return (+p[1])+'月'+(+p[2])+'日（'+WD[w]+'）'}
// '13:30' → 810（分）、810 → '13:30'
function toMin(t){var p=String(t||'').split(':');return p[0]*60+ +p[1]}
function toHM(m){return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)}
// 知らせの欄（class が note の要素）に文を出す。c：ok・ng・warn・out（なければ ng）。文が空なら隠す
function note(id,t,c){var m=$(id);m.textContent=t||'';m.className='note '+(c||'ng')+(t?'':' hide')}
// 通信のあいだ、画面に「待っている」印をつける
function busy(on){document.body.classList[on?'add':'remove']('busy')}

// マイページ（予約・講座／ネームプレート・登録）の上のタブと、ログインの鍵。鍵がないときは、ログインの画面へ動く
function myPage(){
  document.getElementById('tabY').href='yoyaku.html';document.getElementById('tabM').href='my.html';
  var here=/my\.html/.test(location.pathname)?'my':'yoyaku';
  return {key:token(),hash:'',out:function(){store.del(KEYS.login,KEYS.staff);location.replace('login.html?next='+here)}}}

window.Yume={API:API,KEYS:KEYS,$:$,el:el,post:post,store:store,token:token,WD:WD,jst:jst,today:today,dayText:dayText,toMin:toMin,toHM:toHM,busy:busy,note:note,myPage:myPage};
})();
