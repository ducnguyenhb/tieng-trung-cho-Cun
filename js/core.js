/* Dữ liệu, lưu trữ, lịch ôn, từ điển. Không đụng tới giao diện. */
'use strict';
const KEY='hoc-tieng-trung.v1',DAY=864e5;
const D=Object.assign({words:[],chars:{},questions:[],readings:[],writing:[],speaking:[],meta:{},strokes:{},strokeIx:{}},window.DATA||{});
/* mỗi cấp HSK là một bậc riêng; bậc 7 là HSK 7–9 vì kỳ thi gộp ba cấp này */
const LV=[null,
 {n:'HSK 1',h:'Mới bắt đầu',s:'HSK 1',hsk:[1],py:'luôn hiện',z:'我喜欢喝茶。',p:'Wǒ xǐhuan hē chá.',v:'Tôi thích uống trà.'},
 {n:'HSK 2',h:'Câu ngắn thường ngày',s:'HSK 2',hsk:[2],py:'hiện ở từ mới',z:'今天比昨天冷，你多穿一点儿。',p:'Jīntiān bǐ zuótiān lěng, nǐ duō chuān yìdiǎnr.',v:'Hôm nay lạnh hơn hôm qua, bạn mặc thêm vào nhé.'},
 {n:'HSK 3',h:'Hội thoại đời thường',s:'HSK 3',hsk:[3],py:'hiện ở từ mới',z:'因为下雨，所以我没去跑步。',p:'Yīnwèi xiàyǔ, suǒyǐ wǒ méi qù pǎobù.',v:'Vì trời mưa nên tôi không đi chạy bộ.'},
 {n:'HSK 4',h:'Nêu ý kiến, kể chuyện',s:'HSK 4',hsk:[4],py:'chạm để xem',z:'他虽然很忙，但是一直坚持锻炼身体。',p:'',v:'Anh ấy tuy rất bận nhưng vẫn luôn kiên trì rèn luyện sức khỏe.'},
 {n:'HSK 5',h:'Bài đọc dài, viết đoạn văn',s:'HSK 5',hsk:[5],py:'chạm để xem',z:'随着手机的普及，写信的人越来越少了。',p:'',v:'Điện thoại ngày càng phổ biến, người viết thư ngày càng ít.'},
 {n:'HSK 6',h:'Tin tức, công việc, nghị luận',s:'HSK 6',hsk:[6],py:'chạm để xem',z:'做决定之前，应该先权衡利弊。',p:'',v:'Trước khi quyết định, nên cân nhắc lợi hại.'},
 {n:'HSK 7–9',h:'Tài liệu thật, văn viết',s:'HSK 7–9',hsk:[7],py:'chạm để xem',z:'与其怨天尤人，不如脚踏实地。',p:'',v:'Thay vì oán trời trách người, chi bằng làm việc thiết thực.'}];
const NPD=15;
const CAUSE=[['Không nhận ra mặt chữ','Chữ khó của câu này đã vào phần luyện mặt chữ.'],['Nhầm với chữ giống','Chữ khó của câu này đã vào phần luyện mặt chữ, kèm chữ dễ nhầm.'],['Đọc được nhưng không biết nghĩa','Từ khóa của câu này đã vào lịch ôn.'],['Không hiểu ngữ pháp hoặc ý câu','Những đề tới sẽ ưu tiên câu cùng dạng.'],['Hết giờ hoặc đọc ẩu','Những đề tới sẽ ưu tiên câu cùng dạng để bạn luyện với đồng hồ.']];

