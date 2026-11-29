// 文の終わり（。）で改行する。説明文や知らせを、1文ずつの行にして読みやすくする。
// あとから画面に出た文（受け口からの知らせなど）にも効くように、画面の書きかわりを見張る。
// 改行しない所：かっこ（「」（）など）の中、文の最後、すぐあとが改行のとき、入力欄・ボタン・選択肢・data-nobr をつけた所。
(function(){
'use strict';
var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,OPTION:1,SELECT:1,INPUT:1,BUTTON:1,TITLE:1,NOSCRIPT:1,CODE:1,PRE:1,SVG:1};
var OPEN='（「『【［(', CLOSE='）」』】］)';
function skipped(n){for(var p=n.parentNode;p&&p.nodeType===1;p=p.parentNode){if(SKIP[p.nodeName.toUpperCase()]||p.hasAttribute('data-nobr'))return true}return false}
// 文を「。」で分ける。分けなくてよいときは null
function split(t){var out=[],depth=0,start=0;
  for(var i=0;i<t.length;i++){var c=t.charAt(i);
    if(OPEN.indexOf(c)>=0)depth++;
    else if(CLOSE.indexOf(c)>=0){if(depth>0)depth--}
    else if(c==='。'&&depth===0){var rest=t.slice(i+1);if(!/\S/.test(rest))break;if(/^\s*[\n\r]/.test(rest))continue;
      out.push(t.slice(start,i+1));start=i+1;while(start<t.length&&/[ 　]/.test(t.charAt(start)))start++}}
  if(!out.length)return null;out.push(t.slice(start));return out}
// 部品の終わりが「。」で、すぐあとに同じ行の続き（文字や、太字などの部品）があるときも、改行を入れる
var INLINE={B:1,STRONG:1,EM:1,I:1,SPAN:1,A:1,SMALL:1,CODE:0};
function depthOf(t){var d=0;for(var i=0;i<t.length;i++){var c=t.charAt(i);if(OPEN.indexOf(c)>=0)d++;else if(CLOSE.indexOf(c)>=0&&d>0)d--}return d}
function tail(n){if(!n||!n.parentNode||!/。[ 　]*$/.test(n.nodeValue)||depthOf(n.nodeValue)>0)return;var s=n.nextSibling;
  while(s&&s.nodeType===3&&!/\S/.test(s.nodeValue))s=s.nextSibling;if(!s)return;
  if(s.nodeType===1&&(s.nodeName.toUpperCase()==='BR'||!INLINE[s.nodeName.toUpperCase()]))return;
  if(s.nodeType===3&&/^[ 　]*[\n\r]/.test(s.nodeValue))return;
  n.parentNode.insertBefore(document.createElement('br'),n.nextSibling)}
function fixText(n){if(!n.parentNode||!n.nodeValue||n.nodeValue.indexOf('。')<0||skipped(n))return;var segs=split(n.nodeValue);if(!segs){tail(n);return}
  var f=document.createDocumentFragment(),last=null;segs.forEach(function(s,i){if(i)f.appendChild(document.createElement('br'));last=document.createTextNode(s);f.appendChild(last)});
  n.parentNode.replaceChild(f,n);tail(last)}
function fix(root){if(!root)return;if(root.nodeType===3){fixText(root);return}if(root.nodeType!==1||SKIP[root.nodeName.toUpperCase()])return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),list=[],x;while((x=w.nextNode()))if(x.nodeValue.indexOf('。')>=0)list.push(x);list.forEach(fixText)}
function start(){fix(document.body);
  new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')fixText(m.target);else Array.prototype.forEach.call(m.addedNodes,fix)})})
    .observe(document.body,{childList:true,subtree:true,characterData:true})}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
window.YumeBreak={split:split};
})();
