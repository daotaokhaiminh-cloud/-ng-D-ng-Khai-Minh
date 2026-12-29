(function(){'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S={user:null,mustChange:false,admin:false,off:0,notices:[],tab:'home',locked:false};
const now=()=>Date.now()+S.off;
const fmt=t=>t?new Date(t).toLocaleString('vi-VN',{hour12:false}):'—';
const fmtD=t=>t?new Date(t).toLocaleDateString('vi-VN'):'—';
const money=n=>(n||0).toLocaleString('vi-VN')+' đ';
async function api(action,data){
 const req=Object.assign({},data||{},{action});
 delete req.token;
 const ac=typeof AbortController!=='undefined'?new AbortController():null,tm=ac&&setTimeout(()=>ac.abort(),60000);
 try{const r=await fetch('/api/km',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},body:JSON.stringify(req),signal:ac?ac.signal:undefined});
  return await r.json()}catch(e){return{ok:false,error:'Không kết nối được máy chủ. Kiểm tra mạng và thử lại.',net:true}}finally{tm&&clearTimeout(tm)}}
function b64u8(b){const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
async function decryptTool(env){
 const iv=b64u8(env.iv),k1=b64u8(env.k1),k2=b64u8(env.k2),ct=b64u8(env.data),raw=new Uint8Array(k1.length);
 for(let i=0;i<k1.length;i++)raw[i]=k1[i]^k2[i];
 const ck=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);
 const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv},ck,ct);
 raw.fill(0);k1.fill(0);k2.fill(0);
 return new Uint8Array(pt)}
function lockInspect(){if(S.locked)return;S.locked=true;$$('#frames iframe').forEach(f=>f.remove());Object.keys(frames).forEach(k=>delete frames[k]);const lk=$('#secLock');if(lk)lk.classList.add('on')}
(function installShield(){
 const isEd=t=>!!(t&&t.closest&&t.closest('input,textarea,select,[contenteditable]'));
 document.addEventListener('contextmenu',e=>{if(!isEd(e.target))e.preventDefault()},true);
 document.addEventListener('dragstart',e=>{if(!isEd(e.target))e.preventDefault()},true);
 document.addEventListener('keydown',e=>{const k=(e.key||'').toUpperCase(),m=e.ctrlKey||e.metaKey;
  if(e.key==='F12'||e.keyCode===123||(m&&e.shiftKey&&(k==='I'||k==='J'||k==='C'||k==='K'))||(m&&(k==='U'||k==='S'))){e.preventDefault();e.stopPropagation();return false}},true);
 try{const noop=()=>{};['log','debug','info','warn','table','dir','trace'].forEach(k=>{if(console&&console[k])console[k]=noop})}catch(e){}
 const rb=$('#secReload');if(rb)rb.onclick=()=>location.reload();
 setInterval(()=>{if(S.locked)return;const t0=performance.now();(function(){}).constructor('debugger')();if(performance.now()-t0>160)lockInspect()},2600);
})();
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',3200)}
function modal(html,mount){const m=$('#modal');m.onkeydown=null;m.innerHTML='<div class="mbox">'+html+'</div>';m.classList.add('on');addEyes(m);mount&&mount(m)}
function addEyes(root){$$('input[type=password]',root).forEach(i=>{if(i.parentElement.classList.contains('pw'))return;const w=document.createElement('div');w.className='pw';i.parentNode.insertBefore(w,i);w.appendChild(i);const b=document.createElement('button');b.type='button';b.className='eye';b.textContent='👁';b.title='Hiện / ẩn mật khẩu';b.setAttribute('aria-label','Hiện hoặc ẩn mật khẩu');b.onclick=()=>{const s=i.type==='password';i.type=s?'text':'password';b.textContent=s?'🙈':'👁'};w.appendChild(b)})}
function closeModal(){const m=$('#modal');m.onkeydown=null;m.classList.remove('on');m.innerHTML=''}
function copy(t){try{navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}toast('Đã sao chép')}

/* ---------- Đồng hồ + ngày giờ ---------- */
(function(){const t=$('#ticks'),n=$('#nums');let h='';
 for(let i=0;i<60;i++){const a=i*6*Math.PI/180,r1=i%5?136:128,r2=142,x=Math.sin(a),y=-Math.cos(a);
  h+=`<line x1="${200+x*r1}" y1="${245+y*r1}" x2="${200+x*r2}" y2="${245+y*r2}" stroke="#e0b85a" stroke-width="${i%5?1:3}"/>`}
 t.innerHTML=h;let s='';for(let i=1;i<=12;i++){const a=i*30*Math.PI/180;s+=`<text x="${200+Math.sin(a)*108}" y="${245-Math.cos(a)*108+9}">${i}</text>`}n.innerHTML=s})();
const DAYS=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
function tick(){const d=new Date(now()),s=d.getSeconds()+d.getMilliseconds()/1000,m=d.getMinutes()+s/60,h=(d.getHours()%12)+m/60;
 $('#hSec').setAttribute('transform',`rotate(${s*6} 200 245)`);$('#hMin').setAttribute('transform',`rotate(${m*6} 200 245)`);$('#hHour').setAttribute('transform',`rotate(${h*30} 200 245)`);
 if(tick.l!==d.getSeconds()){tick.l=d.getSeconds();
  $('#dTime').textContent=d.toLocaleTimeString('vi-VN',{hour12:false});
  $('#dDate').textContent=DAYS[d.getDay()]+', '+d.toLocaleDateString('vi-VN');
  $('#lTime').textContent=d.toLocaleString('vi-VN',{hour12:false});countdown()}
 requestAnimationFrame(tick)}

/* ---------- 36 câu tạo động lực (không đánh số) ---------- */
const Q=['Mỗi ngày là một trang giấy trắng, hãy viết lên đó điều bạn tự hào.','Hiểu mình là bước đầu tiên để làm chủ cuộc đời mình.','Không có con đường tắt đến nơi nào đáng đến.','Người dám bắt đầu đã đi xa hơn một nửa người đang chờ đợi.','Điểm mạnh của bạn là món quà, hãy dùng nó để phục vụ người khác.','Thất bại là học phí của thành công.','Bình tĩnh trong bão giông chính là sức mạnh lớn nhất.','Hôm nay làm tốt hơn hôm qua một chút, đó là tiến bộ.','Giá trị của bạn không nằm ở điều bạn có, mà ở điều bạn trao đi.','Kỷ luật là chiếc cầu nối giữa mục tiêu và thành tựu.','Hãy biết ơn hiện tại và hào hứng với tương lai.','Cơ hội thuộc về người đã chuẩn bị sẵn sàng.','Lắng nghe nhiều hơn, bạn sẽ hiểu sâu hơn.','Đừng so sánh bản thân với người khác, hãy so sánh với chính mình ngày hôm qua.','Một ý nghĩ tích cực vào buổi sáng có thể thay đổi cả ngày.','Điều khó nhất là bước ra khỏi vùng an toàn, và cũng là điều đáng giá nhất.','Thành công là tổng của những nỗ lực nhỏ lặp lại mỗi ngày.','Khi bạn thay đổi cách nhìn, mọi điều bạn nhìn thấy sẽ thay đổi.','Sự tử tế luôn là ngôn ngữ mà ai cũng hiểu.','Hãy là người truyền cảm hứng chứ đừng chỉ là người nhận cảm hứng.','Niềm tin vào bản thân là tấm bản đồ đầu tiên của hành trình.','Đừng đợi hoàn hảo mới bắt đầu, hãy bắt đầu rồi sẽ hoàn thiện.','Mỗi thử thách là một lời mời trưởng thành.','Người giàu có nhất là người biết đủ và biết cho đi.','Hãy sống sao cho mai này nhìn lại, bạn mỉm cười.','Thời gian là tài sản công bằng nhất, hãy đầu tư khôn ngoan.','Tâm bình an là nền móng của mọi quyết định đúng đắn.','Biết mình là ai, bạn sẽ biết mình cần đi đâu.','Sức mạnh thật sự đến từ sự kiên trì chứ không phải từ sự may mắn.','Hãy yêu công việc của mình, rồi bạn sẽ thấy mỗi ngày đều có ý nghĩa.','Lời nói tử tế không tốn gì nhưng có thể thay đổi một cuộc đời.','Ước mơ lớn bắt đầu từ một hành động nhỏ ngay hôm nay.','Người học không ngừng là người không bao giờ cũ.','Hãy để quá khứ dạy bạn, không để nó giam giữ bạn.','Mỗi con người là một vũ trụ riêng, hãy tôn trọng và khám phá.','Hạnh phúc không phải đích đến, mà là cách ta bước đi.','Bạn xứng đáng với những điều tốt đẹp nhất, hãy tin như vậy.'];
let qi=Math.floor(Math.random()*Q.length);
function nextQuote(){const q=$('#quote');q.classList.add('f');setTimeout(()=>{q.textContent=Q[qi=(qi+1)%Q.length];q.classList.remove('f')},600)}
$('#quote').textContent=Q[qi];setInterval(nextQuote,8000);

/* ---------- 12 tone màu chữ ---------- */
const TONES=[['Trắng tinh','#ffffff'],['Trắng ngà','#f6f1e1'],['Vàng hoàng kim','#e6c25c'],['Vàng champagne','#f1dfa7'],['Vàng đồng','#d4a03f'],['Ngọc lục bảo','#7fe0b0'],['Xanh bạc hà','#bff0dd'],['Xanh thiên thanh','#8ec9f5'],['Hồng phấn','#f5b8c8'],['Cam san hô','#ff9f7a'],['Tím oải hương','#c9b5f2'],['Bạc ánh kim','#cfd6d3']];
function setTone(c){document.documentElement.style.setProperty('--ink',c);try{localStorage.setItem('km_tone',c)}catch(e){}$$('#sw button').forEach(b=>b.classList.toggle('on',b.dataset.c===c));const n=TONES.find(x=>x[1]===c);$('#toneName').textContent=n?n[0]:''}
$('#sw').innerHTML=TONES.map(t=>`<button data-c="${t[1]}" title="${t[0]}" aria-label="${t[0]}" style="background:${t[1]}"></button>`).join('');
$('#sw').onclick=e=>{const b=e.target.closest('button');b&&setTone(b.dataset.c)};
setTone((()=>{try{return localStorage.getItem('km_tone')}catch(e){}})()||'#ffffff');