/* ---- trạng thái ---- */
const blank=()=>({v:1,profile:null,opts:{pinyin:'auto',size:22,voice:''},cards:{},known:{},skill:{},qs:{},charq:{},kind:{},log:[],exams:[],days:{},drafts:{},reports:[],custom:[],run:null,last:null});
/* bản cũ có 5 mức gộp; đổi sang cấp HSK cao nhất của mức đó, các phần khác giữ nguyên */
function upgrade(s){const p=s.profile;if(p&&!p.sc){p.lv=({1:1,2:3,3:5,4:6,5:7})[p.lv]||5;p.sc=2}if(p&&!p.npd)p.npd=NPD;return s}
let S=load();
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));return s&&s.v===1?upgrade(Object.assign(blank(),s)):blank()}catch(e){return blank()}}
let saveFailed=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));saveFailed=false}catch(e){saveFailed=true;if(window.toast)toast('Trình duyệt không lưu được dữ liệu. Hãy tải bản sao lưu trong Cài đặt.')}}
function validBackup(o){return !!o&&o.v===1&&typeof o.cards==='object'&&o.cards!==null&&Array.isArray(o.log)&&(o.profile===null||(!!o.profile&&!!LV[o.profile.lv]))}

/* ---- tiện ích ---- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dk=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dvn=k=>k.split('-').reverse().join('/');
const daysTo=k=>{const [y,m,d]=k.split('-').map(Number),n=new Date();return Math.round((Date.UTC(y,m-1,d)-Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))/DAY)};
const endOfDay=()=>{const d=new Date();d.setHours(23,59,59,999);return +d};
const num=n=>Number(n).toLocaleString('vi-VN');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const han=s=>[...String(s||'')].filter(c=>/\p{Script=Han}/u.test(c));
const today=()=>S.days[dk()]||(S.days[dk()]={});

/* ---- từ điển ---- */
let WID=new Map(),WZ=new Map(),MAXW=1;
function reindex(){WID=new Map();WZ=new Map();MAXW=1;for(const w of S.custom.concat(D.words)){WID.set(w.id,w);if(!WZ.has(w.z)){WZ.set(w.z,w);MAXW=Math.max(MAXW,[...w.z].length)}}}
reindex();
const hskNow=()=>LV[S.profile?S.profile.lv:5].hsk;
/* cấp thi: cấp cao nhất của mức; cấu trúc đề lấy từ dữ liệu nếu có */
const exLv=()=>Math.max(...hskNow());
const EXAM={5:{nghe:[35,25],doc:[35,35],viet:[2,40]},6:{nghe:[40,30],doc:[40,40],viet:[2,45]}};
const examOf=()=>((D.meta.exam||{})[exLv()])||EXAM[exLv()]||null;
const examName=()=>'HSK '+(exLv()===7?'7–9':exLv());
const mix=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
/* thứ tự học trộn đều và cố định, để các từ cùng âm đầu không dồn vào một ngày */
let lwK='',lwV=[];
const levelWords=()=>{const h=hskNow(),k=h.join();if(k!==lwK){lwK=k;lwV=D.words.filter(w=>h.includes(w.lv)).sort((a,b)=>a.lv-b.lv||mix(a.id)-mix(b.id))}return lwV};
const lowerWords=()=>{const m=Math.min(...hskNow());return D.words.filter(w=>w.lv<m)};
function segment(t){const a=[...t],r=[];let i=0;while(i<a.length){let hit=null;for(let l=Math.min(MAXW,a.length-i);l>0;l--){const z=a.slice(i,i+l).join('');if(WZ.has(z)){hit=z;i+=l;break}}if(hit)r.push({w:WZ.get(hit),t:hit});else{if(r.length&&!r[r.length-1].w)r[r.length-1].t+=a[i];else r.push({t:a[i]});i++}}return r}
const deburr=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/\s+/g,' ').trim();

