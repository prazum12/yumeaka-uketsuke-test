// メンバーが自分で選ぶアイコン（人を見分けるためのもの。顔写真の代わり）。マイページ・運営画面・受付で使う。先に yume.js を読みこんでおく。
// アイコンは2種類：用意した絵（'p:名前'）と、本人が端末から選んで正方形に切り抜いた画像（JPEG）。どちらも、画面では画像のアドレスにして丸にはめる。
// 顔写真（運営だけが見られる）とは別のもの。置き場所も、名簿の表の「アイコン」のタブで、顔写真とは分けてある。
(function(){
'use strict';
var el=Yume.el;
// 用意した絵：地色の丸に、線の絵を1つ。名前（k）は、受け口が受け付ける名前と同じにする
var P=[
 {k:'star',t:'星',bg:'#fff6d9',fg:'#7a5600',d:'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z'},
 {k:'rocket',t:'ロケット',bg:'#e1ecff',fg:'#17438f',d:'M12 3c3 2 4.5 5 4.5 9l-2 3h-5l-2-3c0-4 1.5-7 4.5-9zM12 9.5h.01M9.5 15L7 18l3-.5M14.5 15l2.5 3-3-.5M12 18v3'},
 {k:'planet',t:'わく星',bg:'#efedff',fg:'#4b2c99',d:'M12 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM6.3 13.2C3.5 15 2.7 16.6 4 17.3c1.7.9 6.4-.8 10.4-3.6 4-2.8 6.3-5.7 5.2-6.6-.8-.6-2.3-.2-4.1.8'},
 {k:'cat',t:'ねこ',bg:'#fde8e6',fg:'#8f1d15',d:'M5 20v-9L4 5l4.5 3h7L20 5l-1 6v9zM9 13h.01M15 13h.01M10.5 16.5l1.5 1 1.5-1'},
 {k:'fish',t:'さかな',bg:'#e6f3f7',fg:'#005a77',d:'M3 12c3-4 8-5 12-3l5-3v12l-5-3c-4 2-9 1-12-3zM8 11h.01'},
 {k:'bird',t:'とり',bg:'#dff6ec',fg:'#06603f',d:'M4 14c3 0 5-2 6-5a4 4 0 0 1 8 0l3 1-3 1c0 5-4 8-9 8H5zM15 8h.01'},
 {k:'leaf',t:'葉っぱ',bg:'#dff6ec',fg:'#06603f',d:'M5 19C5 11 10 5 20 5c0 10-6 15-14 15zM5 19l8-8'},
 {k:'bolt',t:'いなずま',bg:'#fff6d9',fg:'#7a5600',d:'M13 3L5 14h6l-1 7 8-11h-6z'},
 {k:'music',t:'音符',bg:'#efedff',fg:'#4b2c99',d:'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'},
 {k:'ghost',t:'おばけ',bg:'#f4f6f8',fg:'#3d4a53',d:'M6 20V10a6 6 0 0 1 12 0v10l-2-2-2 2-2-2-2 2-2-2zM10 10h.01M14 10h.01'},
 {k:'dice',t:'サイコロ',bg:'#e1ecff',fg:'#17438f',d:'M6 5h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01'},
 {k:'crown',t:'かんむり',bg:'#fde8e6',fg:'#8f1d15',d:'M4 18h16M5 15L4 6l5 4 3-6 3 6 5-4-1 9z'}
];
function find(k){for(var i=0;i<P.length;i++)if(P[i].k===k)return P[i];return null}
// 用意した絵を、画像のアドレス（SVG）にする
function presetUrl(p){return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="'+p.bg+'"/><path d="'+p.d+'" transform="translate(4.8 4.8) scale(.6)" fill="none" stroke="'+p.fg+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>').replace(/\(/g,'%28').replace(/\)/g,'%29')}
// アイコンの値を、画像のアドレスにする。ないときや、形がおかしいときは空
function url(v){v=String(v||'');if(v.indexOf('p:')===0){var p=find(v.slice(2));return p?presetUrl(p):''}return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v)?v:''}
// 丸（.ava、data-no つき）に、顔写真かアイコンをはめる。
//   顔写真があるとき（運営だけ）：これまでどおり顔写真。アイコンもあれば、右下に小さく重ねる
//   顔写真がなくて、アイコンがあるとき：アイコン。どちらもないとき：頭文字のまま
function fill(root,icons,photos){if(!root)return;Array.prototype.forEach.call(root.querySelectorAll('.ava[data-no]'),function(a){
  var no=a.dataset.no,ph=photos&&photos[no],ic=url(icons&&icons[no]);if(!ph&&!ic)return;
  var mini=a.querySelector('.icmini');if(mini)mini.remove();
  a.style.backgroundImage='url('+(ph||ic)+')';a.className='ava has';
  if(ph&&ic){var m=el('img','icmini');m.alt='';m.src=ic;a.appendChild(m)}})}
// アイコンの丸を1つ作る（受付の一覧など、いままで丸がなかった所に出すとき）。アイコンがなければ null
function node(v,no){var u=url(v);if(!u)return null;var a=el('span','ava has');a.style.backgroundImage='url('+u+')';if(no)a.dataset.no=no;return a}

// ネームプレートの画像（canvas）に、アイコンを丸く描く。(cx, cy) が丸の中心、d が直径。描けたら true を返す（Promise）
// 用意した絵は、SVG の画像を通さずに、同じ線を canvas にそのまま描く（端末によっては、SVG の画像を描くと、canvas を画像として保存できなくなるため）
function paint(g,v,cx,cy,d){v=String(v||'');var r=d/2;
  if(v.indexOf('p:')===0){var p=find(v.slice(2));if(!p||!window.Path2D)return Promise.resolve(false);
    g.save();g.beginPath();g.arc(cx,cy,r,0,2*Math.PI);g.closePath();g.fillStyle=p.bg;g.fill();g.clip();
    // 画面の絵と同じ置き方：24 の枠の中で、(4.8, 4.8) から 0.6 倍
    var u=d/24;g.translate(cx-r+4.8*u,cy-r+4.8*u);g.scale(.6*u,.6*u);
    g.strokeStyle=p.fg;g.lineWidth=2;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(p.d));g.restore();return Promise.resolve(true)}
  if(!url(v))return Promise.resolve(false);
  return new Promise(function(ok){var im=new Image();
    im.onload=function(){g.save();g.beginPath();g.arc(cx,cy,r,0,2*Math.PI);g.closePath();g.clip();g.drawImage(im,cx-r,cy-r,d,d);g.restore();ok(true)};
    im.onerror=function(){ok(false)};im.src=v})}

// ---- マイページの、アイコンを選ぶ欄 ----
// 端末の画像は、正方形に切り抜いて、小さな JPEG にする。受け口の上限は12000文字。運営画面で全員分をまとめて読むので、8000文字までにしておく
var SQUARE={W:240,H:240,sizes:[[128,128],[112,112],[96,96]],qs:[0.8,0.65,0.5,0.4],limit:8000};
// st：{v：いま選んでいる値（''＝なし）、e：選びかけの画像}。変わるたびに on(値) を呼ぶ
function field(parent,now,on){
  var st={v:String(now||''),e:null};
  var w=el('div','icf');
  var top=el('div','icrow');var pv=el('span','ava icbig');top.appendChild(pv);
  var tx=el('div','ictx');var nm=el('b','','');tx.appendChild(nm);var sb=el('small','','');tx.appendChild(sb);top.appendChild(tx);w.appendChild(top);
  var view=el('div','cvview');w.appendChild(view);var tune=el('div','cvtune hide');w.appendChild(tune);
  var msg=el('small','cvmsg');
  var crop=window.YumeCover&&YumeCover.crop;
  var SMALL='画像を小さくできませんでした。別の画像を選んでください。';
  function commit(){if(!st.e)return;var d=crop.encode(st.e);if(d){st.v=d;msg.textContent='';on(st.v)}else msg.textContent=SMALL}
  function show(){view.textContent='';tune.textContent='';tune.className='cvtune hide';
    var u=url(st.v);pv.style.backgroundImage=u?'url('+u+')':'';pv.className='ava icbig'+(u?' has':'');
    var p=st.v.indexOf('p:')===0?find(st.v.slice(2)):null;
    nm.textContent=p?p.t:(u?'端末の画像':'アイコンなし');sb.textContent=u?'':'（ニックネームの頭文字の丸が出ます）';
    if(st.e&&crop)crop.editor(view,tune,st.e,commit,{cls:'sq',label:'選んだ画像。指やマウスで動かすか、矢印キーで、見せたい所を合わせます',hint:'丸い形で出ます。指やマウスで動かすと、見せる所を変えられます。「大きさ」で、拡大できます。'});
    Array.prototype.forEach.call(w.querySelectorAll('.icp'),function(b){b.setAttribute('aria-pressed',String(st.v==='p:'+b.dataset.k))})}
  w.appendChild(el('div','cvlab sub','用意した絵から選ぶ'));
  var grid=el('div','icgrid');
  P.forEach(function(p){var b=el('button','icp');b.type='button';b.dataset.k=p.k;b.title=p.t;b.setAttribute('aria-label',p.t);b.setAttribute('aria-pressed','false');
    var im=el('img');im.alt='';im.src=presetUrl(p);b.appendChild(im);
    b.onclick=function(){st.v='p:'+p.k;st.e=null;msg.textContent='';show();on(st.v)};grid.appendChild(b)});
  w.appendChild(grid);
  var row=el('div','cvrow');
  if(crop){var fi=el('input','hide');fi.type='file';fi.accept='image/*';fi.setAttribute('aria-label','アイコンにする画像のファイル');
    var pick=el('button','act quiet','端末の画像を選ぶ');pick.type='button';pick.onclick=function(){fi.click()};
    fi.onchange=function(){var f=fi.files&&fi.files[0];fi.value='';if(!f)return;msg.textContent='画像を読みこんでいます…';
      crop.load(f).then(function(im){var e=crop.start(im,SQUARE);var d=crop.encode(e);if(!d){msg.textContent=SMALL;return}st.e=e;st.v=d;msg.textContent='';show();on(st.v)}).catch(function(x){msg.textContent=x.message})};
    row.appendChild(pick);row.appendChild(fi)}
  var none=el('button','act quiet','アイコンなしにする');none.type='button';none.onclick=function(){st.v='';st.e=null;msg.textContent='';show();on(st.v)};row.appendChild(none);
  w.appendChild(row);w.appendChild(msg);
  parent.appendChild(w);show();
  return {set:function(v){st.v=String(v||'');st.e=null;show()}}}
window.YumeIcon={presets:P,url:url,fill:fill,node:node,field:field,paint:paint};
})();
