/* Thành phần giao diện dùng chung và bộ định tuyến */
'use strict';
const IC={today:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',exam:'<path d="M6 3h9l4 4v14H6zM9 13l2 2 4-4"/>',hanzi:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
read:'<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',words:'<rect x="4" y="7" width="13" height="13" rx="3"/><path d="M8 4h9a3 3 0 0 1 3 3v9"/>',prog:'<path d="M5 20v-6M12 20V9M19 20V4"/>',
set:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',ok:'<path d="M5 13l4 4L19 7"/>',no:'<path d="M6 6l12 12M18 6L6 18"/>',back:'<path d="M15 5l-7 7 7 7"/>',go:'<path d="M5 12h14M13 6l6 6-6 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',flag:'<path d="M6 21V4h11l-2 4 2 4H6"/>',play:'<path d="M7 5l12 7-12 7z"/>',snd:'<path d="M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6"/>'};
const ic=(n,s=22,w=2.4)=>`<svg class="i" aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
const C={ye:'#ffd333',pk:'#ffa3c4',sk:'#8fd0ff',mi:'#8ee6b4',or:'#ffb98a',pu:'#cdbcff',wh:'#ffffff'},INK='#1c1a45';
function buddy(ch,c,x=0,y=0,r=0,s=1,face='smile',arms='up'){
 const m={smile:'<path d="M50 104q10 10 20 0"/>',open:`<path d="M49 102h22q-2 14-11 14t-11-14z" fill="${INK}"/>`,wow:`<circle cx="60" cy="107" r="5" fill="${INK}"/>`,wink:'<path d="M50 104q10 10 20 0"/>'}[face];
 const e=`<circle cx="42" cy="96" r="4.500" fill="${INK}" stroke="none"/>`+(face==='wink'?'<path d="M73 96h10"/>':`<circle cx="78" cy="96" r="4.500" fill="${INK}" stroke="none"/>`);
 const a={none:'',up:'<path d="M12 78Q-6 70-8 48M108 78q18-8 20-30"/>',wave:'<path d="M12 82q-16 8-18 24M108 78q20-6 20-32"/>'}[arms];
 return`<g transform="translate(${x} ${y}) rotate(${r} 60 75) scale(${s})" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${a}<path d="M42 128v28h-9M78 128v28h9"/><rect x="10" y="6" width="100" height="124" rx="22" fill="${C[c]}"/><text x="60" y="74" text-anchor="middle" font-family="Noto Sans SC,PingFang SC,Microsoft YaHei,sans-serif" font-weight="800" font-size="60" fill="${INK}" stroke="none">${ch}</text>${e}${m}</g>`}
const one=(ch,c,w=78,f='smile')=>`<svg class="bud" aria-hidden="true" viewBox="-14 0 148 162" width="${w}" height="${Math.round(w*1.095)}">${buddy(ch,c,0,0,0,1,f,'wave')}</svg>`;
const pair=(a,ca,b,cb,fa='open',fb='smile')=>`<svg class="bud" aria-hidden="true" viewBox="-14 0 276 164" width="240" height="143">${buddy(a,ca,0,4,-5,1,fa)}${buddy(b,cb,128,4,5,1,fb)}</svg>`;
const trio=()=>`<svg class="bud" aria-hidden="true" viewBox="0 0 470 300" width="470" height="300" style="flex:0 1 470px"><ellipse cx="240" cy="282" rx="210" ry="11" fill="#e9b400"/>${buddy('练','pk',22,72,-9,1.22,'wink','wave')}${buddy('会','mi',302,70,9,1.22)}${buddy('考','wh',146,14,0,1.62,'open','none')}</svg>`;
const NAV=[['home','today','Hôm nay','ye'],['exams','exam','Luyện đề','pk'],['hanzi','hanzi','Mặt chữ','sk'],['lesson','read','Bài đọc','or'],['words','words','Kho từ','mi'],['progress','prog','Tiến độ','pu']];
const zh=(t,c='')=>`<span lang="zh-CN"${c?` class="${c}"`:''}>${esc(t)}</span>`;
const hero=(c,t,sub,art='')=>`<header class="hero ${c}"><div class="t"><h1 tabindex="-1">${t}</h1><div>${sub}</div></div>${art}</header>`;
const shell=(cur,inner)=>`<div class="shell"><nav class="side" aria-label="Điều hướng chính"><div class="logo">${one('学','ye',54)}<span>Học tiếng Trung</span></div>${NAV.map(([k,i,l,c])=>`<a class="nav" style="--c:var(--${c})" href="#/${k}"${k===cur?' aria-current="page"':''}><span>${ic(i,21)}</span>${l}</a>`).join('')}<div style="flex:1"></div><a class="nav" style="--c:var(--gy)" href="#/settings"${cur==='settings'?' aria-current="page"':''}><span>${ic('set',21)}</span>Cài đặt</a><div class="mut" style="padding:4px 12px;font-size:14px">Đang học ${LV[S.profile.lv].s} · ${S.profile.npd} từ mới mỗi ngày</div></nav><div class="body">${inner}</div><nav class="tabs" aria-label="Điều hướng chính">${NAV.map(([k,i,l,c])=>`<a style="--c:var(--${c})" href="#/${k}"${k===cur?' aria-current="page"':''}><span>${ic(i,21)}</span>${l}</a>`).join('')}</nav></div>`;
const top_=(c,title,right,back='#/home')=>`<header class="top ${c}"><a class="x" href="${back}" aria-label="Thoát">${ic('back')}</a><div class="n"><h1 tabindex="-1" style="font:inherit">${title}</h1></div>${right}</header>`;
const report=id=>`<button class="lnk" data-a="report" data-v="${esc(id)}">${ic('flag',18)}Báo nội dung sai</button>`;
const hear=(t,l='Nghe phát âm')=>`<button class="btn2 ic" data-a="say" data-v="${esc(t)}" aria-label="${l}">${ic('snd',20)}</button>`;
const bar=(p,c='mi')=>`<div class="bar"><div class="${c}" style="width:${Math.max(0,Math.min(100,p))}%"></div></div>`;
/* văn bản tiếng Trung chạm được, pinyin theo mức hoặc theo cài đặt */
function rich(t,hi=[],np){const o=S.opts.pinyin,lv=S.profile?S.profile.lv:5,H=new Set(hi);
 return segment(t).map(x=>{if(!x.w)return esc(x.t).replace(/\n/g,'<br>');const h=H.has(x.t);const py=!np&&(o==='always'||(o==='auto'&&(lv===1||((lv===2||lv===3)&&h))));const b=`<button class="w${h?' hi':''}" data-a="pop" data-v="${esc(x.w.id)}">${esc(x.t)}</button>`;return py?`<ruby>${b}<rt>${esc(x.w.p)}</rt></ruby>`:b}).join('')}
const hv=w=>w.hv?`Hán Việt: ${esc(w.hv)}`:'<span class="mut">Chưa có âm Hán Việt</span>';
/* từ loại: trong ngoặc là cách dùng phụ theo đề cương */
const POS={'动':'động từ','名':'danh từ','形':'tính từ','副':'phó từ','量':'lượng từ','连':'liên từ','代':'đại từ','介':'giới từ','助':'trợ từ','数':'số từ','数量':'số lượng từ','叹':'thán từ','拟声':'từ tượng thanh','前缀':'tiền tố','后缀':'hậu tố','短语':'cụm từ'};
const posVi=w=>{const t=(w.pos||'').replace(/）、?（/g,'、').replace(/、?（/g,' (').replace(/）/g,')').replace(/[\u4e00-\u9fff]+/g,k=>POS[k]||k).replace(/、/g,', ').trim();return t?t[0].toUpperCase()+t.slice(1):''};
const posTag=w=>posVi(w)?`<div><span class="pos">${posVi(w)}</span></div>`:'';
function wordBox(w){const has=S.cards[w.id];return`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div lang="zh-CN" style="font:700 46px/1.15 var(--z)">${esc(w.z)}</div><button class="btn2 ic" data-a="unpop" aria-label="Đóng">${ic('no',20)}</button></div><div class="row" style="font-size:21px;font-weight:700">${esc(w.p)}${hear(w.z)}</div><div>${hv(w)}</div>${posTag(w)}<div style="font:700 21px/1.3 var(--h)">${esc(w.vi)}</div>${w.ex&&w.ex[0]?`<div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div class="grow"><span lang="zh-CN" style="font-size:19px">${esc(w.ex[0].z)}</span>${exVi(w.ex[0])}</div>${hearEx(w.ex[0])}</div>`:''}${w.draft?'<div class="mut">Nghĩa chưa được kiểm tra kỹ.</div>':''}<button class="btn" data-a="addw" data-v="${esc(w.id)}"${has?' disabled':''}>${has?'Đã có trong lịch ôn':'Thêm vào lịch ôn'}</button>${report('w:'+w.id)}`}

const $=q=>document.querySelector(q);let toastT;
function toast(t){$('#toast').textContent=t;clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').textContent='',3800)}window.toast=toast;
const V={},A={},I={};let route='',arg='',leave=null;
function go(h){if(location.hash===h)render(true);else location.hash=h}
function render(focus){
 let[,r='home',a='']=(location.hash||'#/home').split('/');a=decodeURIComponent(a);if(!S.profile&&!['setup','quiz'].includes(r))r='setup';if(!V[r])r='home';
 const same=route===r&&arg===a;if(!same||focus){hush();$('#pop').innerHTML='';if(leave){const f=leave;leave=null;f()}}
 route=r;arg=a;document.documentElement.style.setProperty('--zs',S.opts.size+'px');
 const act=document.activeElement,key=act&&act.dataset&&act.dataset.a?`[data-a="${act.dataset.a}"][data-v="${CSS.escape(act.dataset.v||'')}"]`:act&&act.id?'#'+CSS.escape(act.id):'';
 const out=V[r](a);if(out==null)return;$('#app').innerHTML=out;
 const h=$('#app h1');document.title='Tiếng Trung cho Cún';
 if(!same||focus){scrollTo(0,0);if(h&&route!=='setup')h.focus({preventScroll:true})}else if(key){const e=$('#app '+key);if(e)e.focus({preventScroll:true})}
 if(V[r].after)V[r].after(a)}
addEventListener('hashchange',()=>render());
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||b.matches('select,input,textarea'))return;const f=A[b.dataset.a];if(f){f(b.dataset.v,b,e)}});
document.addEventListener('input',e=>{const f=e.target.dataset&&I[e.target.dataset.i];if(f)f(e.target.value,e.target)});
document.addEventListener('change',e=>{const f=e.target.dataset&&A[e.target.dataset.c];if(f)f(e.target.value,e.target)});
const hearEx=e=>`<button class="btn2 ic" data-a="sayex" data-v="${esc(e.au||'')}|${esc(e.z)}" aria-label="Nghe câu ví dụ">${ic('snd',20)}</button>`;
const exVi=e=>(e.p?`<div class="exp">${esc(e.p[0].toUpperCase()+e.p.slice(1))}</div>`:'')+exTr(e);
const exTr=e=>e.vi?`<div>${esc(e.vi)}</div>`:e.en?`<div class="mut" lang="en">${esc(e.en)}</div>`:'';
Object.assign(A,{
 sayex:v=>{const i=v.indexOf('|');sayEx(v.slice(i+1),v.slice(0,i))},
 say:t=>{if(!hasVoice())return toast('Máy chưa có giọng đọc tiếng Trung. Xem cách cài trong Cài đặt.');speak(t)},
 pop:id=>{const w=WID.get(id);if(w)$('#pop').innerHTML=wordBox(w)},unpop:()=>$('#pop').innerHTML='',
 addw:id=>{const n=addCard(id);save();toast(n?'Đã thêm vào lịch ôn':'Từ này đã có trong lịch ôn');const w=WID.get(id);if($('#pop').innerHTML&&w)$('#pop').innerHTML=wordBox(w);if(route==='words')render()},
 report:id=>{if(!S.reports.some(r=>r.id===id))S.reports.push({id,t:Date.now()});save();toast('Đã ghi lại. Xem danh sách trong Cài đặt.')}
});
