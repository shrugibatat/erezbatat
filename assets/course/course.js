/* Shared course player (erezbatat.com). Each page sets window.COURSE before loading this file.
   COURSE = {id, title, intro, trust, files:[[label,url]], keys:[videoIds...], groups:[{n,t,s,desc,v:[[id,title,dur]],audio:[[label,url]],links:[[label,url]]}]}
   OPENING RULE (all course pages, Dec 9 2026): ?N (or ?lesson=N) opens lesson N; else a #videoId; else the last video watched on this device, or the one after it if that one is marked watched (90%+ or checked); else the first video.
   SYNC KEYS: a new video can go ANYWHERE in groups, but its id must ALSO be appended at the END of keys. Never reorder or delete keys. */
(function(){
var C=window.COURSE,G=C.groups,KEYS=C.keys,root=document.getElementById("kc");
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
root.innerHTML='<div class="hd"><h1>'+esc(C.title)+'</h1><p>'+esc(C.intro||"כל השיעורים במקום אחד. בוחרים שיעור בתפריט, והסרטונים שלו מתנגנים כאן לפי הסדר.")+'</p></div>'+
'<div class="trust">'+esc(C.trust||"הקורס עובד בשיטת האמון: נא לא לשתף את הקישור לעמוד הזה עם אנשים מחוץ לבית שלכם. תודה!")+'</div>'+
(C.files&&C.files.length?'<div class="files">'+C.files.map(function(f){return '<a href="'+esc(f[1])+'"'+(f[1].charAt(0)==="/"?"":' target="_blank" rel="noopener"')+'>📄 '+esc(f[0])+'</a>'}).join("")+'</div>':"")+
'<div class="wrap"><nav id="kcnav" aria-label="שיעורי הקורס"><div class="prog"><span id="kcpt"></span><div class="bar"><i id="kcbar"></i></div><button class="sync" id="kcsy">📱 להמשיך במכשיר אחר</button><div class="sp" id="kcsp">כדי להמשיך מאותה נקודה בנייד או במחשב אחר: שלחו לעצמכם את הלינק האישי שלכם ופתחו אותו במכשיר השני. ההתקדמות תעבור איתו.<div class="row"><a class="b pri" id="kcwa" target="_blank" rel="noopener">שלח לעצמי בוואטסאפ</a><button class="b" id="kccp">העתק לינק</button></div></div></div></nav>'+
'<div class="main"><div id="kcidxp" hidden></div><div id="kcmainp"><div class="player"><div id="kcif"></div><div id="kcalt" class="alt" hidden></div></div><div class="meta"><div class="crumb" id="kccr"></div><h2 id="kcti"></h2>'+
'<div class="ctl"><button class="b" id="kcpr">→ הקודם</button><button class="b pri" id="kcnx">הבא ←</button><label class="mark"><input type="checkbox" id="kcmk"> סמן שצפיתי</label></div>'+
'<div class="parts" id="kcparts"></div><div id="kcextra"></div></div></div></div></div>';
var L=[];G.forEach(function(g,gi){g.v.forEach(function(v,vi){L.push({g:gi,i:vi,id:v[0],t:v[1],d:v[2]})})});
var K=C.id+":",seen={};try{seen=JSON.parse(localStorage.getItem(K+"seen")||"{}")}catch(e){}
var $=function(id){return document.getElementById(id)},nav=$("kcnav"),cur=0,openG={},lastG=-1;
var P=null,want=null;
function load(id,play){want=[id,play];if(!P)return;if(play)P.loadVideoById(id);else P.cueVideoById(id)}
window.onYouTubeIframeAPIReady=function(){P=new YT.Player("kcif",{host:"https://www.youtube-nocookie.com",videoId:want?want[0]:L[0].id,playerVars:{rel:0,modestbranding:1,playsinline:1},events:{onReady:function(){if(want&&want[1])P.playVideo()},onStateChange:function(e){if(e.data===0)markCur()}}})};
function markCur(){var id=L[cur].id;if(!seen[id]){seen[id]=1;save();$("kcmk").checked=true;build();var pc=document.querySelector('#kcparts .pc.cur');if(pc)pc.classList.add("seen")}}
setInterval(function(){try{if(P&&P.getDuration&&P.getPlayerState()===1){var d=P.getDuration(),t=P.getCurrentTime();if(d>0&&t/d>=0.9)markCur()}}catch(e){}},5000);
var tg=document.createElement("script");tg.src="https://www.youtube.com/iframe_api";document.head.appendChild(tg);
function enc(){var h="",b=0;KEYS.forEach(function(id,k){if(seen[id])b|=1<<(k%4);if(k%4===3||k===KEYS.length-1){h+=b.toString(16);b=0}});return h}
function dec(h){for(var i=0;i<h.length;i++){var v=parseInt(h[i],16);for(var j=0;j<4;j++){var k=i*4+j;if(k<KEYS.length&&(v>>j)&1)seen[KEYS[k]]=1}}}
function slink(){return location.origin+location.pathname+"#sync="+enc()+"."+L[cur].id}
function toast(t){var d=document.createElement("div");d.className="toast";d.textContent=t;root.appendChild(d);setTimeout(function(){d.remove()},4000)}
function save(){try{localStorage.setItem(K+"seen",JSON.stringify(seen));localStorage.setItem(K+"last",L[cur].id)}catch(e){}}
function gname(g){return /^\d/.test(g.n)?(C.unit||"שיעור")+" "+g.n+": "+g.t:g.t}
function build(){nav.querySelectorAll(".grp").forEach(function(e){e.remove()});
G.forEach(function(g,gi){var d=document.createElement("div");d.className="grp"+(openG[gi]?" open":"");
var all=g.v.every(function(v){return seen[v[0]]});if(all)d.className+=" done";
var sub=[g.s,g.v.length>1?g.v.length+" סרטונים":g.v[0][2],g.audio&&g.audio.length?(g.audio.length>1?g.audio.length+" מדיטציות":"מדיטציה אחת"):""].filter(Boolean).join(" · ");
var h='<button class="gbtn" aria-expanded="'+(!!openG[gi])+'"><span class="num">'+(all?"✓":esc(g.n))+'</span><span class="gtt">'+esc(gname(g))+'<span class="gsub">'+esc(sub)+'</span></span><span class="chev">‹</span></button><div class="items">';
if(g.v.length>1)L.forEach(function(x,k){if(x.g!==gi)return;h+='<button class="it'+(k===cur&&!idxOn?" cur":"")+(seen[x.id]?" seen":"")+'" data-k="'+k+'"><span class="ck">'+(seen[x.id]?"✓":"")+'</span><span>'+esc(x.t)+'</span><span class="du">'+esc(x.d)+'</span></button>'});
if(g.v.length===1){h=h.replace('<span class="chev">‹</span>','').replace('<div class="items">','<div>');var k1=L.findIndex(function(x){return x.g===gi});if(k1===cur&&!idxOn)d.className+=" cur1"}
d.innerHTML=h+"</div>";d.querySelector(".gbtn").onclick=g.v.length===1?function(){go(L.findIndex(function(x){return x.g===gi}),true)}:function(){var o=!openG[gi];openG={};if(o)openG[gi]=true;build()};
d.querySelectorAll(".it").forEach(function(b){b.onclick=function(){go(+b.dataset.k,true)}});nav.appendChild(d)});
if(C.docsIndex){var di=document.createElement("div");di.className="grp didx"+(idxOn==="all"?" cur1":"");di.innerHTML='<button class="gbtn"><span class="num">📚</span><span class="gtt">אינדקס כל החומרים להורדה<span class="gsub">'+G.reduce(function(a,g){return a+(g.docs?g.docs.length:0)},0)+' קבצים מכל השיעורים</span></span></button>';di.querySelector(".gbtn").onclick=function(){showIdx("all")};nav.appendChild(di)}
var np=G.reduce(function(a,g){return a+(g.docs?g.docs.filter(isPr).length:0)},0);if(C.practiceIndex&&np){var dp=document.createElement("div");dp.className="grp didx dpr"+(idxOn==="pr"?" cur1":"");dp.innerHTML='<button class="gbtn"><span class="num">🧘</span><span class="gtt">רק התרגולים<span class="gsub">'+np+(np>1?' קובצי תרגול':' קובץ תרגול')+'</span></span></button>';dp.querySelector(".gbtn").onclick=function(){showIdx("pr")};nav.appendChild(dp)}
var n=L.filter(function(x){return seen[x.id]}).length;$("kcpt").textContent="צפית ב-"+n+" מתוך "+L.length+" סרטונים";$("kcbar").style.width=(100*n/L.length)+"%"}
function extra(g){var h="";if(g.desc)h+='<p class="desc">'+esc(g.desc)+'</p>'; if(g.note)h+='<p class="note"><b>שימו לב:</b> '+esc(g.note)+'</p>';
if(g.audio&&g.audio.length){h+='<div class="box"><h3>🎧 '+(g.audio.length>1?"המדיטציות של המפגש":"המדיטציה של המפגש")+'</h3>';
g.audio.forEach(function(a){h+='<div class="au"><div class="at"><span>'+esc(a[0])+'</span><a href="'+esc(a[1].replace("raw=1","dl=1"))+'">⬇ הורדה</a></div><audio controls preload="none" src="'+esc(a[1])+'"></audio></div>'});h+='</div>'}
if(g.docs&&g.docs.length){h+='<div class="box"><h3>📄 חומרים להורדה</h3>';g.docs.forEach(function(l){h+='<a class="lk" href="'+esc(l[1])+'" target="_blank" rel="noopener">⬇ '+esc(l[0])+'</a>'});h+='</div>'}
if(g.links&&g.links.length){h+='<div class="box">';g.links.forEach(function(l){h+='<a class="lk" href="'+esc(l[1])+'" target="_blank" rel="noopener">🔗 '+esc(l[0])+'</a>'});h+='</div>'}
$("kcextra").innerHTML=h;
$("kcextra").querySelectorAll("audio").forEach(function(au){au.addEventListener("play",function(){$("kcextra").querySelectorAll("audio").forEach(function(o){if(o!==au)o.pause()});try{P&&P.pauseVideo()}catch(e){}})})}
var idxOn=false;function isPr(l){return l[2]==="p"}
function showIdx(m){idxOn=m;var pr=m==="pr";try{P&&P.pauseVideo()}catch(e){}$("kcmainp").hidden=true;var h='<div class="meta"><div class="crumb">כל השיעורים</div><h2>'+(pr?"רק התרגולים":"אינדקס כל החומרים להורדה")+'</h2></div>';
G.forEach(function(g,gi){var ds=(g.docs||[]).filter(function(l){return !pr||isPr(l)});if(!ds.length)return;h+='<div class="box"><h3>'+esc(gname(g))+(g.s?' <span class="gsub" style="display:inline">· '+esc(g.s)+'</span>':'')+'</h3>';ds.forEach(function(l){h+='<a class="lk" href="'+esc(l[1])+'" target="_blank" rel="noopener">⬇ '+esc(l[0])+'</a>'});h+='<a class="lk" href="#" data-g="'+gi+'">▶ לשיעור</a></div>'});
var p=$("kcidxp");p.innerHTML=h;p.hidden=false;p.querySelectorAll("a[data-g]").forEach(function(a){a.onclick=function(e){e.preventDefault();go(L.findIndex(function(x){return x.g===+a.dataset.g}),false)}});
history.replaceState(null,"",pr?"#practice":"#docs");build();if(window.innerWidth<=900)p.scrollIntoView({behavior:"smooth",block:"start"})}
function go(k,play){if(idxOn){idxOn=false;$("kcidxp").hidden=true;$("kcmainp").hidden=false}cur=k;var x=L[k],g=G[x.g];openG={};openG[x.g]=true;var alt=$("kcalt"),fr=document.querySelector("#kc .player iframe")||$("kcif");
if(/^(img|note):/.test(x.id)){try{P&&P.pauseVideo()}catch(e){}alt.hidden=false;fr.style.display="none";alt.innerHTML=x.id.indexOf("img:")===0?'<img src="'+esc(x.id.slice(4))+'" alt="'+esc(x.t)+'">':'<div class="nt">'+esc(x.id.slice(5))+'</div>';if(!seen[x.id]){seen[x.id]=1}}
else{alt.hidden=true;fr.style.display="";load(x.id,play)}
$("kccr").textContent=g.v.length>1?gname(g)+" · סרטון "+(x.i+1)+" מתוך "+g.v.length:(C.unit||"שיעור")+" "+g.n;$("kcti").textContent=x.t;
$("kcpr").disabled=k===0;$("kcnx").disabled=k===L.length-1;$("kcmk").checked=!!seen[x.id];
var p="";g.v.forEach(function(v,vi){var kk=k-x.i+vi;p+='<button class="pc'+(kk===k?" cur":"")+(seen[v[0]]?" seen":"")+'" data-k="'+kk+'">'+(vi+1)+". "+esc(v[1])+"</button>"});
$("kcparts").innerHTML=g.v.length>1?p:"";$("kcparts").querySelectorAll(".pc").forEach(function(b){b.onclick=function(){go(+b.dataset.k,true)}});
if(x.g!==lastG){extra(g);lastG=x.g}
history.replaceState(null,"","#"+x.id);save();build();
if(play&&window.innerWidth<=900)document.querySelector("#kc .player").scrollIntoView({behavior:"smooth",block:"start"})}
$("kcpr").onclick=function(){go(cur-1,true)};
$("kcnx").onclick=function(){seen[L[cur].id]=1;go(cur+1,true)};
$("kcmk").onchange=function(){if(this.checked)seen[L[cur].id]=1;else delete seen[L[cur].id];save();go(cur,false)};
var h=location.hash.slice(1),last=null,synced=false;try{last=localStorage.getItem(K+"last")}catch(e){}
if(h.indexOf("sync=")===0){var q=h.slice(5).split(".");dec(q[0]);h=q[1]||"";synced=true;try{localStorage.setItem(K+"seen",JSON.stringify(seen))}catch(e){}}
var start=-1,qn=(location.search.match(/^\?(?:lesson=)?(\d+)$/)||[])[1];if(qn){var gq=G.findIndex(function(g){return String(g.n)===qn});if(gq>=0)start=L.findIndex(function(x){return x.g===gq})}if(start<0)start=L.findIndex(function(x){return x.id===h});if(start<0){start=L.findIndex(function(x){return x.id===last});if(start>=0&&seen[L[start].id]&&start<L.length-1)start++}if(start<0)start=0;go(start,false);if(h==="docs"&&C.docsIndex)showIdx();if(synced)toast("ההתקדמות שלך הועברה למכשיר הזה ✓");
$("kcsy").onclick=function(){$("kcsp").classList.toggle("on");$("kcwa").href="https://wa.me/?text="+encodeURIComponent("הלינק האישי שלי לקורס "+C.title.split(":")[0]+" (ממשיך מאיפה שעצרתי): "+slink())};
$("kccp").onclick=function(){var u=slink();(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){toast("הלינק הועתק")},function(){prompt("העתיקו את הלינק:",u)})};
document.addEventListener("click",function(e){var sp=document.getElementById("kcsp");if(sp&&sp.classList.contains("on")&&!e.target.closest("#kcsp")&&!e.target.closest("#kcsy"))sp.classList.remove("on")});document.getElementById("kcwa").addEventListener("click",function(){setTimeout(function(){document.getElementById("kcsp").classList.remove("on")},300)});document.getElementById("kccp").addEventListener("click",function(){setTimeout(function(){document.getElementById("kcsp").classList.remove("on")},300)});
})();