/* ---------- Lưu thông tin khách (có hàng đợi chống mất dữ liệu khi mất mạng) ---------- */
const lq={get(){try{return JSON.parse(localStorage.getItem('km_lead_q')||'[]')}catch(e){return[]}},set(v){try{localStorage.setItem('km_lead_q',JSON.stringify(v))}catch(e){}}};
async function flushQ(){const q=lq.get();if(!q.length)return;const rest=[];
 for(const it of q){const r=await api('lead.save',it);if(!r.ok&&r.net)rest.push(it)}lq.set(rest)}
$('#lSend').onclick=async()=>{const b=$('#lSend'),m=$('#lMsg');m.className='err';m.textContent='';
 const d={name:$('#lName').value,dob:$('#lDob').value,gender:$('#lGen').value,phone:$('#lPhone').value,question:$('#lQ').value,source:'Trang chủ'};
 b.disabled=true;const r=await api('lead.save',d);b.disabled=false;
 if(r.ok){m.className='okm';m.textContent='Đã gửi thông tin lúc '+fmt(r.at)+'. Cảm ơn bạn!';['lName','lDob','lPhone','lQ'].forEach(i=>$('#'+i).value='');$('#lGen').value=''}
 else if(r.net){const q=lq.get();q.push(d);lq.set(q);m.className='okm';m.textContent='Mạng đang gián đoạn — thông tin đã được lưu tạm và sẽ tự gửi lại.'}
 else m.textContent=r.error};

/* ---------- Trạng thái gói & đếm ngược ---------- */
const stOf=u=>!u||!u.expireAt?'none':u.expireAt<=now()?'expired':(u.expireAt-now()<86400000?'soon':'active');
const ST={none:'Chưa cấp gói',active:'Đang hoạt động',soon:'Sắp hết hạn',expired:'Đã hết hạn'};
const planName=u=>!u.planType?'—':u.planType==='trial'?`Dùng thử ${u.planAmount} ngày (miễn phí)`:`Tài khoản chính ${u.planAmount} tháng`;
function left(ms){if(ms<=0)return'0';const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,'0');return(d?d+' ngày ':'')+`${p(h)}:${p(m)}:${p(x)}`}
const expR={until:0,next:0};
function countdown(){const b=$('#banner'),u=S.user;
 if(!u||S.mustChange||S.admin){$('#expw').style.display='none';$('#expw').classList.remove('show');expR.next=0;b.className='';document.body.classList.remove('hasb');return}
 const st=stOf(u);let t='';
 if(st==='none')t='Tài khoản chưa được cấp thời hạn sử dụng. Vui lòng liên hệ quản trị viên.';
 else if(st==='expired')t='⚠ Tài khoản đã hết hạn lúc '+fmt(u.expireAt)+'. Vui lòng liên hệ quản trị viên để gia hạn.';
 else if(st==='soon')t='⚠ CÒN '+left(u.expireAt-now())+' là hết hạn ('+fmt(u.expireAt)+'). Hãy liên hệ quản trị viên để gia hạn.';
 else t='Hạn sử dụng đến '+fmt(u.expireAt)+' · còn '+left(u.expireAt-now());
 b.className=st==='none'?'soon':st==='active'?'ok':st;b.textContent=t;document.body.classList.add('hasb');
 const w=$('#expw');w.style.display='block';const T=Date.now();if(T>=expR.next){expR.until=T+12000;expR.next=T+300000}/* nhắc lại 5 phút/lần, hiện 12 giây */
 w.className=((st==='soon'||st==='expired'||st==='none')?'red':'')+(T<expR.until?' show':'');w.innerHTML='Thời hạn sử dụng<b>'+(st==='expired'?'Đã hết hạn':st==='none'?'Chưa cấp gói':'Còn '+left(u.expireAt-now()))+'</b>'+(u.expireAt?'Hết hạn: '+fmt(u.expireAt):'')+(st==='active'?'':'<br>Liên hệ quản trị viên để gia hạn');
 const c=$('#cdv');if(c){c.textContent=st==='expired'?'Đã hết hạn':st==='none'?'—':left(u.expireAt-now());c.parentElement.classList.toggle('red',st==='soon'||st==='expired')}
 const dc=$('#dashCd');if(dc){dc.textContent=st==='expired'?'Đã hết hạn':st==='none'?'Chưa cấp gói':'Còn '+left(u.expireAt-now())}
 if(st!==countdown.p){countdown.p=st;drawTabs();if(S.tab==='apps')renderApps()}}

