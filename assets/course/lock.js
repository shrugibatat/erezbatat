/* Password screen for locked course pages. Decrypts window.COURSE_LOCKED in the browser, then loads course.js. */
(function(){
var Lk=window.COURSE_LOCKED,root=document.getElementById("kc"),K="lock:"+Lk.id;
function u8(b){return Uint8Array.from(atob(b),function(c){return c.charCodeAt(0)})}
function b64(a){return btoa(String.fromCharCode.apply(null,new Uint8Array(a)))}
function open(json){window.COURSE=JSON.parse(json);var s=document.createElement("script");s.src=Lk.js||"/assets/course/course.js";document.body.appendChild(s)}
function tryKey(raw){return crypto.subtle.importKey("raw",raw,"AES-GCM",false,["decrypt"]).then(function(k){return crypto.subtle.decrypt({name:"AES-GCM",iv:u8(Lk.iv)},k,u8(Lk.ct))}).then(function(p){return new TextDecoder().decode(p)})}
function derive(pw){return crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveBits"]).then(function(b){return crypto.subtle.deriveBits({name:"PBKDF2",salt:u8(Lk.salt),iterations:Lk.iter,hash:"SHA-256"},b,256)})}
function form(){root.innerHTML='<div class="lockbox"><div class="lk-ic">🔒</div><h1>'+Lk.title.replace(/[<>&]/g,"")+'</h1><p>העמוד הזה מיועד לתלמידי הקורס. הקלידו את הסיסמה שקיבלתם (בדקו בתיאור קבוצת הוואטסאפ של הקורס).</p><form id="lkf"><input id="lkp" type="password" autocomplete="current-password" placeholder="סיסמה" required><label class="lk-rm"><input type="checkbox" id="lkr" checked> לזכור אותי במכשיר הזה</label><button class="b pri" type="submit">כניסה</button><div id="lke" class="lk-err" hidden>הסיסמה לא נכונה. נסו שוב.</div></form><p class="lk-help">לא קיבלתם סיסמה? כתבו לארז בוואטסאפ.</p></div>';
document.getElementById("lkf").onsubmit=function(e){e.preventDefault();var btn=this.querySelector("button");btn.disabled=true;btn.textContent="פותח…";
derive(document.getElementById("lkp").value).then(function(raw){return tryKey(raw).then(function(j){if(document.getElementById("lkr").checked){try{localStorage.setItem(K,b64(raw))}catch(e){}}root.innerHTML="";open(j)})}).catch(function(){btn.disabled=false;btn.textContent="כניסה";document.getElementById("lke").hidden=false;document.getElementById("lkp").select()})}}
var saved=null;try{saved=localStorage.getItem(K)}catch(e){}
if(saved){tryKey(u8(saved)).then(open).catch(function(){try{localStorage.removeItem(K)}catch(e){}form()})}else form();
})();