/* ---- lịch ôn (FSRS) ---- */
const F=FSRS.fsrs({request_retention:0.9,maximum_interval:365,enable_fuzz:false,enable_short_term:false});
const unpack=c=>({due:new Date(c.due),stability:c.s,difficulty:c.d,elapsed_days:c.e||0,scheduled_days:c.i||0,learning_steps:c.ls||0,reps:c.r||0,lapses:c.l||0,state:c.st||0,last_review:c.lr?new Date(c.lr):undefined});
const pack=c=>({due:+c.due,s:+c.stability.toFixed(3),d:+c.difficulty.toFixed(3),e:c.elapsed_days,i:c.scheduled_days,ls:c.learning_steps,r:c.reps,l:c.lapses,st:c.state,lr:c.last_review?+c.last_review:0});
const cardOf=id=>S.cards[id]?unpack(S.cards[id]):FSRS.createEmptyCard(new Date());
const preview=id=>{const now=new Date(),r=F.repeat(cardOf(id),now);return[1,2,3,4].map(g=>+r[g].card.due-now)};
function grade(id,g){const c=F.next(cardOf(id),new Date(),g).card;S.cards[id]=pack(c);delete S.known[id];S.log.push([Date.now(),'r',id,g]);const day=today();day.rev=(day.rev||0)+1;save();return S.cards[id]}
function addCard(id,due=Date.now()){if(!S.cards[id]){S.cards[id]=pack(FSRS.createEmptyCard(new Date(due)));S.cards[id].add=1;return true}return false}
const inDue=ms=>ms<36e5?Math.max(1,Math.round(ms/6e4))+' phút':ms<DAY?Math.round(ms/36e5)+' giờ':Math.round(ms/DAY)+' ngày';
const dueCards=()=>{const e=endOfDay();return Object.keys(S.cards).filter(id=>WID.has(id)&&S.cards[id].due<=e&&S.cards[id].r>0).sort((a,b)=>S.cards[a].due-S.cards[b].due)};
const freshAdded=()=>Object.keys(S.cards).filter(id=>WID.has(id)&&!S.cards[id].r);
/* số từ mới mỗi ngày do người học chọn, mặc định 15 */
const levelLeft=()=>levelWords().filter(w=>!(S.cards[w.id]&&S.cards[w.id].r)&&!S.known[w.id]);
const newPerDay=()=>Math.min(levelLeft().length,(S.profile&&S.profile.npd)||NPD);
/* từ mới của hôm nay: từ vừa thêm từ lỗi hoặc Kho từ đứng trước, rồi tới từ của cấp đang học */
function newQueue(){
 const day=today(),quota=Math.max(0,((S.profile&&S.profile.npd)||NPD)+(day.more||0)-(day.nw||0));
 const add=freshAdded().slice(0,quota);
 return add.concat(levelLeft().filter(w=>!S.cards[w.id]).slice(0,quota-add.length).map(w=>w.id))}
/* phần ôn chỉ gồm thẻ đến hạn, cắt theo số phút; thẻ còn lại chờ hôm sau */
function reviewQueue(cap){
 const day=today(),q=dueCards().slice(0,cap).map(id=>({id,t:'due'}));
 const pr=day.pr||cap<30||q.length>cap/2?[]:shuffle(lowerWords().filter(w=>!S.cards[w.id]&&!S.known[w.id])).slice(0,5).map(w=>({id:w.id,t:'probe'}));
 return q.concat(pr)}
const mature=id=>S.cards[id]&&S.cards[id].r>0&&S.cards[id].i>=7;
function levelStats(){return[[1,'HSK 1'],[2,'HSK 2'],[3,'HSK 3'],[4,'HSK 4'],[5,'HSK 5'],[6,'HSK 6'],[7,'HSK 7–9']].map(([l,n])=>{const ws=D.words.filter(w=>w.lv===l),low=l<Math.min(...hskNow());return{l,n,all:ws.length,ok:ws.filter(w=>S.cards[w.id]?mature(w.id):low||S.known[w.id]).length,low}}).filter(x=>x.all)}

/* ---- kỹ năng: f mặt chữ, s âm, m nghĩa ---- */
function skill(id,k,ok){if(!id)return;const s=S.skill[id]||(S.skill[id]={});const a=s[k]||(s[k]=[0,0]);a[1]++;if(ok)a[0]++}
function skillTotals(){const t={f:[0,0],s:[0,0],m:[0,0]};for(const s of Object.values(S.skill))for(const k in s){t[k][0]+=s[k][0];t[k][1]+=s[k][1]}return t}