/* ---------- Tab & iframe nhúng nguyên bản ---------- */
const TOOLS=[['tsh','Thần số học'],['tv','Tử vi'],['disc','DISC'],['kid','DISC KID'],['hd','Human Design'],['aq','IQ · EQ · AQ'],['hs','Năng lực học sinh']];
const TN=Object.fromEntries(TOOLS);
const TOOL_META=[
 {k:'tsh',num:'01',cat:'self',catLabel:'Khám phá bản thân',name:'Thần số học',sub:'Bản đồ Pythagoras & 3D',desc:'Phân tích 7 con số cốt lõi, Ma trận Lo Shu, đỉnh cao – thử thách và báo cáo cá nhân hoá chuyên sâu.',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><polygon points="12 6 17.5 15.5 6.5 15.5 12 6"/><circle cx="12" cy="12.5" r="1.4" fill="currentColor" stroke="none"/></svg>'},
 {k:'tv',num:'02',cat:'self',catLabel:'Khám phá bản thân',name:'Tử vi',sub:'Lá số & vận hạn trọn đời',desc:'An sao lập lá số Tử Vi đầy đủ 12 cung mệnh, phân tích đại vận – tiểu vận và luận giải định hướng.',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/></svg>'},
 {k:'disc',num:'03',cat:'behav',catLabel:'Tính cách & Hành vi',name:'DISC',sub:'4 nhóm phong cách hành vi',desc:'Đo lường xu hướng D · I · S · C giúp tối ưu giao tiếp, phong cách lãnh đạo, bán hàng và làm việc nhóm.',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/></svg>'},
 {k:'kid',num:'04',cat:'behav',catLabel:'Tính cách & Hành vi',name:'DISC KID',sub:'Thấu hiểu trẻ nhỏ',desc:'Nhận diện tính cách tự nhiên của trẻ em để cha mẹ và giáo viên đồng hành, khích lệ đúng cách.',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20v-7"/><path d="M12 13c0-4.2 3-7 7-7 0 4-2.8 7-7 7Z"/><path d="M12 15c0-3.5-2.6-6-6-6 0 3.4 2.5 6 6 6Z"/><path d="M7 20h10"/></svg>'},
 {k:'hd',num:'05',cat:'self',catLabel:'Khám phá bản thân',name:'Human Design',sub:'Bản đồ thiết kế con người',desc:'Giải mã nhóm năng lượng, 9 trung tâm, chiến lược ra quyết định và thẩm quyền nội tâm riêng biệt.',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2.5 19.5 12 12 21.5 4.5 12 12 2.5"/><path d="M12 2.5v19M6.8 9h10.4M6.8 15h10.4"/></svg>'},
 {k:'aq',num:'06',cat:'growth',catLabel:'Trí tuệ & Học tập',name:'IQ · EQ · AQ',sub:'3 chỉ số cốt lõi',desc:'Đánh giá toàn diện trí tuệ logic (IQ), trí tuệ cảm xúc (EQ) và bản lĩnh vượt nghịch cảnh (AQ).',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 20 8.5 17 18.5 7 18.5 4 8.5 12 3"/><polygon points="12 7.5 16 10.5 14.5 15.5 9.5 15.5 8 10.5 12 7.5"/></svg>'},
 {k:'hs',num:'07',cat:'growth',catLabel:'Trí tuệ & Học tập',name:'Năng lực học sinh',sub:'Đánh giá & định hướng học tập',desc:'Khảo sát điểm mạnh nhận thức, phương pháp tiếp thu hiệu quả và gợi ý lộ trình phát triển học sinh.',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7.5 12 3l10 4.5L12 12 2 7.5Z"/><path d="M6 9.5v6c0 1.8 2.7 3.5 6 3.5s6-1.7 6-3.5v-6"/><path d="M22 7.5v6.5"/></svg>'}
];
const DASH_CATS=[['all','Tất cả (7)'],['self','Khám phá bản thân'],['behav','Tính cách & Hành vi'],['growth','Trí tuệ & Học tập']];
let dashCat='all';
const frames={},loadingTools={};
const canUse=()=>S.admin||(S.user&&!S.mustChange&&['active','soon'].includes(stOf(S.user)));
function unread(){if(!S.user)return 0;let s=0;try{s=+localStorage.getItem('km_seen_'+S.user.id)||0}catch(e){}return S.notices.filter(n=>n.at>s).length}
function drawTabs(){const n=unread();
 $('#tabs').innerHTML=`<button data-t="home" class="${S.tab==='home'?'on':''}">Trang chủ</button>`+
 `<button data-t="apps" class="${S.tab==='apps'?'on':''} ${canUse()?'':'lk'}">Ứng dụng</button>`+
 TOOLS.map(t=>`<button data-t="${t[0]}" class="${S.tab===t[0]?'on':''} ${canUse()?'':'lk'}">${t[1]}</button>`).join('')+
 `<button data-t="notice" class="${S.tab==='notice'?'on':''} ${S.user?'':'lk'}">Thông báo${n?`<span class="bd">${n}</span>`:''}</button>`;
 $('#acct').innerHTML=S.user?`<span>${esc(S.user.name)}</span><button class="btn ghost sm" id="bOut">Đăng xuất</button>`:(S.admin?'<span>Quản trị viên</span><button class="btn ghost sm" id="bAOut">Đăng xuất</button>':'');
 $('#loginCard').style.display=S.user?'none':'';
 const bo=$('#bOut');if(bo)bo.onclick=logout;const ba=$('#bAOut');if(ba)ba.onclick=adminLogout}
$('#tabs').onclick=e=>{const b=e.target.closest('button');b&&openTab(b.dataset.t)};
function showView(k){S.tab=k;$('#v-home').hidden=k!=='home';$('#v-notice').hidden=k!=='notice';$('#v-apps').hidden=k!=='apps';const isTool=TOOLS.some(t=>t[0]===k);$('#frames').style.display=isTool?'block':'none';
 $$('#frames iframe').forEach(f=>f.style.display=f.dataset.k===k?'block':'none');$('#backDash').hidden=!isTool;$('#toolLoad').classList.toggle('on',isTool&&!!loadingTools[k]);drawTabs()}
$('#backDash').onclick=()=>openTab('apps');
function renderApps(){
 const u=S.user,n=unread(),list=dashCat==='all'?TOOL_META:TOOL_META.filter(x=>x.cat===dashCat);
 const metaHtml=u?`<span>Xin chào, <b>${esc(u.name)}</b></span><span class="sep">·</span><span>${esc(planName(u))}</span><span class="sep">·</span><span id="dashCd">${stOf(u)==='expired'?'Đã hết hạn':stOf(u)==='none'?'Chưa cấp gói':'Còn '+left(u.expireAt-now())}</span>`:`<span><b>Quản trị viên</b></span><span class="sep">·</span><span>Toàn quyền truy cập 7 công cụ</span>`;
 $('#v-apps').innerHTML=`<div class="dash-wrap">
  <div class="dash-head">
   <div><h2>Bảng điều khiển ứng dụng</h2><div class="dash-meta">${metaHtml}</div></div>
   <div class="dash-actions">${u?`<button type="button" class="btn ghost sm" id="dToNotice">Tài khoản &amp; Thông báo${n?' ('+n+')':''}</button>`:''}</div>
  </div>
  <div class="dash-filters" role="tablist" aria-label="Nhóm công cụ">${DASH_CATS.map(c=>`<button type="button" role="tab" aria-selected="${dashCat===c[0]}" data-cat="${c[0]}" class="${dashCat===c[0]?'on':''}">${c[1]}</button>`).join('')}</div>
  <div class="dash-grid ${dashCat==='all'?'is-all':'is-sub'}">${list.map(t=>{const loaded=!!frames[t.k];return`<button type="button" class="app-card" data-tool="${t.k}">
   <div class="app-card-top"><span class="app-ico" aria-hidden="true">${t.ico}</span><span class="app-kicker">${t.num} · ${esc(t.catLabel)}</span></div>
   <h3 class="app-title">${esc(t.name)}</h3>
   <p class="app-desc">${esc(t.desc)}</p>
   <div class="app-foot"><span class="app-open">Mở công cụ<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></span><span class="app-sub ${loaded?'loaded':''}">${loaded?'Đang mở':esc(t.sub)}</span></div>
  </button>`}).join('')}</div>
 </div>`;
 const bn=$('#dToNotice');if(bn)bn.onclick=()=>openTab('notice');
 $$('#v-apps [data-cat]').forEach(b=>b.onclick=()=>{dashCat=b.dataset.cat;renderApps()});
 $$('#v-apps [data-tool]').forEach(b=>b.onclick=()=>openTab(b.dataset.tool));
}
async function openTab(k){
 if(S.locked)return;
 if(k==='home')return showView('home');
 if(k==='notice'){if(!S.user)return loginModal();showView('notice');renderNotice();return}
 if(!S.user&&!S.admin)return loginModal();
 if(!canUse()){showView('notice');renderNotice();return toast('Tài khoản chưa có hạn sử dụng hoặc đã hết hạn — liên hệ quản trị viên')}
 if(k==='apps'){showView('apps');renderApps();return}
 if(!TN[k])return;
 if(frames[k]){showView(k);noteOpen(k);return}
 if(loadingTools[k]){showView(k);return}
 loadingTools[k]=true;showView(k);
 try{
  const resp=await fetch('/api/tool/'+encodeURIComponent(k),{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},body:'{}'});
  const env=await resp.json();
  if(!resp.ok||!env.ok){delete loadingTools[k];showView(S.user?'notice':'apps');if(S.user)renderNotice();return toast(env.error||'Không tải được công cụ')}
  const u8=await decryptTool(env);
  if(S.locked){delete loadingTools[k];return}
  const url=URL.createObjectURL(new Blob([u8],{type:'text/html;charset=utf-8'}));
  const f=document.createElement('iframe');f.dataset.k=k;f.allow='autoplay; fullscreen; clipboard-write';
  f.onload=()=>{try{URL.revokeObjectURL(url)}catch(e){}};
  f.src=url;
  $('#frames').appendChild(f);frames[k]=f;delete loadingTools[k];
  if(S.tab===k)showView(k);
  noteOpen(k);
 }catch(e){delete loadingTools[k];if(S.tab===k)showView('apps');toast('Lỗi kết nối khi tải công cụ — vui lòng thử lại')}}
/* ---------- Ghi nhận khách dùng công cụ (lưu về máy chủ, có hàng đợi khi mất mạng) ---------- */
const aq={get(){try{return JSON.parse(localStorage.getItem('km_act_q')||'[]')}catch(e){return[]}},set(v){try{localStorage.setItem('km_act_q',JSON.stringify(v.slice(-200)))}catch(e){}}};
let actBusy=false;const lastOpen={};
async function flushActs(){if(actBusy||!S.user||S.mustChange)return;actBusy=true;
try{for(let i=0;i<60;i++){const q=aq.get();if(!q.length)break;const it=q[0],d={...it};delete d.cid;const r=await api('act.log',d);
 if(r.net)break;aq.set(aq.get().filter(x=>x.cid!==it.cid))}}finally{actBusy=false}}
function logAct(d){if(!S.user||S.mustChange)return;const q=aq.get();q.push({...d,cid:Date.now()+'-'+Math.random().toString(36).slice(2,7)});aq.set(q);flushActs()}
function noteOpen(k){if(!S.user)return;const t=Date.now();if(lastOpen[k]&&t-lastOpen[k]<600000)return;lastOpen[k]=t;logAct({tool:k,event:'open'})}
window.addEventListener('message',e=>{const d=e.data;if(d&&d.kmSec===1){lockInspect();return}if(!d||d.km!==1||!TN[d.tool]||(d.type!=='result'&&d.type!=='input'))return;
const ok=Object.values(frames).some(f=>f.contentWindow===e.source);if(!ok)return;
logAct({tool:d.tool,event:d.type,who:String(d.who||'').slice(0,80),dob:String(d.dob||'').slice(0,10),headline:String(d.headline||'').slice(0,200),detail:d.detail||null})});
function renderNotice(){const u=S.user;if(!u)return;try{localStorage.setItem('km_seen_'+u.id,String(now()))}catch(e){}
 const st=stOf(u),ok=canUse();
 $('#v-notice').innerHTML=`<div class="nt-head"><h2>Xin chào, ${esc(u.name)}!</h2></div>
 ${ok?`<div class="nt-enter-wrap"><div class="nt-enter-copy"><strong>Sẵn sàng khám phá 7 công cụ chuyên sâu</strong><span>Thần số học · Tử vi · DISC · DISC KID · Human Design · IQ · EQ · AQ · Năng lực học sinh</span></div><button type="button" class="nt-enter" id="enterAppsBtn">Vào ứng dụng<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></button></div>`:''}
 <div class="acc"><div><small>Họ tên</small><b>${esc(u.name)}</b></div><div><small>Tài khoản đăng nhập</small><b>${esc(u.phone)}</b></div>
 <div><small>Gói đang dùng</small><b>${esc(planName(u))}</b></div><div><small>Ngày giờ hết hạn</small><b>${fmt(u.expireAt)}</b></div>
 <div class="${st==='soon'||st==='expired'?'red':''}"><small>Thời gian còn lại</small><b id="cdv"></b></div></div>
 ${(st==='soon'||st==='expired'||st==='none')?'<div class="nt" style="border-color:var(--red)"><b>Vui lòng liên hệ quản trị viên để gia hạn tài khoản.</b></div>':''}
 ${S.notices.length?S.notices.map(n=>`<div class="nt"><h4>${esc(n.title||'Thông báo')}</h4><time>${fmt(n.at)}</time>${n.text?`<p>${esc(n.text)}</p>`:''}${n.image?`<img src="${esc(n.image)}" alt="">`:''}</div>`).join(''):'<div class="nt">Chưa có thông báo nào.</div>'}`;
 const eb=$('#enterAppsBtn');if(eb)eb.onclick=()=>openTab('apps');
 countdown();drawTabs()}

function welcome(){const u=S.user,st=stOf(u),ok=canUse();
 modal(`<h2>Xin chào, ${esc(u.name)}!</h2><p style="margin-top:0">Chào mừng bạn quay lại Đào Tạo Khai Minh.</p>
 <div class="demo"><b>${esc(planName(u))}</b><br>${u.expireAt?'Hết hạn lúc '+fmt(u.expireAt)+'<br>Còn lại: <b>'+(st==='expired'?'đã hết hạn':left(u.expireAt-now()))+'</b>':'Tài khoản chưa được cấp thời hạn sử dụng.'}
 ${st==='active'?'':'<br><b>Vui lòng liên hệ quản trị viên để gia hạn.</b>'}</div><div class="acts"><button class="btn ${ok?'ghost':''}" id="wOk">${ok?'Xem tài khoản':'Đóng'}</button>${ok?'<button class="btn" id="wApps">Vào ứng dụng →</button>':''}</div>`,()=>{$('#wOk').onclick=closeModal;const wa=$('#wApps');if(wa)wa.onclick=()=>{closeModal();openTab('apps')}})}
/* ---------- Đăng nhập / đổi mật khẩu OTP / quên mật khẩu ---------- */
function loginModal(prefill){
 modal(`<h2>Đăng nhập thành viên</h2><div class="row"><label class="f">Số điện thoại</label><input id="mP" inputmode="tel" value="${esc(prefill||'')}"></div>
 <div class="row"><label class="f">Mật khẩu (lần đầu: mật khẩu tạm do quản trị viên gửi)</label><input id="mW" type="password"></div><div class="err" id="mE"></div>
 <div class="acts"><button class="link" id="mF" style="margin-right:auto">Quên mật khẩu?</button><button class="btn ghost" id="mC">Đóng</button><button class="btn" id="mG">Đăng nhập</button></div>`,m=>{
 $('#mC').onclick=closeModal;$('#mF').onclick=()=>pwdFlow({role:'user',mode:'forgot'});
 let busy=false;const go=async()=>{if(busy)return;const b=$('#mG'),er=$('#mE'),pEl=$('#mP'),wEl=$('#mW');if(!b||!pEl||!wEl)return;busy=true;if(er)er.textContent='';b.disabled=true;const r=await api('login',{phone:pEl.value,password:wEl.value});busy=false;b.disabled=false;if(!b.isConnected)return;if(!r.ok){if(er)er.textContent=r.error;return}
  S.user=r.user;S.mustChange=r.mustChange;S.phone=r.user.phone;S.off=r.now-Date.now();
  if(r.mustChange){toast('Đăng nhập bằng mật khẩu tạm — vui lòng đổi mật khẩu');pwdFlow({role:'user',mode:'first'});return}
  await refreshMe();openTab('notice');welcome();flushActs()};
 $('#mG').onclick=go;m.onkeydown=e=>{if(e.key==='Enter')go()};$('#mP').focus()})}
$('#goLogin').onclick=()=>loginModal();
async function refreshMe(){if(!S.user||S.mustChange)return;
 const r=await api('me',{});if(S.mustChange)return;
 if(!r.ok){if(!r.net){S.user=null}drawTabs();return}
 S.user=r.user;S.notices=r.notices;S.off=r.now-Date.now();drawTabs();if(S.tab==='notice')renderNotice();else if(S.tab==='apps'){if(!canUse())openTab('notice');else renderApps()}countdown()}
async function logout(){await api('logout',{role:'user'});S.user=null;S.notices=[];S.mustChange=false;dashCat='all';
 $$('#frames iframe').forEach(f=>f.remove());Object.keys(frames).forEach(k=>delete frames[k]);countdown.p=null;countdown();showView('home')}

function pwdFlow(o){ // o: {role:'user'|'admin', mode:'first'|'forgot'}
 const title=o.role==='admin'?'Quên mật khẩu quản trị':o.mode==='first'?'Đổi mật khẩu lần đầu':'Quên mật khẩu';
 const who=o.role==='admin'?'':o.mode==='first'?'':`<div class="row"><label class="f">Số điện thoại</label><input id="pP" inputmode="tel"></div><div class="row"><label class="f">Email đã đăng ký với quản trị viên</label><input id="pM" type="email"></div>`;
 const phone0=o.mode==='first'?(S.phone||S.user?.phone||''):'';
 modal(`<h2>${title}</h2><div id="pS1">${who}<div class="row"><label class="f">Mật khẩu mới (≥ 8 ký tự, gồm chữ và số)</label><input id="pN" type="password"></div>
 <div class="row"><label class="f">Xác nhận lại mật khẩu</label><input id="pC" type="password"></div><div class="err" id="pE"></div>
 <div class="acts"><button class="btn ghost" id="pX">Huỷ</button><button class="btn" id="pSend">Gửi mã OTP về email</button></div></div>
 <div id="pS2" hidden><p id="pInfo" style="margin-top:0"></p><div class="row"><label class="f">Nhập mã OTP 6 số (hiệu lực <b id="pT">15:00</b>)</label><input id="pO" inputmode="numeric" autocomplete="one-time-code" maxlength="12"></div><div id="pDemo"></div><div class="err" id="pE2"></div>
 <div class="acts"><button class="link" id="pRe" style="margin-right:auto">Gửi lại mã</button><button class="btn" id="pOk">Xác nhận</button></div></div>`,()=>{
 let timer,sending=false,verifying=false,coolTill=0,cdT;
 const payload=()=>({role:o.role,mode:o.mode,phone:o.mode==='first'?phone0:$('#pP')?.value,email:$('#pM')?.value,newPassword:$('#pN').value,confirmPassword:$('#pC').value});
 $('#pX').onclick=()=>{clearInterval(timer);clearInterval(cdT);if(o.role==='user'&&o.mode==='first'){logoutQuiet()}closeModal()};
 const cool=()=>{clearInterval(cdT);const f=()=>{const b=$('#pRe');if(!b){clearInterval(cdT);return}const s=Math.ceil((coolTill-Date.now())/1000);if(s>0){b.textContent='Gửi lại mã ('+s+'s)';b.disabled=true}else{b.textContent='Gửi lại mã';b.disabled=false;clearInterval(cdT)}};f();cdT=setInterval(f,500)};
 const send=async(resend)=>{if(sending)return;const sb=$('#pSend'),rb=$('#pRe'),s1=$('#pS1'),s2=$('#pS2');if(!sb||!rb||!s1||!s2)return;sending=true;const inS2=!s2.hidden;const e1=$('#pE'),e2=$('#pE2');if(e1)e1.textContent='';if(e2)e2.textContent='';
  sb.disabled=true;rb.disabled=true;const t0=sb.textContent,t1=rb.textContent;sb.textContent='Đang gửi mã…';if(inS2)rb.textContent='Đang gửi mã…';
  const r=await api('pwd.start',payload());sending=false;sb.disabled=false;sb.textContent=t0;rb.disabled=false;rb.textContent=t1;if(!sb.isConnected)return;
  if(!r.ok){const er=inS2?$('#pE2'):$('#pE');if(er)er.textContent=r.error;if(inS2)cool();return}
  s1.hidden=true;s2.hidden=false;const po=$('#pO');if(po)po.value='';const pi=$('#pInfo');if(pi)pi.textContent='Mã OTP đã được gửi đến email '+r.maskedEmail+'. Vui lòng kiểm tra hộp thư (cả mục Spam).';
  const pd=$('#pDemo');if(pd)pd.innerHTML='';
  if(resend===true)toast('Đã gửi mã mới — hãy dùng mã trong email mới nhất');
  coolTill=Date.now()+30000;cool();if(po)po.focus();
  clearInterval(timer);timer=setInterval(()=>{const s=Math.max(0,Math.round((r.expiresAt-now())/1000));$('#pT')&&($('#pT').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0'));if(!s)clearInterval(timer)},500)};
 $('#pSend').onclick=()=>send(false);$('#pRe').onclick=()=>send(true);
 $('#pOk').onclick=async()=>{if(verifying)return;const okB=$('#pOk'),po=$('#pO'),e2=$('#pE2');if(!okB||!po)return;const otp=(po.value||'').replace(/\D/g,'');if(otp.length!==6){if(e2)e2.textContent='Vui lòng nhập đủ 6 số của mã OTP';return}
  verifying=true;okB.disabled=true;if(e2)e2.textContent='';
  const r=await api('pwd.verify',{role:o.role,phone:o.mode==='first'?phone0:$('#pP')?.value,otp});verifying=false;okB.disabled=false;if(!okB.isConnected)return;
  if(!r.ok){if(e2)e2.textContent=r.error;return}clearInterval(timer);clearInterval(cdT);
  const ph=o.mode==='first'?phone0:($('#pP')?.value||'');
  if(o.role==='admin'){S.admin=false;toast('Đổi mật khẩu quản trị thành công');adminLogin()}
  else{logoutQuiet();toast('Đổi mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.');loginModal(ph)}};
 $('#modal').onkeydown=e=>{if(e.key!=='Enter')return;if(!$('#pS2').hidden)$('#pOk').click();else $('#pSend').click()}})}
function logoutQuiet(){S.user=null;S.phone='';S.mustChange=false;drawTabs();countdown()}

/* ---------- ADMIN ---------- */
let AD={users:[],notices:[],stats:null},pg='dash',lastTemp=null,lastNew=null;
const LP={q:'',range:0,page:1,size:50,rows:[],total:0},AP={q:'',range:0,tool:'',event:'',phone:'',page:1,size:50,rows:[],total:0};
const TZ=()=>new Date().getTimezoneOffset();
function adminLogin(){
 modal(`<h2>Quản trị viên</h2><div class="row"><label class="f">Mật khẩu quản trị</label><input id="aW" type="password"></div><div class="err" id="aE"></div>
 <div class="acts"><button class="link" id="aF" style="margin-right:auto">Quên mật khẩu?</button><button class="btn ghost" id="aC">Đóng</button><button class="btn" id="aG">Vào quản trị</button></div>`,m=>{
 $('#aC').onclick=closeModal;$('#aF').onclick=()=>pwdFlow({role:'admin',mode:'forgot'});
 let busy=false;const go=async()=>{if(busy)return;const b=$('#aG'),wEl=$('#aW'),er=$('#aE');if(!b||!wEl)return;busy=true;if(er)er.textContent='';b.disabled=true;const r=await api('admin.login',{password:wEl.value});busy=false;b.disabled=false;if(!b.isConnected)return;if(!r.ok){if(er)er.textContent=r.error;return}
  S.admin=true;S.off=r.now-Date.now();closeModal();openAdmin()};
 $('#aG').onclick=go;m.onkeydown=e=>{if(e.key==='Enter')go()};$('#aW').focus()})}
$('#adminBtn').onclick=()=>S.admin?openAdmin():adminLogin();
async function loadAdmin(){const r=await api('admin.data',{tz:TZ()});
 if(!r.ok){if(!r.net){S.admin=false;$('#admin').classList.remove('on');adminLogin()}return false}
 AD=r;S.off=r.now-Date.now();return true}
async function loadLeads(){const r=await api('admin.leads',{q:LP.q,range:LP.range,page:LP.page,size:LP.size});if(r.ok){LP.rows=r.rows;LP.total=r.total;LP.page=r.page}else if(!r.net)toast(r.error)}
async function loadActs(){const r=await api('admin.acts',{q:AP.q,range:AP.range,tool:AP.tool,event:AP.event,phone:AP.phone,page:AP.page,size:AP.size});if(r.ok){AP.rows=r.rows;AP.total=r.total;AP.page=r.page}else if(!r.net)toast(r.error)}
async function showPage(p){if(p)pg=p;if(pg==='leads')await(LV==='leads'?loadLeads():loadX());if(pg==='acts')await loadActs();renderAdmin()}
async function openAdmin(){if(!await loadAdmin())return;$('#admin').classList.add('on');drawTabs();await showPage()}
$('#aExit').onclick=()=>{$('#admin').classList.remove('on')};
async function adminLogout(){await api('logout',{role:'admin'});S.admin=false;
 lastTemp=null;lastNew=null;AD={users:[],notices:[],stats:null};$('#admin').classList.remove('on');closeModal();
 $$('#frames iframe').forEach(f=>f.remove());Object.keys(frames).forEach(k=>delete frames[k]);showView('home');toast('Đã đăng xuất quản trị')}
$('#aOut').onclick=adminLogout;
$$('.side [data-pg]').forEach(b=>b.onclick=()=>showPage(b.dataset.pg));
setInterval(async()=>{if($('#admin').classList.contains('on')&&!$('#modal').classList.contains('on')&&['dash','leads','acts'].includes(pg)&&!document.activeElement.matches('input,select,textarea')){if(await loadAdmin())showPage()}},30000);

const day=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dl=k=>k.slice(8,10)+'/'+k.slice(5,7);
function areaChart(rows){const W=560,H=210,p=30,mx=Math.max(3,...rows.map(r=>r.v)),x=i=>p+i*(W-2*p)/(rows.length-1),y=v=>H-p-(v/mx)*(H-2*p);
 const pts=rows.map((r,i)=>x(i)+','+y(r.v)).join(' ');
 return`<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0b85a" stop-opacity=".55"/><stop offset="1" stop-color="#e0b85a" stop-opacity="0"/></linearGradient></defs>
 ${[0,.5,1].map(f=>`<line x1="${p}" x2="${W-p}" y1="${y(mx*f)}" y2="${y(mx*f)}" stroke="rgba(255,255,255,.1)"/><text x="4" y="${y(mx*f)+4}" font-size="10" fill="#9fc2b2">${Math.round(mx*f)}</text>`).join('')}
 <polygon points="${x(0)},${H-p} ${pts} ${x(rows.length-1)},${H-p}" fill="url(#ag)"/><polyline points="${pts}" fill="none" stroke="#f6e3a1" stroke-width="2.5"/>
 ${rows.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r.v)}" r="3.5" fill="#e0b85a"><title>${r.l}: ${r.v}</title></circle>${i%2?'':`<text x="${x(i)}" y="${H-8}" font-size="9" text-anchor="middle" fill="#9fc2b2">${r.l}</text>`}`).join('')}</svg>`}
function donut(parts){const tot=parts.reduce((a,b)=>a+b.v,0)||1,R=62,C=2*Math.PI*R;let off=0;
 return`<svg viewBox="0 0 300 170"><g transform="translate(90 85) rotate(-90)"><circle r="${R}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="26"/>
 ${parts.map(p=>{const l=p.v/tot*C,s=`<circle r="${R}" fill="none" stroke="${p.c}" stroke-width="26" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-off}"><title>${p.l}: ${p.v}</title></circle>`;off+=l;return s}).join('')}</g>
 <text x="90" y="92" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">${tot===1&&!parts.some(p=>p.v)?0:tot}</text>
 ${parts.map((p,i)=>`<rect x="185" y="${44+i*28}" width="12" height="12" rx="3" fill="${p.c}"/><text x="204" y="${55+i*28}" font-size="13" fill="#e6f2ec">${p.l}: ${p.v}</text>`).join('')}</svg>`}
function hbars(rows){const mx=Math.max(1,...rows.map(r=>r.v));
 return`<svg viewBox="0 0 400 ${rows.length*34+6}">${rows.map((r,i)=>`<text x="0" y="${i*34+20}" font-size="12" fill="#e6f2ec">${r.l}</text><rect x="120" y="${i*34+6}" width="${Math.max(2,r.v/mx*220)}" height="20" rx="5" fill="${r.c}"/><text x="${126+Math.max(2,r.v/mx*220)}" y="${i*34+21}" font-size="12" fill="#f6e3a1">${r.t??r.v}</text>`).join('')}</svg>`}

function userRow(u){const st=stOf(u);return`<tr><td>${esc(u.name)}</td><td>${esc(u.phone)}</td><td>${esc(u.email)}</td><td>${esc(planName(u))}</td><td>${money(u.fee)}</td><td>${fmt(u.expireAt)}</td><td><span class="tag t-${st}">${ST[st]}</span></td>
<td><button class="btn sm ghost" data-a="temp" data-id="${u.id}">Tạo MK tạm</button> <button class="btn sm" data-a="grant" data-id="${u.id}">Cấp gói</button> <button class="btn sm red" data-a="udel" data-id="${u.id}">Xoá</button></td></tr>`}

const fmtDob=d=>d?String(d).split('-').reverse().join('/'):'—';
const EV={open:'Mở công cụ',input:'Đã nhập thông tin',result:'Đã ra kết quả'};
const XP={q:'',range:0,tool:'',page:1,size:50,rows:[],total:0};let LV='tools';
async function loadX(){const r=await api('admin.acts',{q:XP.q,range:XP.range,tool:XP.tool,noopen:true,page:XP.page,size:XP.size});if(r.ok){XP.rows=r.rows;XP.total=r.total;XP.page=r.page}else if(!r.net)toast(r.error)}
function inputsText(a){const d=parseDetail(a);const o=d&&d.inputs;return o&&typeof o==='object'?Object.keys(o).map(k=>k+': '+o[k]).join(' · '):''}
function pager(w,P){const n=Math.max(1,Math.ceil(P.total/P.size));return`<div class="bar" style="margin-top:10px;justify-content:center"><button class="btn sm ghost" data-a="pg" data-w="${w}" data-d="-1" ${P.page<=1?'disabled':''}>‹ Trước</button><span style="color:#9fc2b2">Trang ${P.page} / ${n} · ${P.total} dòng</span><button class="btn sm ghost" data-a="pg" data-w="${w}" data-d="1" ${P.page>=n?'disabled':''}>Sau ›</button></div>`}
function flat(v,ind=''){if(v==null||v==='')return'';if(typeof v!=='object')return String(v);return Object.keys(v).map(k=>{const x=v[k];return typeof x==='object'&&x!==null?ind+k+':\n'+flat(x,ind+'  '):ind+k+': '+x}).join('\n')}
function parseDetail(a){try{return a.detail?JSON.parse(a.detail):null}catch(e){return a.detail}}
function inviteMsg(t){const u=location.protocol.startsWith('http')?location.href.split('#')[0].split('?')[0]:'(đường link trang web Đào Tạo Khai Minh)';
 return`Chào ${t.name||'bạn'}, tài khoản Đào Tạo Khai Minh của bạn đã sẵn sàng.\nĐăng nhập tại: ${u}\nTài khoản (số điện thoại): ${t.phone}\nMật khẩu tạm: ${t.temp}\nLần đầu đăng nhập hệ thống yêu cầu bạn đặt mật khẩu mới: mã OTP sẽ gửi về email ${t.email||'bạn đã đăng ký'} (xem cả mục Spam). Mật khẩu tối thiểu 8 ký tự, gồm chữ và số.`}

function renderAdmin(){$$('.side [data-pg]').forEach(b=>b.classList.toggle('on',b.dataset.pg===pg));
 $('#aMode').textContent=AD.version?'Máy chủ bảo vệ ✔ v'+AD.version:'Máy chủ bảo vệ ✔';
 const c=$('#aCnt'),U=AD.users,SS=AD.stats||{leads:{total:0,today:0,days:[],byDay:[],gender:{}},acts:{total:0,today:0,byDay:[],byTool:{},members:0,top:[]}};
 if(pg==='dash'){
  const days=SS.leads.days.map((k,i)=>({l:dl(k),v:SS.leads.byDay[i]})),g=SS.leads.gender;
  const sc={active:0,soon:0,expired:0,none:0};U.forEach(u=>sc[stOf(u)]++);
  const rev=U.reduce((a,u)=>a+(u.fee||0),0),byPlan={};U.forEach(u=>(u.grants||[]).forEach(x=>{if(x.kind==='paid'){const k=x.amount+' tháng';byPlan[k]=(byPlan[k]||0)+x.fee}}));
  const res=Object.values(SS.acts.byTool).reduce((a,t)=>a+t.result,0);
  c.innerHTML=`<h1>Tổng quan<span style="display:flex;gap:8px"><button class="btn sm ghost" data-a="refresh">↻ Làm mới</button><button class="btn sm ghost" data-a="health">🩺 Kiểm tra hệ thống</button><button class="btn sm" data-a="xls" data-s="all">⬇ Xuất Excel (tất cả)</button></span></h1>
  <div class="kpis"><div class="kpi" style="--c:#e0b85a"><small>Khách để lại thông tin</small><b>${SS.leads.total}</b></div><div class="kpi" style="--c:#4dd6a0"><small>Nhập hôm nay</small><b>${SS.leads.today}</b></div>
  <div class="kpi" style="--c:#5aa9ff"><small>Tài khoản thành viên</small><b>${U.length}</b></div><div class="kpi" style="--c:#4dd6a0"><small>Đang hoạt động</small><b>${sc.active+sc.soon}</b></div>
  <div class="kpi" style="--c:#ff6b6b"><small>Sắp hết hạn &lt; 24 giờ</small><b>${sc.soon}</b></div><div class="kpi" style="--c:#f6e3a1"><small>Phí đã chuyển</small><b style="font-size:21px">${money(rev)}</b></div>
  <div class="kpi" style="--c:#c9a7ff"><small>Lượt dùng công cụ</small><b>${SS.acts.total}</b></div><div class="kpi" style="--c:#7fe0ff"><small>Kết quả đã lưu</small><b>${res}</b></div></div>
  <div class="grid2"><div class="pan"><h3>Khách nhập thông tin — 14 ngày gần nhất</h3>${days.length?areaChart(days):''}</div><div class="pan"><h3>Giới tính khách</h3>${donut([{l:'Nam',v:g.Nam||0,c:'#5aa9ff'},{l:'Nữ',v:g['Nữ']||0,c:'#f08fb0'},{l:'Khác',v:g.Khác||0,c:'#e0b85a'}])}</div></div>
  <div class="grid3"><div class="pan"><h3>Tình trạng tài khoản</h3>${hbars([{l:'Hoạt động',v:sc.active,c:'#2fbf86'},{l:'Sắp hết hạn',v:sc.soon,c:'#ff5d5d'},{l:'Đã hết hạn',v:sc.expired,c:'#8a3a3a'},{l:'Chưa cấp gói',v:sc.none,c:'#6c7f77'}])}</div>
  <div class="pan"><h3>Phí đã chuyển theo gói chính</h3>${Object.keys(byPlan).length?hbars(Object.keys(byPlan).map(k=>({l:k,v:byPlan[k],t:money(byPlan[k]),c:'#e0b85a'}))):'<p style="color:#9fc2b2">Chưa có tài khoản trả phí.</p>'}</div></div>
  <div class="pan" style="margin-top:12px"><h3>Báo cáo tài khoản sắp hết hạn (trong 3 ngày) và đã hết hạn</h3>${(()=>{const e=U.filter(u=>u.expireAt&&u.expireAt-now()<3*86400000).sort((a,b)=>a.expireAt-b.expireAt);return e.length?'<div class="tw"><table><tr><th>Họ tên</th><th>SĐT</th><th>Hết hạn</th><th>Còn lại</th><th>Trạng thái</th><th></th></tr>'+e.map(u=>{const s=stOf(u);return`<tr><td>${esc(u.name)}</td><td>${esc(u.phone)}</td><td>${fmt(u.expireAt)}</td><td>${s==='expired'?'—':left(u.expireAt-now())}</td><td><span class="tag t-${s}">${ST[s]}</span></td><td><button class="btn sm" data-a="grant" data-id="${u.id}">Gia hạn</button></td></tr>`}).join('')+'</table></div>':'<p style="color:#9fc2b2;margin:0">Không có tài khoản nào sắp hết hạn.</p>'})()}</div>`}
 if(pg==='leads'&&LV==='tools'){
  c.innerHTML=`<h1>Khách đã xem<button class="btn sm" data-a="xls" data-s="viewed">⬇ Xuất Excel</button></h1>
  <div class="bar"><button class="btn sm" data-a="lv" data-v="tools">Dữ liệu khách nhập theo từng phần</button><button class="btn sm ghost" data-a="lv" data-v="leads">Khách để lại thông tin (trang chủ)</button></div>
  <div class="bar"><input id="xQ" placeholder="Tìm tên / SĐT / kết quả" value="${esc(XP.q)}"><select id="xT"><option value="">Mọi phần (công cụ)</option>${TOOLS.map(t=>`<option value="${t[0]}" ${XP.tool===t[0]?'selected':''}>${esc(t[1])}</option>`).join('')}</select>
  <select id="xR"><option value="0">Tất cả thời gian</option><option value="1" ${XP.range===1?'selected':''}>24 giờ</option><option value="7" ${XP.range===7?'selected':''}>7 ngày</option><option value="30" ${XP.range===30?'selected':''}>30 ngày</option></select></div>
  <div class="tw"><table><tr><th>Thời gian</th><th>Phần khách nhập</th><th>Thành viên</th><th>SĐT</th><th>Người được xem</th><th>Ngày sinh</th><th>Thông tin khách đã nhập</th><th>Kết quả chính</th><th></th></tr>
  ${XP.rows.map((a,i)=>`<tr><td>${fmt(a.at)}</td><td><b>${esc(TN[a.tool]||a.tool)}</b><br><small>${EV[a.event]||a.event}</small></td><td>${esc(a.name)}</td><td>${esc(a.phone)}</td><td>${esc(a.who||'—')}</td><td>${a.dob?fmtDob(a.dob):'—'}</td><td style="white-space:normal;min-width:240px">${esc(inputsText(a)||'—')}</td><td style="white-space:normal;min-width:180px">${esc(a.headline||'—')}</td><td>${a.detail?`<button class="btn sm ghost" data-a="xdet" data-i="${i}">Chi tiết</button>`:''}</td></tr>`).join('')||'<tr><td colspan="9">Chưa có khách nào nhập dữ liệu ở các công cụ.</td></tr>'}</table></div>${pager('x',XP)}`;
  let tm;$('#xQ').oninput=e=>{clearTimeout(tm);const v=e.target.value;tm=setTimeout(async()=>{XP.q=v;XP.page=1;const p=v.length;await loadX();renderAdmin();const f=$('#xQ');f.focus();f.setSelectionRange(p,p)},350)};
  $('#xT').onchange=async e=>{XP.tool=e.target.value;XP.page=1;await loadX();renderAdmin()};$('#xR').onchange=async e=>{XP.range=+e.target.value;XP.page=1;await loadX();renderAdmin()}}
 if(pg==='leads'&&LV==='leads'){
  c.innerHTML=`<h1>Khách đã xem<button class="btn sm" data-a="xls" data-s="viewed">⬇ Xuất Excel</button></h1><div class="bar"><button class="btn sm ghost" data-a="lv" data-v="tools">Dữ liệu khách nhập theo từng phần</button><button class="btn sm" data-a="lv" data-v="leads">Khách để lại thông tin (trang chủ)</button></div><div class="bar"><input id="fQ" placeholder="Tìm tên / số điện thoại" value="${esc(LP.q)}"><select id="fR"><option value="0">Tất cả thời gian</option><option value="7" ${LP.range===7?'selected':''}>7 ngày</option><option value="30" ${LP.range===30?'selected':''}>30 ngày</option></select><span style="color:#9fc2b2">${LP.total} / ${SS.leads.total} khách</span></div>
  <div class="tw"><table><tr><th>STT</th><th>Thời gian nhập</th><th>Họ tên</th><th>Ngày sinh</th><th>Giới tính</th><th>Số điện thoại</th><th>Câu hỏi</th><th>Nguồn</th><th></th></tr>
  ${LP.rows.map((l,i)=>`<tr><td>${(LP.page-1)*LP.size+i+1}</td><td>${fmt(l.at)}</td><td>${esc(l.name)}</td><td>${fmtDob(l.dob)}</td><td>${esc(l.gender)}</td><td>${esc(l.phone)}</td><td style="white-space:normal;min-width:180px">${esc(l.question||'')}</td><td>${esc(l.source)}</td><td><button class="btn sm red" data-a="ldel" data-id="${l.id}">Xoá</button></td></tr>`).join('')||'<tr><td colspan="9">Chưa có khách nào nhập thông tin.</td></tr>'}</table></div>${pager('leads',LP)}`;
  let tm;$('#fQ').oninput=e=>{clearTimeout(tm);const v=e.target.value;tm=setTimeout(async()=>{LP.q=v;LP.page=1;const p=v.length;await loadLeads();renderAdmin();const f=$('#fQ');f.focus();f.setSelectionRange(p,p)},350)};
  $('#fR').onchange=async e=>{LP.range=+e.target.value;LP.page=1;await loadLeads();renderAdmin()}}
 if(pg==='acts'){
  const A=SS.acts,rows=TOOLS.map(t=>({k:t[0],n:t[1],o:A.byTool[t[0]]?.open||0,r:A.byTool[t[0]]?.result||0}));
  const days=SS.leads.days.map((k,i)=>({l:dl(k),v:A.byDay[i]||0})),res=rows.reduce((a,r)=>a+r.r,0),opn=rows.reduce((a,r)=>a+r.o,0);
  c.innerHTML=`<h1>Hoạt động &amp; báo cáo khách dùng công cụ<span style="display:flex;gap:8px"><button class="btn sm ghost" data-a="refresh">↻ Làm mới</button><button class="btn sm" data-a="xls" data-s="acts">⬇ Xuất Excel báo cáo</button></span></h1>
  <div class="kpis"><div class="kpi" style="--c:#e0b85a"><small>Lượt mở công cụ</small><b>${opn}</b></div><div class="kpi" style="--c:#4dd6a0"><small>Kết quả đã lưu</small><b>${res}</b></div><div class="kpi" style="--c:#5aa9ff"><small>Thành viên đã dùng</small><b>${A.members}</b></div><div class="kpi" style="--c:#c9a7ff"><small>Hoạt động hôm nay</small><b>${A.today}</b></div></div>
  <div class="grid2"><div class="pan"><h3>Hoạt động 14 ngày gần nhất</h3>${days.length?areaChart(days):''}</div><div class="pan"><h3>Lượt mở theo công cụ</h3>${hbars(rows.map(r=>({l:r.n,v:r.o,c:'#e0b85a'})))}</div></div>
  <div class="grid3"><div class="pan"><h3>Tổng hợp theo công cụ</h3><div class="tw"><table><tr><th>Công cụ</th><th>Lượt mở</th><th>Kết quả</th><th>Tỉ lệ</th></tr>${rows.map(r=>`<tr><td>${esc(r.n)}</td><td>${r.o}</td><td>${r.r}</td><td>${r.o?Math.round(r.r/r.o*100)+'%':'—'}</td></tr>`).join('')}</table></div></div>
  <div class="pan"><h3>Thành viên dùng nhiều nhất</h3><div class="tw"><table><tr><th>Thành viên</th><th>SĐT</th><th>Mở</th><th>Kết quả</th><th>Gần nhất</th><th></th></tr>${A.top.map(m=>`<tr><td>${esc(m.name)}</td><td>${esc(m.phone)}</td><td>${m.open}</td><td>${m.result}</td><td>${fmt(m.last)}</td><td><button class="btn sm ghost" data-a="actmem" data-ph="${esc(m.phone)}">Xem</button></td></tr>`).join('')||'<tr><td colspan="6">Chưa có hoạt động.</td></tr>'}</table></div></div></div>
  <div class="pan" style="margin-top:12px"><h3>Chi tiết khách đã xem / đã ra kết quả${AP.phone?` — thành viên ${esc(AP.phone)} <button class="btn sm ghost" data-a="actclr">Bỏ lọc</button>`:''}</h3>
  <div class="bar"><input id="aQ" placeholder="Tìm tên / SĐT / kết quả" value="${esc(AP.q)}"><select id="aT"><option value="">Mọi công cụ</option>${TOOLS.map(t=>`<option value="${t[0]}" ${AP.tool===t[0]?'selected':''}>${esc(t[1])}</option>`).join('')}</select>
  <select id="aE"><option value="">Mọi sự kiện</option><option value="open" ${AP.event==='open'?'selected':''}>Mở công cụ</option><option value="input" ${AP.event==='input'?'selected':''}>Đã nhập thông tin</option><option value="result" ${AP.event==='result'?'selected':''}>Đã ra kết quả</option></select>
  <select id="aR"><option value="0">Tất cả thời gian</option><option value="1" ${AP.range===1?'selected':''}>24 giờ</option><option value="7" ${AP.range===7?'selected':''}>7 ngày</option><option value="30" ${AP.range===30?'selected':''}>30 ngày</option></select></div>
  <div class="tw"><table><tr><th>Thời gian</th><th>Thành viên</th><th>SĐT</th><th>Công cụ</th><th>Sự kiện</th><th>Người được xem</th><th>Ngày sinh</th><th>Kết quả chính</th><th></th></tr>
  ${AP.rows.map((a,i)=>`<tr><td>${fmt(a.at)}</td><td>${esc(a.name)}</td><td>${esc(a.phone)}</td><td>${esc(TN[a.tool]||a.tool)}</td><td><span class="tag ${a.event==='result'?'t-active':'t-none'}">${EV[a.event]||a.event}</span></td><td>${esc(a.who||'—')}</td><td>${a.dob?fmtDob(a.dob):'—'}</td><td style="white-space:normal;min-width:200px">${esc(a.headline||'—')}</td><td>${a.detail?`<button class="btn sm ghost" data-a="actdet" data-i="${i}">Chi tiết</button>`:''}</td></tr>`).join('')||'<tr><td colspan="9">Chưa có hoạt động nào.</td></tr>'}</table></div>${pager('acts',AP)}</div>`;
  let tm;$('#aQ').oninput=e=>{clearTimeout(tm);const v=e.target.value;tm=setTimeout(async()=>{AP.q=v;AP.page=1;const p=v.length;await loadActs();renderAdmin();const f=$('#aQ');f.focus();f.setSelectionRange(p,p)},350)};
  [['aT','tool'],['aE','event']].forEach(([i,k])=>$('#'+i).onchange=async e=>{AP[k]=e.target.value;AP.page=1;await loadActs();renderAdmin()});
  $('#aR').onchange=async e=>{AP.range=+e.target.value;AP.page=1;await loadActs();renderAdmin()}}
 if(pg==='users'){
  c.innerHTML=`<h1>Quản lý tài khoản<button class="btn sm" data-a="xls" data-s="users">⬇ Xuất Excel</button></h1>
  <div class="pan" style="margin-bottom:14px"><h3>Tạo tài khoản thành viên</h3><div class="frm" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">
  <div><label class="f">Họ và tên</label><input id="nName"></div><div><label class="f">Ngày tháng năm sinh</label><input id="nDob" type="date"></div>
  <div><label class="f">Giới tính</label><select id="nGen"><option value="">Chọn…</option><option>Nam</option><option>Nữ</option><option>Khác</option></select></div>
  <div><label class="f">Số điện thoại (tài khoản đăng nhập)</label><input id="nPhone" inputmode="tel"></div><div><label class="f">Email nhận OTP</label><input id="nMail" type="email"></div>
  <div><label class="f">Gói sử dụng</label><select id="nK"><option value="">Chưa cấp gói</option><option value="trial">Dùng thử (miễn phí)</option><option value="paid">Chính thức (thu phí)</option></select></div>
  <div id="nAw" hidden><label class="f">Thời hạn</label><select id="nA"></select></div><div id="nFw" hidden><label class="f">Số phí khách đã chuyển (đồng)</label><input id="nF" inputmode="numeric" placeholder="VD: 1500000"></div></div>
  <div class="err" id="nE"></div><div style="margin-top:10px"><button class="btn" data-a="ucreate">Khởi tạo tài khoản + tạo mật khẩu tạm</button></div>
  ${lastTemp?`<div class="demo" style="margin-top:12px"><b>${esc(lastTemp.name||'')}</b> — tài khoản <b>${esc(lastTemp.phone)}</b> · mật khẩu tạm: <b style="font-size:20px;letter-spacing:2px">${esc(lastTemp.temp)}</b> <button class="btn sm ghost" data-a="copy">Sao chép mật khẩu</button> <button class="btn sm" data-a="copymsg">Sao chép tin nhắn gửi khách</button>
  <textarea id="tmsg" readonly rows="7" style="margin-top:8px">${esc(inviteMsg(lastTemp))}</textarea><small>Chỉ hiển thị 1 lần. Khách đăng nhập bằng SĐT + mật khẩu tạm, rồi đặt mật khẩu mới và xác nhận OTP gửi về email.</small></div>`:''}</div>
  <div class="tw"><table><tr><th>Họ tên</th><th>SĐT</th><th>Email</th><th>Gói</th><th>Phí đã chuyển</th><th>Hết hạn</th><th>Trạng thái</th><th>Thao tác</th></tr>${U.map(userRow).join('')||'<tr><td colspan="8">Chưa có tài khoản.</td></tr>'}</table></div>`;
  const fl=()=>{const k=$('#nK').value,p=k==='paid';$('#nAw').hidden=!k;$('#nFw').hidden=!p;if(k)$('#nA').innerHTML=(p?[1,3,6,12]:[3,5,7]).map(n=>`<option value="${n}">${n} ${p?'tháng':'ngày'}</option>`).join('')};$('#nK').onchange=fl}
 if(pg==='notes'){
  c.innerHTML=`<h1>Thông báo đến thành viên</h1><div class="pan" style="margin-bottom:14px"><div class="frm"><div class="full"><label class="f">Tiêu đề / ghi chú ngắn</label><input id="tT"></div>
  <div class="full"><label class="f">Nội dung văn bản</label><textarea id="tX" rows="4"></textarea></div><div><label class="f">Hình ảnh (tuỳ chọn)</label><input id="tI" type="file" accept="image/*"></div>
  <div><label class="f">Gửi đến</label><select id="tG"><option value="all">Tất cả thành viên</option>${AD.users.map(u=>`<option value="${esc(u.phone)}">${esc(u.name)} — ${esc(u.phone)}</option>`).join('')}</select></div></div>
  <div class="err" id="tE"></div><div style="margin-top:10px"><button class="btn" data-a="nsend">Gửi thông báo</button></div></div>
  ${AD.notices.map(n=>`<div class="nt"><h4>${esc(n.title||'Thông báo')}</h4><time>${fmt(n.at)} · gửi đến ${n.target==='all'?'tất cả':esc(n.target)}</time>${n.text?`<p>${esc(n.text)}</p>`:''}${n.image?`<img src="${esc(n.image)}" style="max-height:160px" alt="">`:''}<div><button class="btn sm red" data-a="ndel" data-id="${n.id}">Xoá</button></div></div>`).join('')||'<div class="nt">Chưa có thông báo.</div>'}`}}

function compress(file){return new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{let w=Math.min(900,im.width),h=im.height*w/im.width;const cv=document.createElement('canvas');
 for(let q=.8;q>=.3;q-=.1){cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);const d=cv.toDataURL('image/jpeg',q);if(d.length<=140000)return res(d)}w*=.7;h*=.7;cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);res(cv.toDataURL('image/jpeg',.4))};im.onerror=()=>rej();im.src=u})}
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},500)}
async function fetchAll(what){let out=[],from=0,total=1;while(from<total){const r=await api('admin.export',{what,from,limit:5000});if(!r.ok)throw new Error(r.error||'Không tải được dữ liệu');total=r.total;if(!r.rows.length)break;out=out.concat(r.rows);from+=r.rows.length}return out}
const xlsReady=()=>new Promise(res=>{let n=0;const t=setInterval(()=>{if(window.XLSX||++n>30){clearInterval(t);res(!!window.XLSX)}},100)});
async function exportXls(scope){const stamp=day(now());toast('Đang chuẩn bị file Excel…');
 try{const sheets=[],U=AD.users;
  if(scope==='all'||scope==='leads'||scope==='viewed'){const L=await fetchAll('leads');
   sheets.push(['Khách để lại thông tin',[['STT','Thời gian nhập','Họ tên','Ngày sinh','Giới tính','Số điện thoại','Câu hỏi','Nguồn']].concat(L.map((l,i)=>[i+1,fmt(l.at),l.name,fmtDob(l.dob),l.gender,String(l.phone),l.question||'',l.source]))])}
  if(scope==='all'||scope==='users'){
   sheets.push(['Tài khoản',[['Họ tên','Ngày sinh','Giới tính','SĐT','Email','Gói','Phí đã chuyển (đ)','Hết hạn','Trạng thái']].concat(U.map(u=>[u.name,fmtDob(u.dob),u.gender,String(u.phone),u.email,planName(u),u.fee||0,fmt(u.expireAt),ST[stOf(u)]]))]);
   const C=[['Họ tên','SĐT','Ngày cấp','Loại','Thời hạn','Phí đã chuyển (đ)','Từ','Đến','Ghi chú']];U.forEach(u=>(u.grants||[]).forEach(g=>C.push([u.name,String(u.phone),fmt(g.at),g.kind==='trial'?'Dùng thử':'Chính thức',g.amount+(g.kind==='trial'?' ngày':' tháng'),g.fee,fmt(g.from),fmt(g.to),g.note||''])));sheets.push(['Lịch sử cấp gói',C])}
  if(scope==='viewed'){const A0=(await fetchAll('acts')).filter(a=>a.event!=='open');
   sheets.push(['Khách nhập theo công cụ',[['STT','Thời gian','Phần khách nhập (công cụ)','Thành viên','SĐT thành viên','Sự kiện','Người được xem','Ngày sinh','Kết quả chính','Thông tin khách đã nhập','Chi tiết']].concat(A0.map((a,i)=>[i+1,fmt(a.at),TN[a.tool]||a.tool,a.name,String(a.phone),EV[a.event]||a.event,a.who||'',a.dob?fmtDob(a.dob):'',a.headline||'',inputsText(a),flat(parseDetail(a))]))])}
  if(scope==='all'||scope==='acts'){const A=await fetchAll('acts');
   sheets.push(['Hoạt động',[['STT','Thời gian','Thành viên','SĐT thành viên','Công cụ','Sự kiện','Người được xem','Ngày sinh','Kết quả chính','Chi tiết']].concat(A.map((a,i)=>[i+1,fmt(a.at),a.name,String(a.phone),TN[a.tool]||a.tool,EV[a.event]||a.event,a.who||'',a.dob?fmtDob(a.dob):'',a.headline||'',flat(parseDetail(a))]))]);
   const T=TOOLS.map(t=>{const x=A.filter(a=>a.tool===t[0]),o=x.filter(a=>a.event==='open').length,r=x.filter(a=>a.event==='result').length;return[t[1],o,r,new Set(x.map(a=>a.phone)).size,o?Math.round(r/o*100)+'%':'']});
   sheets.push(['Tổng hợp công cụ',[['Công cụ','Lượt mở','Kết quả đã lưu','Số thành viên dùng','Tỉ lệ ra kết quả']].concat(T)]);
   const M={};A.forEach(a=>{const m=M[a.phone]||(M[a.phone]={n:a.name,p:a.phone,t:{},last:0});const k=m.t[a.tool]||(m.t[a.tool]=[0,0]);if(a.event!=='input')k[a.event==='result'?1:0]++;if(a.at>m.last)m.last=a.at});
   sheets.push(['Tổng hợp thành viên',[['Họ tên','SĐT'].concat(...TOOLS.map(t=>[t[1]+' (mở)',t[1]+' (kết quả)'])).concat(['Dùng gần nhất'])].concat(Object.values(M).sort((a,b)=>b.last-a.last).map(m=>[m.n,String(m.p)].concat(...TOOLS.map(t=>m.t[t[0]]||[0,0])).concat([fmt(m.last)])))])}
  const nm={all:'khai-minh-tat-ca',leads:'khach-de-lai-thong-tin',viewed:'khach-da-xem',users:'tai-khoan',acts:'bao-cao-hoat-dong'}[scope]||'khai-minh';
  if(await xlsReady()){const wb=XLSX.utils.book_new();sheets.forEach(s=>{const ws=XLSX.utils.aoa_to_sheet(s[1]);ws['!cols']=s[1][0].map(()=>({wch:22}));XLSX.utils.book_append_sheet(wb,ws,s[0])});XLSX.writeFile(wb,nm+'-'+stamp+'.xlsx');toast('Đã xuất file Excel')}
  else{const csv=r=>'\ufeff'+r.map(x=>x.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');sheets.forEach(s=>download(nm+'-'+s[0]+'-'+stamp+'.csv',new Blob([csv(s[1])],{type:'text/csv'})));toast('Không tải được thư viện Excel — đã xuất CSV (mở bằng Excel)')}
 }catch(e){toast('Xuất Excel lỗi: '+(e.message||e))}}
function grantModal(id){const u=AD.users.find(x=>x.id===id);
 modal(`<h2>Cấp / gia hạn gói</h2><p style="margin-top:0">${esc(u.name)} — ${esc(u.phone)}<br>Hết hạn hiện tại: ${fmt(u.expireAt)}</p>
 <div class="row"><label class="f">Loại gói</label><select id="gK"><option value="trial">Dùng thử (không thu phí)</option><option value="paid">Tài khoản chính (thu phí)</option></select></div>
 <div class="row"><label class="f">Thời hạn</label><select id="gA"></select></div><div class="row" id="gFw" hidden><label class="f">Số phí khách đã chuyển (đồng)</label><input id="gF" inputmode="numeric" placeholder="VD: 1500000"></div>
 <div class="row"><label class="f">Ghi chú (tuỳ chọn)</label><input id="gN"></div><div class="err" id="gE"></div><div class="acts"><button class="btn ghost" id="gC">Đóng</button><button class="btn" id="gOk">Xác nhận cấp gói</button></div>`,()=>{
 const fill=()=>{const p=$('#gK').value==='paid';$('#gA').innerHTML=(p?[1,3,6,12]:[3,5,7]).map(n=>`<option value="${n}">${n} ${p?'tháng':'ngày'}</option>`).join('');$('#gFw').hidden=!p};
 $('#gK').onchange=fill;fill();$('#gC').onclick=closeModal;
 $('#gOk').onclick=async()=>{const r=await api('admin.user.grant',{id,kind:$('#gK').value,amount:$('#gA').value,fee:($('#gF').value||'0').replace(/\D/g,''),note:$('#gN').value});
  if(!r.ok)return $('#gE').textContent=r.error;closeModal();toast('Đã cấp gói');await loadAdmin();await showPage()}})}
$('#aCnt').onclick=async e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,id=b.dataset.id;
 if(a==='refresh'){await loadAdmin();await showPage();return toast('Đã làm mới')}
 if(a==='xls')return exportXls(b.dataset.s||'all');
 if(a==='health'||a==='testmail'){const r=a==='health'?await api('admin.health',{}):await api('admin.testmail',{});
  if(a==='testmail')return toast(r.ok?'Đã gửi mail thử đến '+r.to+' — hãy kiểm tra hộp thư (cả Spam)':r.error);
  if(!r.ok)return toast(r.error);
  return modal(`<h2>Kiểm tra hệ thống</h2><div class="demo" style="white-space:pre-wrap">Phiên bản máy chủ: ${esc(r.version)}\nKhách để lại thông tin: ${r.leads}\nHoạt động đã lưu: ${r.acts}\nTài khoản: ${r.users}\nMail OTP gửi từ: ${esc(r.sendMail)} (tài khoản Google triển khai)\nMail quản trị nhận OTP: ${esc(r.adminMail)}\nHạn mức gửi mail còn lại hôm nay: ${r.mailQuota==null?'không rõ':r.mailQuota}\nGoogle Sheet lưu dữ liệu: ${esc(r.sheetUrl||'—')}</div><div class="acts"><button class="btn ghost" id="hT">Gửi mail thử</button><button class="btn" id="hX">Đóng</button></div>`,()=>{$('#hX').onclick=closeModal;$('#hT').onclick=async()=>{const tb=$('#hT');if(!tb)return;tb.disabled=true;const x=await api('admin.testmail',{});tb.disabled=false;toast(x.ok?'Đã gửi mail thử đến '+x.to+' — kiểm tra hộp thư (cả Spam)':x.error)}})}
 if(a==='lv'){LV=b.dataset.v;return showPage()}
 if(a==='pg'){const P=b.dataset.w==='leads'?LP:b.dataset.w==='x'?XP:AP;P.page=Math.max(1,P.page+(+b.dataset.d));return showPage()}
 if(a==='actmem'){AP.phone=b.dataset.ph;AP.page=1;return showPage()}
 if(a==='actclr'){AP.phone='';AP.page=1;return showPage()}
 if(a==='actdet'||a==='xdet'){const x=(a==='xdet'?XP:AP).rows[+b.dataset.i];if(!x)return;const dt=parseDetail(x);
  return modal(`<h2>${esc(TN[x.tool]||x.tool)} — ${EV[x.event]||x.event}</h2><p style="margin-top:0;color:#9fc2b2">${fmt(x.at)} · ${esc(x.name)} (${esc(x.phone)})</p>
  <div class="demo" style="white-space:pre-wrap;max-height:55vh;overflow:auto">${esc([x.who&&'Người được xem: '+x.who,x.dob&&'Ngày sinh: '+fmtDob(x.dob),x.headline&&'Kết quả chính: '+x.headline,'',flat(dt)].filter(v=>v!==''&&v!==undefined&&v!==false).join('\n'))}</div><div class="acts"><button class="btn" id="dX">Đóng</button></div>`,()=>{$('#dX').onclick=closeModal})}
 if(a==='copy')return copy(lastTemp.temp);
 if(a==='copymsg')return copy(inviteMsg(lastTemp));
 if(a==='ucreate'){if(b.disabled)return;b.disabled=true;const er=$('#nE');er.textContent='';
  try{const r=await api('admin.user.create',{name:$('#nName').value,dob:$('#nDob').value,gender:$('#nGen').value,phone:$('#nPhone').value,email:$('#nMail').value,kind:$('#nK').value,amount:$('#nA').value,fee:($('#nF').value||'0').replace(/\D/g,'')});
   if(!r.ok)return er.textContent=r.error;
   const t=await api('admin.user.temp',{id:r.user.id});
   if(!t.ok){lastNew=r.user;lastTemp=null;toast('Đã tạo tài khoản nhưng chưa tạo được mật khẩu tạm: '+t.error)}
   else{lastTemp={...t,name:r.user.name,email:r.user.email};lastNew=null;toast('Đã khởi tạo tài khoản và mật khẩu tạm')}
   await loadAdmin();return renderAdmin()}finally{b.disabled=false}}
 if(a==='temp'){const r=await api('admin.user.temp',{id});if(!r.ok)return toast(r.error);const u=AD.users.find(x=>x.id===id)||{};lastTemp={...r,name:u.name,email:u.email};lastNew=null;pg='users';await loadAdmin();return renderAdmin()}
 if(a==='grant')return grantModal(id);
 if(a==='udel'||a==='ldel'||a==='ndel'){if(!confirm('Xoá mục này? Hành động không thể hoàn tác.'))return;
  const r=await api(a==='udel'?'admin.user.delete':a==='ldel'?'admin.lead.delete':'admin.notice.delete',{id});if(!r.ok)return toast(r.error);if(a==='udel'&&lastTemp&&AD.users.find(x=>x.id===id)?.phone===lastTemp.phone)lastTemp=null;await loadAdmin();await showPage();return toast('Đã xoá')}
 if(a==='nsend'){let img='';const f=$('#tI').files[0];if(f){try{img=await compress(f)}catch(x){return $('#tE').textContent='Không đọc được hình ảnh'}}
  const r=await api('admin.notice.create',{title:$('#tT').value,text:$('#tX').value,target:$('#tG').value,image:img});
  if(!r.ok)return $('#tE').textContent=r.error;toast('Đã gửi thông báo');await loadAdmin();renderAdmin()}};

/* ---------- Khởi động ---------- */
(async function(){
 drawTabs();requestAnimationFrame(tick);flushQ();setInterval(flushQ,30000);setInterval(flushActs,30000);
 try{localStorage.removeItem('km_ut');sessionStorage.removeItem('km_at')}catch(e){}
 const sr=await api('session.restore',{});
 if(sr&&sr.ok){
  if(sr.now)S.off=sr.now-Date.now();
  if(sr.user){S.user=sr.user;S.notices=sr.notices||[]}
  if(sr.admin){S.admin=true}
 }
 drawTabs();countdown();setInterval(refreshMe,60000);flushActs()})();
})();
