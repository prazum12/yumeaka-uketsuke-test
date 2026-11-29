// 運営・メンターの人のための、ページの行き来（マイページ・受付・運営画面）。下の帯に、3つの行き先を出す。
// 役割は、マイページや運営画面が受け口から受け取ったものを、この端末の中に覚えておく。
// ここで出すのは行き先のリンクだけ。そのページを開けるかどうかは、それぞれの受け口が決める。
(function(){
'use strict';
var K='yumeaka_staff_v1';
function hasLogin(){try{var L=JSON.parse(localStorage.getItem('yumeaka_login_v1')||'null');return !!(L&&L.token)}catch(e){return false}}
function get(){try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}}
function staff(g){return g==='運営'||g==='メンター'}
var P='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="';
var LINKS=[
  ['my','yoyaku.html','マイページ',P+'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0"/></svg>'],
  ['uke','./','受付',P+'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8h3v3H8zM13 13h3v3h-3zM13 8h3M8 13v3"/></svg>'],
  ['kan','kanri.html','運営',P+'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>']
];
function here(){var p=location.pathname;return /kanri\.html$/.test(p)?'kan':/(my|yoyaku)\.html$/.test(p)?'my':'uke'}
function draw(){var s=get();if(!(hasLogin()&&s&&staff(s.group)))return;
var nav=document.querySelector('nav.dock');if(!nav){nav=document.createElement('nav');nav.className='dock';document.body.appendChild(nav)}
nav.setAttribute('aria-label','ページの切りかえ（運営・メンター）');nav.textContent='';var inn=document.createElement('div');inn.className='dock-in';nav.appendChild(inn);var h=here();
LINKS.forEach(function(x){var a=document.createElement('a');a.href=x[1];if(x[0]===h){a.className='on';a.setAttribute('aria-current','page')}a.innerHTML=x[3];a.appendChild(document.createTextNode(x[2]));inn.appendChild(a)});
// 受付の画面は、端末の登録の前は帯を隠している。運営・メンターには、そのときも行き先を出す
if(!document.getElementById('staffNavCss')){var st=document.createElement('style');st.id='staffNavCss';st.textContent='body.staff-nav nav.dock.hide{display:block!important}';document.head.appendChild(st)}
document.body.classList.add('staff-nav')}
// no：管理番号（わからないときは空）。group：名簿の役割（メンバー・メンター・運営）
function set(no,group){var c=get()||{};if(no)c.no=String(no);c.group=String(group||'');try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}draw()}
// この人の役割を、まだ覚えていないか（マイページで、役割を問い合わせるかどうかに使う）
function need(no){var c=get();return !c||c.no!==String(no)}
window.YumeStaff={set:set,need:need,draw:draw};
draw();
})();
