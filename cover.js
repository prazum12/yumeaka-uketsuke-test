// 講座と活動日につける画像（カバー）の道具。予約のページと運営画面で使う。
// 画像は2種類：用意した絵（'p:名前'）と、運営・メンターが端末から選んだ画像（受け口からは 'c' とだけ届き、中身はあとでまとめて取りに行く）
(function(){
'use strict';
// 用意した絵：うすい地色に、線のアイコンを1つ。線の太さは、ほかのアイコンと同じ
var P=[
 {k:'game',t:'ゲーム',bg:'#e6f3f7',fg:'#006f92',d:'M7 9h10a4 4 0 0 1 4 4v1a3 3 0 0 1-5.2 2L14.5 15h-5l-1.3 1A3 3 0 0 1 3 14v-1a4 4 0 0 1 4-4zM7.5 11.5v3M6 13h3M15.5 12.5h.01M17.5 14h.01'},
 {k:'web',t:'Web',bg:'#e1ecff',fg:'#17438f',d:'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM3 10h18M6 8h.01M8.5 8h.01M11 8h.01'},
 {k:'code',t:'プログラミング',bg:'#dff6ec',fg:'#06603f',d:'M9 8l-4 4 4 4M15 8l4 4-4 4M13 6l-2 12'},
 {k:'robot',t:'ロボット・電子工作',bg:'#fff6d9',fg:'#7a5600',d:'M7 9h10a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM12 9V6M12 6h.01M4 12v3M20 12v3M9.5 13h.01M14.5 13h.01M10 16h4'},
 {k:'3d',t:'3D',bg:'#efedff',fg:'#4b2c99',d:'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5'},
 {k:'art',t:'デザイン・イラスト',bg:'#fde8e6',fg:'#8f1d15',d:'M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3'},
 {k:'talk',t:'発表・おはなし',bg:'#e6f3f7',fg:'#005a77',d:'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-6l-4 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 9h8M8 12h5'},
 {k:'moku',t:'もくもく作業',bg:'#f4f6f8',fg:'#3d4a53',d:'M5 6h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM2 19h20M10 19l.5-3M14 19l-.5-3'}
];
var LIMIT=46000;   // 端末から選んだ画像の、送れる大きさ（文字数）。受け口の上限（48000）より少し小さくしておく
var DATA={};       // 取りに行って受け取った画像（番号 → 画像のデータ）
function find(k){for(var i=0;i<P.length;i++)if(P[i].k===k)return P[i];return null}
function art(p){return '<svg viewBox="0 0 160 90" role="img" aria-label="'+p.t+'"><rect width="160" height="90" fill="'+p.bg+'"/><g transform="translate(47 12) scale(2.75)" fill="none" stroke="'+p.fg+'" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+p.d+'"/></g></svg>'}
// 画像の入れもの（横16：たて9）を作る。画像がないときは null を返す
function node(cover,id,cls){
  if(!cover)return null;
  var e=document.createElement('div');e.className='cover'+(cls?' '+cls:'');
  if(cover.indexOf('p:')===0){var p=find(cover.slice(2));if(!p)return null;e.innerHTML=art(p);return e}
  var im=document.createElement('img');im.alt='';
  if(cover.indexOf('data:image/jpeg;base64,')===0)im.src=cover;
  else if(DATA[id])im.src=DATA[id];
  else e.dataset.cid=id;
  e.appendChild(im);return e}
// まだ中身の届いていない画像が、画面にあるか
function need(){return !!document.querySelector('.cover[data-cid]')}
// 受け取った画像を、画面の入れものに入れる
function fill(map){if(!map)return;for(var k in map)if(Object.prototype.hasOwnProperty.call(map,k)&&/^data:image\/jpeg;base64,/.test(map[k]))DATA[k]=map[k];
  Array.prototype.forEach.call(document.querySelectorAll('.cover[data-cid]'),function(e){var u=DATA[e.dataset.cid];if(u){e.firstChild.src=u;delete e.dataset.cid}})}
// 端末から選んだ画像を、横640×たて360に切りそろえて、小さくする。大きすぎるときは、画質を下げ、それでもだめなら寸法を下げる
function shrink(file){return new Promise(function(ok,ng){
  if(!file||!/^image\//.test(file.type)){ng(new Error('画像のファイルを選んでください。'));return}
  var url=URL.createObjectURL(file),im=new Image();
  im.onerror=function(){URL.revokeObjectURL(url);ng(new Error('この画像は読めませんでした。別の画像を選んでください。'))};
  im.onload=function(){URL.revokeObjectURL(url);
    var sizes=[[640,360],[480,270],[320,180]],qs=[0.8,0.65,0.5,0.4];
    for(var s=0;s<sizes.length;s++){var w=sizes[s][0],h=sizes[s][1],c=document.createElement('canvas');c.width=w;c.height=h;
      var g=c.getContext('2d'),r=Math.max(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*r,dh=im.naturalHeight*r;
      g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(im,(w-dw)/2,(h-dh)/2,dw,dh);
      for(var q=0;q<qs.length;q++){var d=c.toDataURL('image/jpeg',qs[q]);if(d.length<=LIMIT){ok(d);return}}}
    ng(new Error('画像を小さくできませんでした。別の画像を選んでください。'))};
  im.src=url})}
// 運営画面の、画像を選ぶ欄。選んだ結果は state[key] に入る
//   undefined＝変えない（直すときに、いまの画像のまま）　'none'＝画像なし　'p:名前'＝用意した絵　'data:…'＝端末から選んだ画像
function field(parent,state,key,now,nowId){
  var w=document.createElement('div');w.className='cvf';
  var lab=document.createElement('div');lab.className='cvlab';lab.textContent='画像（なくてもよい）';w.appendChild(lab);
  var view=document.createElement('div');view.className='cvview';w.appendChild(view);
  var msg=document.createElement('small');msg.className='cvmsg';
  function show(){view.textContent='';var v=state[key];var cur=v===undefined?now:(v==='none'?'':v);var n=node(cur,nowId,'banner');
    if(n)view.appendChild(n);else{var e=document.createElement('div');e.className='cover banner empty';e.textContent='画像なし';view.appendChild(e)}
    Array.prototype.forEach.call(w.querySelectorAll('.cvp'),function(b){b.setAttribute('aria-pressed',String(cur==='p:'+b.dataset.k))});
    if(need()&&state.fetch)state.fetch()}
  var row=document.createElement('div');row.className='cvrow';
  var fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.className='hide';fi.setAttribute('aria-label','画像のファイル');
  var pick=document.createElement('button');pick.type='button';pick.className='act quiet';pick.textContent='端末の画像を選ぶ';pick.onclick=function(){fi.click()};
  fi.onchange=function(){var f=fi.files&&fi.files[0];fi.value='';if(!f)return;msg.textContent='画像を小さくしています…';
    shrink(f).then(function(d){state[key]=d;msg.textContent='';show()}).catch(function(e){msg.textContent=e.message})};
  var none=document.createElement('button');none.type='button';none.className='act quiet';none.textContent='画像なしにする';none.onclick=function(){state[key]='none';msg.textContent='';show()};
  row.appendChild(pick);row.appendChild(none);row.appendChild(fi);w.appendChild(row);
  var pl=document.createElement('div');pl.className='cvlab sub';pl.textContent='用意した絵から選ぶ';w.appendChild(pl);
  var grid=document.createElement('div');grid.className='cvgrid';
  P.forEach(function(p){var b=document.createElement('button');b.type='button';b.className='cvp';b.dataset.k=p.k;b.title=p.t;b.setAttribute('aria-label',p.t);b.setAttribute('aria-pressed','false');b.innerHTML=art(p);
    b.onclick=function(){state[key]='p:'+p.k;msg.textContent='';show()};grid.appendChild(b)});
  w.appendChild(grid);w.appendChild(msg);
  var note=document.createElement('small');note.className='cvnote';note.textContent='画像は、予約のページで全員に見えます。人の顔が写った写真や、名前が読める写真は、使わないでください。';w.appendChild(note);
  parent.appendChild(w);show();return w}
window.YumeCover={node:node,need:need,fill:fill,field:field,presets:P};
})();
