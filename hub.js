/* Shared family-hub state: kids, assignments, PIN and play log. Lives in this browser's localStorage. */
(function(){
'use strict';
var KEY='hub.v1';
function defaults(){return{v:1,pin:null,kids:[
  {id:'vinny',name:'Vinny',emoji:'🦊',color:'#E8742E',speak:false,games:['tales','rollbots','kingswall','kingdoms','ashvale','snortwood','glorp','rocket','echo','lumen','summit']},
  {id:'luca',name:'Luca',emoji:'🐆',color:'#2FA35A',speak:true,games:['tales','pet','rollbots','racer','kingswall','blocks','glorp','rocket']},
  {id:'jack',name:'Jack',emoji:'🐺',color:'#3E7CD6',speak:false,games:['tales','rollbots','kingswall','kingdoms','ashvale','snortwood','glorp','rocket','echo','lumen','summit']},
  TESTER()
 ],log:{},kwAdded:1,bAdded:1,leopard:1,racer:1,rbAdded:1,petAdded:1,ttAdded:1}}
/* B's own tab: every game, locked with the grown-up PIN, never counted in the kids' numbers */
function TESTER(){return{id:'uncle-b',name:'B',emoji:'👑',color:'#7C5CFF',speak:false,tester:true,games:[]}}
var mem=null;
function load(){if(mem)return mem;try{var s=localStorage.getItem(KEY);if(s){var d=JSON.parse(s);if(d&&Array.isArray(d.kids)){d.log=d.log||{};d.kids.forEach(function(k){var i=k.games.indexOf('letters');if(i>=0)k.games[i]='blocks';if(!d.kwAdded&&k.games.indexOf('kingswall')<0)k.games.unshift('kingswall')});d.kwAdded=1;if(!d.ttAdded){d.kids.forEach(function(k){if(!k.tester&&k.games.indexOf('tales')<0)k.games.unshift('tales')});d.ttAdded=1}if(!d.petAdded){d.kids.forEach(function(k){if(k.id==='luca'&&k.games.indexOf('pet')<0)k.games.unshift('pet')});d.petAdded=1}if(!d.rbAdded){d.kids.forEach(function(k){if(!k.tester&&k.games.indexOf('rollbots')<0)k.games.unshift('rollbots')});d.rbAdded=1}if(!d.racer){d.kids.forEach(function(k){if(k.id==='luca'&&k.games.indexOf('racer')<0)k.games.unshift('racer')});d.racer=1}if(!d.leopard){d.kids.forEach(function(k){if(k.id==='luca'&&k.emoji==='🐸')k.emoji='🐆'});d.leopard=1}if(!d.bAdded){if(!d.kids.some(function(k){return k.tester}))d.kids.push(TESTER());d.bAdded=1}mem=d;return d}}}catch(e){}mem=defaults();return mem}
function kw(k){if(!k.kw&&window.KW)k.kw=window.KW.defaults(k.id);return k.kw}
/* The play log is written by whichever page is open (play.html adds time every 15 s). A page that loaded
   earlier (a hub tab left open, or one restored by the Back button) must never save its old copy of the
   log over newer time, so the log is always re-read from storage before anything is written. */
function freshLog(){try{var s=localStorage.getItem(KEY);if(s){var d=JSON.parse(s);if(d&&d.log&&typeof d.log==='object')return d.log}}catch(e){}return null}
function syncLog(){if(mem){var L=freshLog();if(L)mem.log=L}}
function write(){try{localStorage.setItem(KEY,JSON.stringify(mem))}catch(e){}}
function save(){syncLog();write()}
try{window.addEventListener('storage',function(e){if(e.key===KEY||e.key===null)syncLog()});window.addEventListener('pageshow',function(e){if(e.persisted)syncLog()})}catch(e){}
function gamesOf(k){return k&&k.tester?(window.CATALOG||[]).filter(function(g){return!g.soon}).map(function(g){return g.id}):(k?k.games:[])}
function kid(id){return load().kids.find(function(k){return k.id===id})||null}
function game(id){return (window.CATALOG||[]).find(function(g){return g.id===id})||null}
function today(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function logOf(k,g){load();syncLog();var L=mem.log;L[k]=L[k]||{};L[k][g]=L[k][g]||{first:Date.now(),last:0,sec:0,days:{}};return L[k][g]}
function addTime(k,g,sec){var e=logOf(k,g);e.last=Date.now();e.sec+=sec;var t=today();e.days[t]=(e.days[t]||0)+sec;
  var ks=Object.keys(e.days).sort();while(ks.length>90)delete e.days[ks.shift()];write()}
function touch(k,g){var e=logOf(k,g);e.last=Date.now();write()}
function weekSec(e){if(!e)return 0;var n=0,now=new Date();for(var i=0;i<7;i++){var d=new Date(now);d.setDate(now.getDate()-i);n+=e.days[today(d)]||0}return n}
/* Read a game's own save for one kid and pull out answered / correct counts by subject. */
var SUBJ={ma:'Math',rd:'Reading',gr:'Grammar',sp:'Spelling'};
function gameSave(k,g){var key=(window.SAVEKEYS||{})[g];if(!key)return null;try{var s=localStorage.getItem('kid.'+k+'::'+key);return s?JSON.parse(s):null}catch(e){return null}}
function progress(k,g){var D=gameSave(k,g);if(!D)return null;var out=[];
  Object.keys(SUBJ).forEach(function(p){var E=D[p];if(E&&typeof E.q==='number'&&E.q>0)out.push({s:SUBJ[p],q:E.q,ok:E.ok||0})});
  if(g==='rocket'&&D.stats&&D.stats.q)out.push({s:'Math',q:D.stats.q,ok:D.stats.correct||0});
  if(g==='echo'&&D.stats&&D.stats.words)out.push({s:'Spelling',q:D.stats.words,ok:D.stats.correct||0});
  if(g==='lumen'&&D.stats){var q=0,ok=0;['sum','mult','pattern','word'].forEach(function(x){var a=D.stats[x];if(Array.isArray(a)){ok+=a[0]||0;q+=(a[0]||0)+(a[1]||0)}});if(q)out.push({s:'Math',q:q,ok:ok})}
  if(g==='tales'&&D.q)out.push({s:'Mixed',q:D.q,ok:D.ok||0});
  if(g==='pet'&&D.q)out.push({s:'Reading',q:D.q,ok:D.ok||0});
  if(g==='rollbots'&&D.q)out.push({s:'Math',q:D.q,ok:D.ok||0});
  if(g==='summit'&&D.totalAnswered)out.push({s:'Mixed',q:D.totalAnswered,ok:D.totalCorrect||0});
  return{name:D.name||'',subjects:out}}
function wipe(k,g){var key=(window.SAVEKEYS||{})[g];if(key)try{var P='kid.'+k+'::',base=key.split('.')[0]+'.',rm=[];for(var i=0;i<localStorage.length;i++){var x=localStorage.key(i);if(x&&x.indexOf(P)===0&&x.slice(P.length).indexOf(base)===0)rm.push(x)}rm.push(P+'__gs.'+g);rm.forEach(function(x){localStorage.removeItem(x)})}catch(e){}load();syncLog();var L=mem.log;if(L[k])delete L[k][g];write()}
function wipeKid(k){try{var rm=[];for(var i=0;i<localStorage.length;i++){var x=localStorage.key(i);if(x&&x.indexOf('kid.'+k+'::')===0)rm.push(x)}rm.forEach(function(x){localStorage.removeItem(x)})}catch(e){}load();syncLog();delete mem.log[k];write()}
/* Speech for kids who can't read yet. */
var voice=null;
function pickVoice(){try{var vs=speechSynthesis.getVoices().filter(function(v){return/^en[-_]/i.test(v.lang)});voice=vs.find(function(v){return/samantha|google us english|aria|jenny|allison|ava/i.test(v.name)})||vs.find(function(v){return/en[-_]us/i.test(v.lang)})||vs[0]||null}catch(e){}}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function say(t){try{if(!('speechSynthesis' in window))return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.rate=.9;u.pitch=1.1;if(voice){u.voice=voice;u.lang=voice.lang}else u.lang='en-US';speechSynthesis.speak(u)}catch(e){}}
function fmtDur(sec){sec=Math.round(sec||0);if(sec<60)return sec?'<1 min':'0 min';var m=Math.round(sec/60);if(m<60)return m+' min';var h=Math.floor(m/60);return h+' h '+(m%60)+' min'}
function ago(ts){if(!ts)return'Never';var s=(Date.now()-ts)/1000;if(s<90)return'Just now';if(s<3600)return Math.round(s/60)+' min ago';if(s<86400)return Math.round(s/3600)+' h ago';var d=Math.round(s/86400);return d===1?'Yesterday':d+' days ago'}
window.HUB={gamesOf:gamesOf,kw:kw,load:load,save:save,kid:kid,game:game,logOf:logOf,addTime:addTime,touch:touch,weekSec:weekSec,progress:progress,wipe:wipe,wipeKid:wipeKid,say:say,fmtDur:fmtDur,ago:ago,reset:function(){mem=defaults();write()}};
})();