/* ---- luyện mặt chữ ---- */
function queueChar(c,src){if(!D.chars[c])return false;const q=S.charq[c]||(S.charq[c]={n:0,ok:0});q.src=src;q.due=Date.now();q.n++;return true}
/* từ mới của hôm nay, gồm từ đã học và từ chưa tới lượt: bước Học từ mới và phần Mặt chữ dùng chung danh sách này */
const todayWords=()=>(today().nl||[]).filter(id=>WID.has(id)).concat(newQueue()).map(id=>WID.get(id));
const wordChars=ws=>[...new Set(ws.flatMap(w=>han(w.z)))].filter(c=>D.chars[c]);
/* chữ cần luyện lại (chữ sai trong đề đứng đầu), không tính chữ của từ mới */
function redoChars(n=5){const e=endOfDay();return Object.keys(S.charq).filter(c=>D.chars[c]&&S.charq[c].due<=e).sort((a,b)=>S.charq[b].n-S.charq[a].n).slice(0,n)}
const charDone=c=>!!S.charq[c]&&S.charq[c].d===dk();
function todayChars(){
 const r=[...new Set(redoChars().concat(wordChars(todayWords())))];if(r.length)return r;
 const h=hskNow();return Object.keys(D.chars).filter(c=>!S.charq[c]&&h.includes(D.chars[c].lv)).sort((a,b)=>mix(a)-mix(b)).slice(0,5)}
function charResult(c,ok){const q=S.charq[c]||(S.charq[c]={n:0,ok:0,src:'HSK'});if(ok){q.d=dk();q.ok++;q.due=Date.now()+[1,3,7,16,35][Math.min(q.ok-1,4)]*DAY}else{delete q.d;q.ok=0;q.n++;q.due=Date.now()}const w=WZ.get(c)||(D.chars[c].words||[]).map(z=>WZ.get(z)).find(Boolean);if(w)skill(w.id,'f',ok);S.log.push([Date.now(),'c',c,ok?1:0])}

/* ---- soạn đề ---- */
const short=w=>w.vi.split(/[;；]/)[0].trim();
const glosses=v=>new Set(v.toLowerCase().replace(/\([^)]*\)/g,'').split(/[;；,]/).map(s=>s.trim()).filter(Boolean));
const overlap=(a,b)=>{const x=glosses(a);for(const g of glosses(b)){if(x.has(g))return true;for(const y of x)if(g.length>3&&y.length>3&&(g.includes(y)||y.includes(g)))return true}return false};
function distract(w,ok,n=3){const same=D.words.filter(x=>x.id!==w.id&&x.z!==w.z&&ok(x)&&!overlap(x.vi,w.vi)&&x.p!==w.p);const len=[...w.z].length;const share=same.filter(x=>[...x.z].some(c=>w.z.includes(c)));const near=same.filter(x=>x.lv===w.lv&&[...x.z].length===len);const seen=new Set([short(w)]),out=[];for(const x of shuffle(share).slice(0,2).concat(shuffle(near),shuffle(same))){if(out.length>=n)break;if(seen.has(short(x))||out.some(y=>y.z===x.z))continue;seen.add(short(x));out.push(x)}return out}
/* câu tự sinh từ từ điển: chỉ hỏi nghĩa và mặt chữ, nên đáp án luôn lấy thẳng từ dữ liệu từ */
function genQ(w,type){
 const ds=distract(w,x=>x.vi);if(ds.length<3)return null;const all=shuffle([w,...ds]);const ans=all.indexOf(w);
 const why=all.map(x=>`${x.z} (${x.p}): ${x.vi}`);const base={id:'g:'+type+':'+w.id,gen:type,lv:w.lv,part:'doc',ans,why,words:[w.z],chars:han(w.z),wid:w.id};
 if(type==='m')return{...base,kind:'Nghĩa của từ',big:w.z,q:'Từ này nghĩa là gì?',qvi:1,opts:all.map(short),optVi:1};
 return{...base,kind:'Nhận mặt chữ',q:`Chọn từ có nghĩa: ${short(w)}`,qvi:1,opts:all.map(x=>x.z)}}
function rebuild(id){if(!id.startsWith('g:'))return D.questions.find(q=>q.id===id)||null;const w=WID.get(id.slice(4));return w?genQ(w,id[2]):null}
function dueRedo(){const e=endOfDay();return Object.keys(S.qs).filter(i=>S.qs[i].open&&S.qs[i].due<=e).sort((a,b)=>S.qs[a].due-S.qs[b].due)}
function pickDaily(n){
 const h=hskNow(),out=[],has=new Set(),push=q=>{if(q&&!has.has(q.id)&&out.length<n){has.add(q.id);out.push(q)}};
 dueRedo().slice(0,Math.ceil(n/3)).forEach(i=>push(rebuild(i)));
 const seen=q=>S.qs[q.id]?S.qs[q.id].n:0;
 /* lấy trọn từng nhóm câu chung một bài; ưu tiên câu ngoài bộ thi thử, rồi tới dạng hay sai */
 const gs=new Map();for(const q of D.questions)if(h.includes(q.lv)&&(q.part==='doc'||hasVoice())){const k=q.group||q.id;gs.has(k)?gs.get(k).push(q):gs.set(k,[q])}
 const pool=shuffle([...gs.values()].filter(g=>g.every(q=>!seen(q)))).sort((a,b)=>!!a[0].mock-!!b[0].mock||(S.kind[b[0].kind]||0)-(S.kind[a[0].kind]||0));
 const cap=Math.ceil(n*.75);for(const g of pool)if(out.length+g.length<=cap)g.forEach(push);
 const lw=levelWords(),weak=lw.filter(w=>S.cards[w.id]),fresh=lw.filter(w=>!S.cards[w.id]);
 let t=0;for(const w of shuffle(weak).slice(0,n).concat(shuffle(fresh).slice(0,n*2))){if(out.length>=n)break;push(genQ(w,t++%2?'m':'f'))}
 return out}
/* chấm một lượt làm bài */
function settle(items,ans){
 const wrong=[];items.forEach((q,i)=>{const ok=ans[i]===q.ans;const r=S.qs[q.id]||(S.qs[q.id]={n:0,w:0,okd:[]});r.n++;const k=dk();
  if(ok){if(r.open){const last=r.okd[r.okd.length-1];if(!last||daysTo(last)<=-3)r.okd.push(k);if(r.okd.length>=2)r.open=0;r.due=Date.now()+3*DAY}}
  else{r.w++;r.open=1;r.okd=[];r.due=Date.now()+3*DAY;wrong.push(i)}
  if(q.wid)skill(q.wid,q.gen==='f'?'f':'m',ok);else for(const z of q.words||[]){const w=WZ.get(z);if(w&&ok)skill(w.id,'m',true)}
  S.log.push([Date.now(),'q',q.id,ans[i]??-1,ok?1:0])});return wrong}
function setCause(q,c){
 const r=S.qs[q.id];if(!r)return'';const first=r.c!==c;r.c=c;r.ct=Date.now();let msg=CAUSE[c][1];
 if(c<2){const cs=(q.chars&&q.chars.length?q.chars:han((q.words||[]).join(''))).filter(x=>D.chars[x]);if(first)cs.forEach(x=>queueChar(x,'đề'));if(!cs.length)msg='Câu này chưa có thẻ chữ trong bộ dữ liệu. Từ khóa của câu được đưa vào lịch ôn.';}
 if(c===2||(c<2&&msg.startsWith('Câu')))(q.words||[]).forEach(z=>{const w=WZ.get(z);if(w)addCard(w.id)});
 if(c>2&&first)S.kind[q.kind]=(S.kind[q.kind]||0)+1;
 S.log.push([Date.now(),'e',q.id,c]);save();return msg}
/* ghép buổi học theo số phút */
function plan(min){min=min||(S.profile?S.profile.min:30);const n=Math.max(2,Math.round(((S.profile&&S.profile.npd)||NPD)/3));
 // m: phút cho đề ngắn, chữa đề, chữ từ lỗi, ôn thẻ, bài đọc; n: phút học từ mới, tính theo 15 từ là 5 phút
 const p={10:{q:3,c:0,r:12,l:0,m:[2,1,0,2]},20:{q:5,c:0,r:35,l:0,m:[4,4,0,7]},30:{q:8,c:4,r:50,l:0,m:[6,4,6,9]},45:{q:10,c:5,r:70,l:1,m:[8,6,8,12,6]}};for(const k in p)p[k].n=n;return p[min]||p[30]}
const todayMin=()=>today().min||(S.profile?S.profile.min:30);

/* ---- giọng đọc ---- */
let VO=[];function loadVoices(){try{VO=speechSynthesis.getVoices().filter(v=>/^(zh|cmn)/i.test(v.lang)&&!/HK|yue/i.test(v.lang))}catch(e){VO=[]}}
if('speechSynthesis'in window){loadVoices();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',()=>{loadVoices();window.onVoices&&onVoices()})}
const hasVoice=()=>VO.length>0;let spk=0;
function hush(){spk++;if(au){au.onerror=null;au.pause();au=null}if('speechSynthesis'in window)speechSynthesis.cancel()}
/* nét viết nằm trong nhiều tệp nhỏ, chỉ tải tệp có chữ đang luyện */
const strokeJobs={};
function loadStroke(c){if(D.strokes[c])return Promise.resolve(D.strokes[c]);const n=D.strokeIx[c];if(n==null)return Promise.resolve(null);
 return(strokeJobs[n]||(strokeJobs[n]=new Promise(r=>{const s=document.createElement('script');s.src='data/strokes/'+n+'.js';s.onload=r;s.onerror=()=>{delete strokeJobs[n];r()};document.head.append(s)}))).then(()=>D.strokes[c]||null)}
/* câu ví dụ: phát bản ghi âm khi có mạng, không được thì dùng giọng của máy */
const AUD='https://raw.githubusercontent.com/no7z/hsk-sentences-audio/main/dist/';let au=null;
function sayEx(text,file){hush();if(!file||navigator.onLine===false)return speak(text);const me=spk;au=new Audio(AUD+file);const fb=()=>{if(me===spk)speak(text).then(ok=>{if(!ok&&!hasVoice()&&window.toast)toast('Chưa phát được. Kiểm tra mạng hoặc cài giọng tiếng Trung.')})};au.onerror=fb;au.play().catch(e=>{if(e.name!=='AbortError'&&!au.error)fb()})}
function speak(text,rate=.95){hush();if(!hasVoice())return Promise.resolve(false);const me=spk,v=VO.find(x=>x.voiceURI===S.opts.voice)||VO.find(x=>/CN/i.test(x.lang))||VO[0];
 const parts=text.split(/\n+/).flatMap(l=>{const m=l.match(/^\s*(男|女|[A-Z])\s*[:：]/);const t=m?l.slice(m[0].length):l;return(t.match(/[^。！？；]+[。！？；]?/g)||[]).map(s=>({s,pitch:m&&m[1]==='男'?.75:1.05}))}).filter(x=>x.s.trim());
 return new Promise(res=>{let i=0;const next=()=>{if(me!==spk)return res(false);if(i>=parts.length)return res(true);const u=new SpeechSynthesisUtterance(parts[i].s);u.lang=v.lang;u.voice=v;u.rate=rate;u.pitch=parts[i].pitch;i++;u.onend=next;u.onerror=()=>res(false);speechSynthesis.speak(u)};next()})}
