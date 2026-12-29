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

/* ---------- Tab, cổng nhập thông tin bắt buộc & iframe bảo vệ ---------- */
const TOOLS=[['tsh','Thần số học'],['tv','Tử vi'],['disc','DISC'],['kid','DISC KID'],['hd','Human Design'],['aq','IQ · EQ · AQ'],['hs','Năng lực học sinh']];
const TN=Object.fromEntries(TOOLS);
const PROG_COLORS={
 'Thần số học':'#e0b85a',
 'Tử vi':'#34d399',
 'DISC':'#60a5fa',
 'DISC KID':'#f472b6',
 'Human Design':'#a78bfa',
 'IQ · EQ · AQ':'#38bdf8',
 'Năng lực học sinh':'#fb923c',
 'Trang chủ':'#94a3b8'
};
const PROG_LIST=[...TOOLS.map(t=>t[1]),'Trang chủ'];
const TOOL_META=[
 {k:'tsh',num:'01',cat:'self',catLabel:'Khám phá bản thân',name:'Thần số học',sub:'Bản đồ Pythagoras & 3D',desc:'Phân tích 7 con số cốt lõi, Ma trận Lo Shu, đỉnh cao – thử thách và báo cáo cá nhân hoá chuyên sâu.',placeholder:'VD: Xem đường đời, sứ mệnh, năm cá nhân 2026 hoặc định hướng sự nghiệp…',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><polygon points="12 6 17.5 15.5 6.5 15.5 12 6"/><circle cx="12" cy="12.5" r="1.4" fill="currentColor" stroke="none"/></svg>'},
 {k:'tv',num:'02',cat:'self',catLabel:'Khám phá bản thân',name:'Tử vi',sub:'Lá số & vận hạn trọn đời',desc:'An sao lập lá số Tử Vi đầy đủ 12 cung mệnh, phân tích đại vận – tiểu vận và luận giải định hướng.',placeholder:'VD: Xem lá số tổng quan, công danh, tài lộc, gia đạo hoặc vận hạn năm nay…',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/></svg>'},
 {k:'disc',num:'03',cat:'behav',catLabel:'Tính cách & Hành vi',name:'DISC',sub:'4 nhóm phong cách hành vi',desc:'Đo lường xu hướng D · I · S · C giúp tối ưu giao tiếp, phong cách lãnh đạo, bán hàng và làm việc nhóm.',placeholder:'VD: Đánh giá phong cách lãnh đạo, giao tiếp đội nhóm hoặc bán hàng…',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/></svg>'},
 {k:'kid',num:'04',cat:'behav',catLabel:'Tính cách & Hành vi',name:'DISC KID',sub:'Thấu hiểu trẻ nhỏ',desc:'Nhận diện tính cách tự nhiên của trẻ em để cha mẹ và giáo viên đồng hành, khích lệ đúng cách.',placeholder:'VD: Thấu hiểu tính cách con, cách giao tiếp và tạo động lực học tập…',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20v-7"/><path d="M12 13c0-4.2 3-7 7-7 0 4-2.8 7-7 7Z"/><path d="M12 15c0-3.5-2.6-6-6-6 0 3.4 2.5 6 6 6Z"/><path d="M7 20h10"/></svg>'},
 {k:'hd',num:'05',cat:'self',catLabel:'Khám phá bản thân',name:'Human Design',sub:'Bản đồ thiết kế con người',desc:'Giải mã nhóm năng lượng, 9 trung tâm, chiến lược ra quyết định và thẩm quyền nội tâm riêng biệt.',placeholder:'VD: Giải mã nhóm năng lượng, chiến lược sống và thẩm quyền nội tâm…',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2.5 19.5 12 12 21.5 4.5 12 12 2.5"/><path d="M12 2.5v19M6.8 9h10.4M6.8 15h10.4"/></svg>'},
 {k:'aq',num:'06',cat:'growth',catLabel:'Trí tuệ & Học tập',name:'IQ · EQ · AQ',sub:'3 chỉ số cốt lõi',desc:'Đánh giá toàn diện trí tuệ logic (IQ), trí tuệ cảm xúc (EQ) và bản lĩnh vượt nghịch cảnh (AQ).',placeholder:'VD: Đánh giá chỉ số IQ · EQ · AQ và kế hoạch rèn luyện bản lĩnh…',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 20 8.5 17 18.5 7 18.5 4 8.5 12 3"/><polygon points="12 7.5 16 10.5 14.5 15.5 9.5 15.5 8 10.5 12 7.5"/></svg>'},
 {k:'hs',num:'07',cat:'growth',catLabel:'Trí tuệ & Học tập',name:'Năng lực học sinh',sub:'Đánh giá & định hướng học tập',desc:'Khảo sát điểm mạnh nhận thức, phương pháp tiếp thu hiệu quả và gợi ý lộ trình phát triển học sinh.',placeholder:'VD: Đánh giá năng lực học tập, chọn khối thi hoặc lộ trình phát triển…',ico:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7.5 12 3l10 4.5L12 12 2 7.5Z"/><path d="M6 9.5v6c0 1.8 2.7 3.5 6 3.5s6-1.7 6-3.5v-6"/><path d="M22 7.5v6.5"/></svg>'}
];
const TOOL_MAP=Object.fromEntries(TOOL_META.map(x=>[x.k,x]));
const DASH_CATS=[['all','Tất cả (7)'],['self','Khám phá bản thân'],['behav','Tính cách & Hành vi'],['growth','Trí tuệ & Học tập']];
let dashCat='all';
const frames={},loadingTools={},unlockedVisit={};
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
function updateToolBar(k){
 const tb=$('#toolBar'),cg=$('#changeGuest');
 const activeTool=!!(TN[k]&&unlockedVisit[k]);
 tb.hidden=!activeTool;
 if(activeTool&&cg){
  const g=unlockedVisit[k];
  cg.innerHTML=g&&g.name?`Khách: <b>${esc(g.name)}</b> · Đổi khách`:'Nhập thông tin khách mới';
 }
}
function showView(k,opts){
 const prev=S.tab;
 if(prev&&prev!==k&&TN[prev])delete unlockedVisit[prev];
 S.tab=k;
 const isGate=!!(opts&&opts.gate);
 const isTool=!!(TN[k]&&!isGate);
 $('#v-home').hidden=k!=='home';
 $('#v-notice').hidden=k!=='notice';
 $('#v-apps').hidden=k!=='apps';
 $('#v-gate').hidden=!isGate;
 $('#frames').style.display=isTool?'block':'none';
 $$('#frames iframe').forEach(f=>f.style.display=(isTool&&f.dataset.k===k)?'block':'none');
 $('#toolLoad').classList.toggle('on',isTool&&!!loadingTools[k]);
 updateToolBar(isTool?k:'');
 drawTabs();
}
$('#backDash').onclick=()=>openTab('apps');
$('#changeGuest').onclick=()=>{
 if(!TN[S.tab])return;
 const k=S.tab;
 delete unlockedVisit[k];
 showGate(k);
};
function renderApps(){
 const u=S.user,n=unread(),list=dashCat==='all'?TOOL_META:TOOL_META.filter(x=>x.cat===dashCat);
 const metaHtml=u?`<span>Xin chào, <b>${esc(u.name)}</b></span><span class="sep">·</span><span>${esc(planName(u))}</span><span class="sep">·</span><span id="dashCd">${stOf(u)==='expired'?'Đã hết hạn':stOf(u)==='none'?'Chưa cấp gói':'Còn '+left(u.expireAt-now())}</span>`:`<span><b>Quản trị viên</b></span><span class="sep">·</span><span>Toàn quyền truy cập 7 công cụ</span>`;
 $('#v-apps').innerHTML=`<div class="dash-wrap">
  <div class="dash-head">
   <div><h2>Bảng điều khiển ứng dụng</h2><div class="dash-meta">${metaHtml}</div></div>
   <div class="dash-actions">${u?`<button type="button" class="btn ghost sm" id="dToNotice">Tài khoản &amp; Thông báo${n?' ('+n+')':''}</button>`:''}</div>
  </div>
  <div class="dash-filters" role="tablist" aria-label="Nhóm công cụ">${DASH_CATS.map(c=>`<button type="button" role="tab" aria-selected="${dashCat===c[0]}" data-cat="${c[0]}" class="${dashCat===c[0]?'on':''}">${c[1]}</button>`).join('')}</div>
  <div class="dash-grid ${dashCat==='all'?'is-all':'is-sub'}">${list.map(t=>`<button type="button" class="app-card" data-tool="${t.k}">
   <div class="app-card-top"><span class="app-ico" aria-hidden="true">${t.ico}</span><span class="app-kicker">${t.num} · ${esc(t.catLabel)}</span></div>
   <h3 class="app-title">${esc(t.name)}</h3>
   <p class="app-desc">${esc(t.desc)}</p>
   <div class="app-foot"><span class="app-open">Nhập thông tin &amp; Mở<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></span><span class="app-sub">${esc(t.sub)}</span></div>
  </button>`).join('')}</div>
 </div>`;
 const bn=$('#dToNotice');if(bn)bn.onclick=()=>openTab('notice');
 $$('#v-apps [data-cat]').forEach(b=>b.onclick=()=>{dashCat=b.dataset.cat;renderApps()});
 $$('#v-apps [data-tool]').forEach(b=>b.onclick=()=>openTab(b.dataset.tool));
}
function showGate(k){
 const m=TOOL_MAP[k];if(!m)return;
 showView(k,{gate:true});
 const g=$('#v-gate');
 g.innerHTML=`<div class="gate-shell">
  <div class="gate-info">
   <div class="gate-ico" aria-hidden="true">${m.ico}</div>
   <div class="gate-kicker">${m.num} · ${esc(m.catLabel)}</div>
   <h2>${esc(m.name)}</h2>
   <p>${esc(m.desc)}</p>
   <div class="gate-note"><strong>Bắt buộc khai báo trước khi xem</strong>Thông tin người được xem sẽ được lưu trực tiếp về hệ thống quản trị Khai Minh theo đúng chương trình <b>${esc(m.name)}</b>.</div>
  </div>
  <form class="gate-form" id="gateForm" novalidate>
   <div class="gate-form-head">
    <div><h3>Nhập thông tin khách xem ${esc(m.name)}</h3><span>Vui lòng điền đầy đủ các mục có dấu * để mở khóa chương trình</span></div>
   </div>
   <div class="gate-grid">
    <div class="full"><label class="f" for="gName">Họ và tên khách hàng<em>*</em></label><input id="gName" autocomplete="off" placeholder="Nhập họ và tên đầy đủ" required></div>
    <div><label class="f" for="gDob">Ngày tháng năm sinh<em>*</em></label><input id="gDob" type="date" required></div>
    <div><label class="f" for="gGen">Giới tính<em>*</em></label><select id="gGen" required><option value="">Chọn giới tính…</option><option value="Nam">Nam</option><option value="Nữ">Nữ</option><option value="Khác">Khác</option></select></div>
    <div class="full"><label class="f" for="gPhone">Số điện thoại liên hệ<em>*</em></label><input id="gPhone" inputmode="tel" autocomplete="off" placeholder="VD: 0912345678" required></div>
    <div class="full"><label class="f" for="gNote">Mục tiêu / Nội dung cần xem (tuỳ chọn)</label><textarea id="gNote" rows="3" maxlength="600" placeholder="${esc(m.placeholder||'Ghi chú nhu cầu xem của khách hàng…')}"></textarea></div>
   </div>
   <div class="err" id="gErr"></div>
   <div class="gate-acts">
    <button type="button" class="btn ghost sm" id="gBack">← Bảng ứng dụng</button>
    <div class="gate-acts-right">
     ${S.admin?'<button type="button" class="btn ghost sm" id="gSkip">Mở nhanh (Quản trị)</button>':''}
     <button type="submit" class="btn gate-submit" id="gSubmit">Xác nhận &amp; Mở ${esc(m.name)}</button>
    </div>
   </div>
  </form>
 </div>`;
 const back=$('#gBack');if(back)back.onclick=()=>openTab('apps');
 const skip=$('#gSkip');if(skip)skip.onclick=()=>{unlockedVisit[k]={name:'Quản trị viên',skip:true,at:now()};launchTool(k)};
 const form=$('#gateForm');
 let busy=false;
 form.onsubmit=async e=>{
  e.preventDefault();
  if(busy)return;
  const er=$('#gErr'),btn=$('#gSubmit');
  if(!btn)return;
  if(er)er.textContent='';
  const name=($('#gName')?.value||'').trim();
  const dob=($('#gDob')?.value||'').trim();
  const gender=($('#gGen')?.value||'').trim();
  const rawPhone=($('#gPhone')?.value||'').trim();
  const digits=rawPhone.replace(/\D/g,'');
  const note=($('#gNote')?.value||'').trim();
  if(name.length<2){if(er)er.textContent='Vui lòng nhập đầy đủ họ và tên khách hàng (ít nhất 2 ký tự).';$('#gName')?.focus();return}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(dob)){if(er)er.textContent='Vui lòng chọn ngày tháng năm sinh hợp lệ.';$('#gDob')?.focus();return}
  const yr=+dob.slice(0,4);
  if(yr<1900||yr>new Date().getFullYear()){if(er)er.textContent='Năm sinh không hợp lệ, vui lòng kiểm tra lại.';$('#gDob')?.focus();return}
  if(!['Nam','Nữ','Khác'].includes(gender)){if(er)er.textContent='Vui lòng chọn giới tính.';$('#gGen')?.focus();return}
  if(digits.length<9||digits.length>12){if(er)er.textContent='Số điện thoại không hợp lệ (cần từ 9 đến 12 chữ số).';$('#gPhone')?.focus();return}
  const actorTag=S.user?` [TV: ${S.user.name} · ${S.user.phone}]`:(S.admin?' [TV: Quản trị viên]':'');
  const fullQuestion=(note||('Đăng ký xem '+m.name))+actorTag;
  const payload={name,dob,gender,phone:rawPhone,question:fullQuestion,source:m.name,toolKey:k};
  busy=true;btn.disabled=true;const prevTxt=btn.textContent;btn.textContent='Đang lưu thông tin…';
  const r=await api('lead.save',payload);
  busy=false;
  if(!btn.isConnected)return;
  btn.disabled=false;btn.textContent=prevTxt;
  if(r.ok){
   unlockedVisit[k]={name,dob,gender,phone:rawPhone,note,at:r.at||now()};
   logAct({tool:k,event:'input',who:name,dob,headline:'Khai báo trước khi xem ('+rawPhone+')',detail:{inputs:{'Họ tên':name,'Ngày sinh':dob,'Giới tính':gender,'SĐT':rawPhone,'Ghi chú':note||'—'}}});
   toast('Đã lưu thông tin khách "'+name+'" — đang mở '+m.name);
   launchTool(k);
  }else if(r.net){
   const q=lq.get();q.push(payload);lq.set(q);
   unlockedVisit[k]={name,dob,gender,phone:rawPhone,note,at:now()};
   toast('Mạng gián đoạn — đã lưu tạm thông tin và tự đồng bộ về quản trị');
   launchTool(k);
  }else{
   if(er)er.textContent=r.error||'Không lưu được thông tin. Vui lòng thử lại.';
  }
 };
 setTimeout(()=>{const inp=$('#gName');if(inp&&inp.isConnected)inp.focus()},40);
}
async function launchTool(k){
 if(S.locked||!TN[k])return;
 if(!unlockedVisit[k])return showGate(k);
 if(frames[k]){showView(k);noteOpen(k);return}
 if(loadingTools[k]){showView(k);return}
 loadingTools[k]=true;showView(k);
 try{
  const resp=await fetch('/api/tool/'+encodeURIComponent(k),{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},body:'{}'});
  const env=await resp.json();
  if(!resp.ok||!env.ok){
   delete loadingTools[k];
   if(env&&env.requireGate){delete unlockedVisit[k];showGate(k);return toast(env.error||'Vui lòng nhập thông tin trước khi mở công cụ')}
   showView(S.user?'notice':'apps');if(S.user)renderNotice();return toast(env.error||'Không tải được công cụ');
  }
  const u8=await decryptTool(env);
  if(S.locked){delete loadingTools[k];return}
  const url=URL.createObjectURL(new Blob([u8],{type:'text/html;charset=utf-8'}));
  const f=document.createElement('iframe');f.dataset.k=k;f.allow='autoplay; fullscreen; clipboard-write';
  f.onload=()=>{try{URL.revokeObjectURL(url)}catch(e){}};
  f.src=url;
  $('#frames').appendChild(f);frames[k]=f;delete loadingTools[k];
  if(S.tab===k&&unlockedVisit[k])showView(k);
  noteOpen(k);
 }catch(e){delete loadingTools[k];if(S.tab===k)showView('apps');toast('Lỗi kết nối khi tải công cụ — vui lòng thử lại')}
}
async function openTab(k){
 if(S.locked)return;
 if(k==='home')return showView('home');
 if(k==='notice'){if(!S.user)return loginModal();showView('notice');renderNotice();return}
 if(!S.user&&!S.admin)return loginModal();
 if(!canUse()){showView('notice');renderNotice();return toast('Tài khoản chưa có hạn sử dụng hoặc đã hết hạn — liên hệ quản trị viên')}
 if(k==='apps'){showView('apps');renderApps();return}
 if(!TN[k])return;
 if(S.tab===k&&unlockedVisit[k])return launchTool(k);
 delete unlockedVisit[k];
 showGate(k);
}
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
 Object.keys(unlockedVisit).forEach(k=>delete unlockedVisit[k]);
 $$('#frames iframe').forEach(f=>f.remove());Object.keys(frames).forEach(k=>delete frames[k]);countdown.p=null;countdown();showView('home')}

function pwdFlow(o){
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

/* ---------- Hộp thoại xác nhận nội bộ (không dùng window.confirm) ---------- */
function confirmModal(title,msg,confirmLabel,onConfirm){
 modal(`<h2>${esc(title)}</h2><p style="margin:0 0 14px;color:#cfe4da;line-height:1.55">${esc(msg)}</p>
 <div class="err" id="cfErr"></div>
 <div class="acts"><button type="button" class="btn ghost" id="cfCancel">Huỷ</button><button type="button" class="btn red" id="cfOk">${esc(confirmLabel||'Xác nhận xoá')}</button></div>`,()=>{
  $('#cfCancel').onclick=closeModal;
  let busy=false;
  $('#cfOk').onclick=async()=>{
   if(busy)return;const b=$('#cfOk'),er=$('#cfErr');if(!b)return;
   busy=true;b.disabled=true;const t0=b.textContent;b.textContent='Đang xử lý…';
   try{await onConfirm(b,er)}finally{busy=false;if(b.isConnected){b.disabled=false;b.textContent=t0}}
  };
 });
}

/* ---------- ADMIN POWER BI EXECUTIVE ENGINE ---------- */
let AD={users:[],notices:[],stats:null},ALL_LEADS=[],pg='dash',lastTemp=null,lastNew=null;
const AP={q:'',range:0,tool:'',event:'',phone:'',page:1,size:50,rows:[],total:0};
const BI={prog:'all',range:'all',from:'',to:'',gender:'all',age:'all',q:'',sortBy:'at',sortDir:'desc',page:1,size:25,sel:new Set(),loading:false,loaded:false,dashRange:'14'};
const TZ=()=>new Date().getTimezoneOffset();
const day=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dl=k=>k.slice(8,10)+'/'+k.slice(5,7);
const fmtDob=d=>d?String(d).split('-').reverse().join('/'):'—';
const EV={open:'Mở công cụ',input:'Đã nhập thông tin',result:'Đã ra kết quả'};

function parseLead(raw){
 const qStr=String(raw.question||'');
 const m=qStr.match(/\s*\[TV:\s*([^\]]+)\]\s*$/);
 const member=m?m[1].trim():'Khách tự nhập';
 const note=m?qStr.slice(0,m.index).trim():qStr.trim();
 const srcRaw=String(raw.source||'Trang chủ').trim()||'Trang chủ';
 const matchedProg=PROG_LIST.find(p=>p.toLowerCase()===srcRaw.toLowerCase())||srcRaw;
 let age=null,ageGroup='Chưa rõ';
 if(raw.dob&&/^\d{4}-\d{2}-\d{2}$/.test(String(raw.dob))){
  const yr=+String(raw.dob).slice(0,4),cy=new Date(now()).getFullYear();
  if(yr>=1900&&yr<=cy){
   age=cy-yr;
   ageGroup=age<18?'< 18':age<=25?'18–25':age<=35?'26–35':age<=45?'36–45':age<=55?'46–55':'56+';
  }
 }
 const dt=new Date(raw.at||0);
 const hour=isNaN(dt.getTime())?0:dt.getHours();
 const dayKey=isNaN(dt.getTime())?'':day(dt.getTime());
 const genRaw=String(raw.gender||'').trim();
 const gender=genRaw==='Nam'||genRaw==='Nữ'||genRaw==='Khác'?genRaw:'Khác';
 const initials=String(raw.name||'?').trim().split(/\s+/).filter(Boolean).slice(-2).map(w=>w[0]).join('').toUpperCase()||'KH';
 return{...raw,id:String(raw.id),source:matchedProg,note,member,age,ageGroup,hour,dayKey,gender,initials};
}
function filterLeads(opts){
 const o=opts||{};
 const ignoreProg=!!o.ignoreProg,ignoreGender=!!o.ignoreGender,ignoreAge=!!o.ignoreAge;
 const nowMs=now(),todayKey=day(nowMs);
 const rangeVal=o.range!==undefined?o.range:BI.range;
 const fromStr=o.from!==undefined?o.from:BI.from;
 const toStr=o.to!==undefined?o.to:BI.to;
 const qStr=(o.q!==undefined?o.q:BI.q).trim().toLowerCase();
 return ALL_LEADS.filter(r=>{
  if(!ignoreProg&&BI.prog!=='all'&&r.source!==BI.prog)return false;
  if(!ignoreGender&&BI.gender!=='all'&&r.gender!==BI.gender)return false;
  if(!ignoreAge&&BI.age!=='all'&&r.ageGroup!==BI.age)return false;
  if(rangeVal==='today'&&r.dayKey!==todayKey)return false;
  if(rangeVal==='7'||rangeVal==='14'||rangeVal==='30'||rangeVal==='90'){
   const cut=nowMs-(+rangeVal)*86400000;
   if((r.at||0)<cut)return false;
  }
  if(fromStr&&r.dayKey&&r.dayKey<fromStr)return false;
  if(toStr&&r.dayKey&&r.dayKey>toStr)return false;
  if(qStr){
   const hay=(r.name+' '+r.phone+' '+r.source+' '+r.note+' '+r.member+' '+fmtDob(r.dob)).toLowerCase();
   if(!hay.includes(qStr))return false;
  }
  return true;
 });
}
function sortLeads(rows){
 const dir=BI.sortDir==='asc'?1:-1,k=BI.sortBy;
 return rows.slice().sort((a,b)=>{
  if(k==='at')return((a.at||0)-(b.at||0))*dir;
  const va=String(a[k]||'').toLowerCase(),vb=String(b[k]||'').toLowerCase();
  return va.localeCompare(vb,'vi')*dir;
 });
}
function buildDailySeries(rows,daysCount){
 const n=daysCount||14,nowMs=now(),map={};
 for(let i=n-1;i>=0;i--){const dk=day(nowMs-i*86400000);map[dk]=0}
 rows.forEach(r=>{if(map[r.dayKey]!==undefined)map[r.dayKey]++});
 return Object.keys(map).map(k=>({k,l:dl(k),v:map[k]}));
}
function pbiComboChart(rows){
 if(!rows.length)return'<div class="pbi-empty"><b>Chưa có dữ liệu xu hướng</b></div>';
 const W=640,H=228,pL=34,pR=16,pT=20,pB=30;
 const mx=Math.max(4,...rows.map(r=>r.v));
 const innerW=W-pL-pR,innerH=H-pT-pB;
 const step=rows.length>1?innerW/(rows.length-1):innerW;
 const barW=Math.max(5,Math.min(18,innerW/Math.max(rows.length,1)*0.5));
 const x=i=>rows.length>1?pL+i*step:pL+innerW/2;
 const y=v=>H-pB-(v/mx)*innerH;
 const pts=rows.map((r,i)=>`${x(i).toFixed(1)},${y(r.v).toFixed(1)}`).join(' ');
 const every=rows.length>22?3:rows.length>12?2:1;
 const peak=rows.reduce((a,b)=>b.v>a.v?b:a,rows[0]);
 return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Xu hướng lượt khách theo ngày">
  <defs><linearGradient id="pbiAg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0b85a" stop-opacity=".42"/><stop offset="1" stop-color="#e0b85a" stop-opacity=".02"/></linearGradient>
  <linearGradient id="pbiBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34d399" stop-opacity=".35"/><stop offset="1" stop-color="#34d399" stop-opacity=".06"/></linearGradient></defs>
  ${[0,.25,.5,.75,1].map(f=>{const gy=y(mx*f);return`<line x1="${pL}" x2="${W-pR}" y1="${gy}" y2="${gy}" stroke="rgba(255,255,255,.08)" stroke-dasharray="${f? '3 4':''}"/><text x="${pL-6}" y="${gy+3.5}" font-size="10" text-anchor="end" fill="#82aa98">${Math.round(mx*f)}</text>`}).join('')}
  ${rows.map((r,i)=>{const bh=Math.max(1,(r.v/mx)*innerH);return`<rect x="${(x(i)-barW/2).toFixed(1)}" y="${(H-pB-bh).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="url(#pbiBg)"><title>${r.l}: ${r.v} lượt</title></rect>`}).join('')}
  ${rows.length>1?`<polygon points="${x(0)},${H-pB} ${pts} ${x(rows.length-1)},${H-pB}" fill="url(#pbiAg)"/><polyline points="${pts}" fill="none" stroke="#f6e3a1" stroke-width="2.2" stroke-linejoin="round"/>`:''}
  ${rows.map((r,i)=>{const isPk=peak&&peak.v>0&&r.k===peak.k;return`<circle cx="${x(i).toFixed(1)}" cy="${y(r.v).toFixed(1)}" r="${isPk?4.5:3}" fill="${isPk?'#fff':'#e0b85a'}" stroke="#072017" stroke-width="1.4"><title>${r.l}: ${r.v} lượt khách</title></circle>${i%every===0||i===rows.length-1?`<text x="${x(i).toFixed(1)}" y="${H-9}" font-size="9.5" text-anchor="middle" fill="#8cb3a2">${r.l}</text>`:''}`}).join('')}
 </svg>`;
}
function pbiProgBars(rows,activeProg,mode){
 const counts={};PROG_LIST.forEach(p=>counts[p]=0);
 rows.forEach(r=>{counts[r.source]=(counts[r.source]||0)+1});
 const items=Object.keys(counts).map(name=>({name,v:counts[name],c:PROG_COLORS[name]||'#e0b85a'})).sort((a,b)=>b.v-a.v);
 const tot=items.reduce((a,b)=>a+b.v,0)||1;
 const mx=Math.max(1,...items.map(x=>x.v));
 return`<div class="pbi-rank">${items.map(it=>{
  const pct=Math.round(it.v/tot*100),w=Math.round(it.v/mx*100);
  const on=activeProg===it.name;
  const attr=mode==='jump'?`data-a="jumpprog" data-prog="${esc(it.name)}"`:`data-a="biprog" data-prog="${esc(it.name)}"`;
  return`<button type="button" class="pbi-rrow ${on?'on':''}" ${attr} title="Bấm để lọc theo ${esc(it.name)}">
   <span class="pbi-rname">${esc(it.name)}</span>
   <span class="pbi-rtrack"><span class="pbi-rfill" style="width:${w}%;background:${it.c}"></span></span>
   <span class="pbi-rval">${it.v}<span>${pct}%</span></span>
  </button>`;
 }).join('')}</div>`;
}
function pbiDonut(rows,activeGender,interactive){
 const g={Nam:0,'Nữ':0,'Khác':0};
 rows.forEach(r=>{g[r.gender]=(g[r.gender]||0)+1});
 const parts=[{l:'Nam',v:g.Nam,c:'#60a5fa'},{l:'Nữ',v:g['Nữ'],c:'#f472b6'},{l:'Khác',v:g['Khác'],c:'#e0b85a'}];
 const rawTot=parts.reduce((a,b)=>a+b.v,0);
 const tot=rawTot||1,R=56,C=2*Math.PI*R;let off=0;
 return`<svg viewBox="0 0 310 162" role="img" aria-label="Cơ cấu giới tính">
  <g transform="translate(82 81) rotate(-90)">
   <circle r="${R}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="22"/>
   ${parts.map(p=>{const len=p.v/tot*C,dim=activeGender&&activeGender!=='all'&&activeGender!==p.l?.28:1;
    const s=`<circle class="${interactive?'pbi-click':''}" ${interactive?`data-a="bigen" data-g="${esc(p.l)}"`:''} r="${R}" fill="none" stroke="${p.c}" stroke-width="${activeGender===p.l?26:22}" opacity="${dim}" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}"><title>${p.l}: ${p.v} (${Math.round(p.v/tot*100)}%)</title></circle>`;
    off+=len;return s}).join('')}
  </g>
  <text x="82" y="78" text-anchor="middle" font-size="24" font-weight="700" fill="#fff">${rawTot}</text>
  <text x="82" y="96" text-anchor="middle" font-size="10.5" fill="#8cb3a2">khách hàng</text>
  ${parts.map((p,i)=>{const pct=rawTot?Math.round(p.v/rawTot*100):0,dim=activeGender&&activeGender!=='all'&&activeGender!==p.l?.45:1;
   return`<g class="${interactive?'pbi-click':''}" ${interactive?`data-a="bigen" data-g="${esc(p.l)}"`:''} opacity="${dim}">
    <rect x="166" y="${38+i*34}" width="11" height="11" rx="3" fill="${p.c}"/>
    <text x="184" y="${48+i*34}" font-size="13" fill="#e6f2ec" font-weight="${activeGender===p.l?700:500}">${p.l}</text>
    <text x="302" y="${48+i*34}" font-size="12.5" text-anchor="end" fill="#f6e3a1" font-weight="600">${p.v} (${pct}%)</text>
   </g>`}).join('')}
 </svg>`;
}
function pbiAgeChart(rows,activeAge){
 const order=['< 18','18–25','26–35','36–45','46–55','56+'];
 const map=Object.fromEntries(order.map(k=>[k,0]));
 rows.forEach(r=>{if(map[r.ageGroup]!==undefined)map[r.ageGroup]++});
 const mx=Math.max(1,...Object.values(map));
 const W=310,H=162,pB=28,pT=22,innerH=H-pB-pT,bw=34,gap=14,x0=18;
 return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Phân khúc độ tuổi">
  ${order.map((k,i)=>{const v=map[k],h=Math.max(3,v/mx*innerH),x=x0+i*(bw+gap),y=H-pB-h,on=activeAge===k,dim=activeAge!=='all'&&!on?.35:1;
   return`<g class="pbi-click" data-a="biage" data-age="${esc(k)}" opacity="${dim}">
    <rect x="${x}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="5" fill="${on?'#f6e3a1':'#34d399'}"><title>Độ tuổi ${k}: ${v} khách</title></rect>
    <text x="${x+bw/2}" y="${(y-6).toFixed(1)}" font-size="10.5" text-anchor="middle" fill="${on?'#f6e3a1':'#cfe4da'}" font-weight="600">${v}</text>
    <text x="${x+bw/2}" y="${H-10}" font-size="10" text-anchor="middle" fill="#8cb3a2">${k}</text>
   </g>`}).join('')}
 </svg>`;
}
function pbiHourChart(rows){
 const blocks=[
  {l:'Khuya',sub:'0–5h',min:0,max:5,v:0,c:'#64748b'},
  {l:'Sáng sớm',sub:'6–8h',min:6,max:8,v:0,c:'#38bdf8'},
  {l:'Sáng',sub:'9–11h',min:9,max:11,v:0,c:'#34d399'},
  {l:'Trưa',sub:'12–14h',min:12,max:14,v:0,c:'#fbbf24'},
  {l:'Chiều',sub:'15–17h',min:15,max:17,v:0,c:'#fb923c'},
  {l:'Tối',sub:'18–23h',min:18,max:23,v:0,c:'#e0b85a'}
 ];
 rows.forEach(r=>{const b=blocks.find(x=>r.hour>=x.min&&r.hour<=x.max);if(b)b.v++});
 const mx=Math.max(1,...blocks.map(b=>b.v));
 const W=310,H=162,pB=32,pT=22,innerH=H-pB-pT,bw=34,gap=14,x0=18;
 return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Khung giờ khách xem">
  ${blocks.map((b,i)=>{const h=Math.max(3,b.v/mx*innerH),x=x0+i*(bw+gap),y=H-pB-h;
   return`<g><rect x="${x}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="5" fill="${b.c}"><title>${b.l} (${b.sub}): ${b.v} lượt</title></rect>
    <text x="${x+bw/2}" y="${(y-6).toFixed(1)}" font-size="10.5" text-anchor="middle" fill="#f6e3a1" font-weight="600">${b.v}</text>
    <text x="${x+bw/2}" y="${H-16}" font-size="9.5" text-anchor="middle" fill="#cfe4da">${b.l}</text>
    <text x="${x+bw/2}" y="${H-4}" font-size="8.5" text-anchor="middle" fill="#7da694">${b.sub}</text></g>`}).join('')}
 </svg>`;
}
function hbars(rows){const mx=Math.max(1,...rows.map(r=>r.v));
 return`<svg viewBox="0 0 420 ${rows.length*34+6}">${rows.map((r,i)=>`<text x="0" y="${i*34+20}" font-size="12" fill="#e6f2ec">${esc(r.l)}</text><rect x="132" y="${i*34+6}" width="${Math.max(3,r.v/mx*210)}" height="20" rx="5" fill="${r.c}"/><text x="${138+Math.max(3,r.v/mx*210)}" y="${i*34+21}" font-size="12" fill="#f6e3a1">${esc(r.t??r.v)}</text>`).join('')}</svg>`}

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
async function loadAllLeads(){
 if(BI.loading)return;
 BI.loading=true;
 try{
  const raw=await fetchAll('leads');
  ALL_LEADS=raw.map(parseLead).sort((a,b)=>(b.at||0)-(a.at||0));
  const idSet=new Set(ALL_LEADS.map(x=>x.id));
  for(const id of [...BI.sel]){if(!idSet.has(id))BI.sel.delete(id)}
  BI.loaded=true;
 }catch(e){if(!ALL_LEADS.length)toast(e.message||'Không tải được dữ liệu khách hàng')}
 finally{BI.loading=false}
}
async function loadActs(){const r=await api('admin.acts',{q:AP.q,range:AP.range,tool:AP.tool,event:AP.event,phone:AP.phone,page:AP.page,size:AP.size});if(r.ok){AP.rows=r.rows;AP.total=r.total;AP.page=r.page}else if(!r.net)toast(r.error)}
async function showPage(p){
 if(p)pg=p;
 if((pg==='dash'||pg==='leads')&&!BI.loaded)await loadAllLeads();
 if(pg==='acts')await loadActs();
 renderAdmin();
}
async function openAdmin(){
 if(!await loadAdmin())return;
 $('#admin').classList.add('on');drawTabs();
 await loadAllLeads();
 await showPage();
}
$('#aExit').onclick=()=>{$('#admin').classList.remove('on')};
async function adminLogout(){await api('logout',{role:'admin'});S.admin=false;
 lastTemp=null;lastNew=null;AD={users:[],notices:[],stats:null};ALL_LEADS=[];BI.loaded=false;BI.sel.clear();
 Object.keys(unlockedVisit).forEach(k=>delete unlockedVisit[k]);
 $('#admin').classList.remove('on');closeModal();
 $$('#frames iframe').forEach(f=>f.remove());Object.keys(frames).forEach(k=>delete frames[k]);showView('home');toast('Đã đăng xuất quản trị')}
$('#aOut').onclick=adminLogout;
$$('.side [data-pg]').forEach(b=>b.onclick=()=>showPage(b.dataset.pg));
setInterval(async()=>{
 if($('#admin').classList.contains('on')&&!$('#modal').classList.contains('on')&&['dash','leads','acts'].includes(pg)&&BI.sel.size===0&&!document.activeElement.matches('input,select,textarea')){
  if(await loadAdmin()){if(pg==='dash'||pg==='leads')await loadAllLeads();showPage()}
 }
},45000);

function userRow(u){const st=stOf(u);return`<tr><td>${esc(u.name)}</td><td>${esc(u.phone)}</td><td>${esc(u.email)}</td><td>${esc(planName(u))}</td><td>${money(u.fee)}</td><td>${fmt(u.expireAt)}</td><td><span class="tag t-${st}">${ST[st]}</span></td>
<td><button class="btn sm ghost" data-a="temp" data-id="${u.id}">Tạo MK tạm</button> <button class="btn sm" data-a="grant" data-id="${u.id}">Cấp gói</button> <button class="btn sm red" data-a="udel" data-id="${u.id}">Xoá</button></td></tr>`}
function pager(w,P){const n=Math.max(1,Math.ceil(P.total/P.size));return`<div class="bar" style="margin-top:12px;justify-content:center"><button class="btn sm ghost" data-a="pg" data-w="${w}" data-d="-1" ${P.page<=1?'disabled':''}>‹ Trước</button><span style="color:#9fc2b2;font-variant-numeric:tabular-nums">Trang ${P.page} / ${n} · ${P.total} dòng</span><button class="btn sm ghost" data-a="pg" data-w="${w}" data-d="1" ${P.page>=n?'disabled':''}>Sau ›</button></div>`}
function flat(v,ind=''){if(v==null||v==='')return'';if(typeof v!=='object')return String(v);return Object.keys(v).map(k=>{const x=v[k];return typeof x==='object'&&x!==null?ind+k+':\n'+flat(x,ind+'  '):ind+k+': '+x}).join('\n')}
function parseDetail(a){try{return a.detail?JSON.parse(a.detail):null}catch(e){return a.detail}}
function inviteMsg(t){const u=location.protocol.startsWith('http')?location.href.split('#')[0].split('?')[0]:'(đường link trang web Đào Tạo Khai Minh)';
 return`Chào ${t.name||'bạn'}, tài khoản Đào Tạo Khai Minh của bạn đã sẵn sàng.\nĐăng nhập tại: ${u}\nTài khoản (số điện thoại): ${t.phone}\nMật khẩu tạm: ${t.temp}\nLần đầu đăng nhập hệ thống yêu cầu bạn đặt mật khẩu mới: mã OTP sẽ gửi về email ${t.email||'bạn đã đăng ký'} (xem cả mục Spam). Mật khẩu tối thiểu 8 ký tự, gồm chữ và số.`}

function hasBiFilters(){return BI.prog!=='all'||BI.range!=='all'||BI.from||BI.to||BI.gender!=='all'||BI.age!=='all'||BI.q.trim()!==''}

function renderAdmin(){
 $$('.side [data-pg]').forEach(b=>b.classList.toggle('on',b.dataset.pg===pg));
 const nl=$('#navLeadsCnt'),nu=$('#navUsersCnt');
 if(nl)nl.textContent=ALL_LEADS.length||'';
 if(nu)nu.textContent=AD.users.length||'';
 $('#aMode').textContent=AD.version?'Máy chủ bảo vệ ✔ v'+AD.version:'Máy chủ bảo vệ ✔';
 const c=$('#aCnt'),U=AD.users,SS=AD.stats||{leads:{total:0,today:0,days:[],byDay:[],gender:{}},acts:{total:0,today:0,byDay:[],byTool:{},members:0,top:[]}};

 if(pg==='dash'){
  const dr=BI.dashRange,todayKey=day(now());
  const dLeads=dr==='all'?ALL_LEADS:ALL_LEADS.filter(r=>(r.at||0)>=now()-(+dr)*86400000);
  const uniqPhones=new Set(dLeads.map(r=>String(r.phone||'').replace(/\D/g,'')).filter(Boolean)).size;
  const todayCnt=ALL_LEADS.filter(r=>r.dayKey===todayKey).length;
  const sc={active:0,soon:0,expired:0,none:0};U.forEach(u=>sc[stOf(u)]++);
  const rev=U.reduce((a,u)=>a+(u.fee||0),0),byPlan={};U.forEach(u=>(u.grants||[]).forEach(x=>{if(x.kind==='paid'){const k=x.amount+' tháng';byPlan[k]=(byPlan[k]||0)+x.fee}}));
  const seriesDays=dr==='7'?7:dr==='30'?30:14;
  const trend=buildDailySeries(ALL_LEADS,seriesDays);
  const progCounts={};dLeads.forEach(r=>{progCounts[r.source]=(progCounts[r.source]||0)+1});
  const topProg=Object.entries(progCounts).sort((a,b)=>b[1]-a[1])[0];

  c.innerHTML=`<div class="pbi-head">
   <div><h1>Tổng quan Power BI</h1><div class="pbi-sub"><span>Dữ liệu thời gian thực</span><span>·</span><span>Cập nhật lúc <b>${fmt(now())}</b></span></div></div>
   <div class="pbi-acts">
    <div class="pbi-seg" role="group" aria-label="Khoảng thời gian">
     ${[['7','7 ngày'],['14','14 ngày'],['30','30 ngày'],['all','Toàn bộ']].map(([v,lbl])=>`<button type="button" class="${dr===v?'on':''}" data-a="dashr" data-v="${v}">${lbl}</button>`).join('')}
    </div>
    <button type="button" class="btn sm ghost" data-a="refresh">↻ Làm mới</button>
    <button type="button" class="btn sm ghost" data-a="health">Kiểm tra hệ thống</button>
    <button type="button" class="btn sm" data-a="xls" data-s="all">⬇ Xuất Excel toàn bộ</button>
   </div>
  </div>
  <div class="kpis">
   <div class="kpi" style="--c:#e0b85a"><small>Tổng hồ sơ khách nhập</small><b>${dLeads.length.toLocaleString('vi-VN')}</b><div class="ksub">Toàn hệ thống: <em>${ALL_LEADS.length.toLocaleString('vi-VN')}</em> hồ sơ</div></div>
   <div class="kpi" style="--c:#34d399"><small>Khách duy nhất (SĐT)</small><b>${uniqPhones.toLocaleString('vi-VN')}</b><div class="ksub">${dLeads.length?Math.round(uniqPhones/dLeads.length*100)+'% khách mới · '+(dLeads.length-uniqPhones)+' lượt quay lại':'Chưa có dữ liệu'}</div></div>
   <div class="kpi" style="--c:#38bdf8"><small>Nhập hôm nay</small><b>${todayCnt.toLocaleString('vi-VN')}</b><div class="ksub">Nổi bật: <em>${topProg?esc(topProg[0])+' ('+topProg[1]+')':'—'}</em></div></div>
   <div class="kpi" style="--c:#a78bfa"><small>Thành viên hoạt động</small><b>${sc.active+sc.soon}</b><div class="ksub">Tổng ${U.length} tài khoản · ${sc.soon} sắp hết hạn</div></div>
   <div class="kpi" style="--c:#f6e3a1"><small>Doanh thu gói chính</small><b style="font-size:22px">${money(rev)}</b><div class="ksub">${Object.keys(byPlan).length} hạng mục gói đã kích hoạt</div></div>
  </div>
  <div class="grid2">
   <div class="pan"><div class="pan-head"><h3>Xu hướng khách nhập thông tin (${seriesDays} ngày gần nhất)</h3><span class="pan-hint">Tổng ${trend.reduce((a,b)=>a+b.v,0)} lượt</span></div>${pbiComboChart(trend)}</div>
   <div class="pan"><div class="pan-head"><h3>Phân bổ theo 7 chương trình</h3><span class="pan-hint">Bấm thanh để mở chi tiết</span></div>${pbiProgBars(dLeads,'all','jump')}</div>
  </div>
  <div class="pbi-grid3">
   <div class="pan"><div class="pan-head"><h3>Cơ cấu giới tính</h3><span class="pan-hint">${dLeads.length} hồ sơ</span></div>${pbiDonut(dLeads,'all',false)}</div>
   <div class="pan"><div class="pan-head"><h3>Phân khúc độ tuổi</h3><span class="pan-hint">Tính từ ngày sinh</span></div>${pbiAgeChart(dLeads,'all')}</div>
   <div class="pan"><div class="pan-head"><h3>Khung giờ khách xem</h3><span class="pan-hint">Theo giờ địa phương</span></div>${pbiHourChart(dLeads)}</div>
  </div>
  <div class="grid3">
   <div class="pan"><div class="pan-head"><h3>Tình trạng tài khoản thành viên</h3></div>${hbars([{l:'Đang hoạt động',v:sc.active,c:'#34d399'},{l:'Sắp hết hạn',v:sc.soon,c:'#f87171'},{l:'Đã hết hạn',v:sc.expired,c:'#8a3a3a'},{l:'Chưa cấp gói',v:sc.none,c:'#64748b'}])}</div>
   <div class="pan"><div class="pan-head"><h3>Phí đã chuyển theo gói chính</h3></div>${Object.keys(byPlan).length?hbars(Object.keys(byPlan).map(k=>({l:k,v:byPlan[k],t:money(byPlan[k]),c:'#e0b85a'}))):'<div class="pbi-empty"><b>Chưa có tài khoản trả phí</b></div>'}</div>
  </div>
  <div class="pan"><div class="pan-head"><h3>Tài khoản sắp hết hạn (trong 3 ngày) &amp; đã hết hạn</h3><button type="button" class="btn sm ghost" data-a="gousers">Quản lý tài khoản →</button></div>${(()=>{const e=U.filter(u=>u.expireAt&&u.expireAt-now()<3*86400000).sort((a,b)=>a.expireAt-b.expireAt);return e.length?'<div class="tw"><table><tr><th>Họ tên</th><th>SĐT</th><th>Hết hạn</th><th>Còn lại</th><th>Trạng thái</th><th></th></tr>'+e.map(u=>{const s=stOf(u);return`<tr><td>${esc(u.name)}</td><td>${esc(u.phone)}</td><td>${fmt(u.expireAt)}</td><td>${s==='expired'?'—':left(u.expireAt-now())}</td><td><span class="tag t-${s}">${ST[s]}</span></td><td><button class="btn sm" data-a="grant" data-id="${u.id}">Gia hạn</button></td></tr>`}).join('')+'</table></div>':'<p style="color:#8eb5a4;margin:4px 0 0">Không có tài khoản nào sắp hết hạn.</p>'})()}</div>`;
  return;
 }

 if(pg==='leads'){
  const baseForProg=filterLeads({ignoreProg:true});
  const progCounts={};PROG_LIST.forEach(p=>progCounts[p]=0);
  baseForProg.forEach(r=>{progCounts[r.source]=(progCounts[r.source]||0)+1});
  const filtered=sortLeads(filterLeads());
  const totalF=filtered.length;
  const maxPage=Math.max(1,Math.ceil(totalF/BI.size));
  if(BI.page>maxPage)BI.page=maxPage;
  const slice=filtered.slice((BI.page-1)*BI.size,BI.page*BI.size);
  const uniqPhones=new Set(filtered.map(r=>String(r.phone||'').replace(/\D/g,'')).filter(Boolean)).size;
  const todayKey=day(now());
  const todayCnt=filtered.filter(r=>r.dayKey===todayKey).length;
  const filteredProgMap={};filtered.forEach(r=>{filteredProgMap[r.source]=(filteredProgMap[r.source]||0)+1});
  const topProg=Object.entries(filteredProgMap).sort((a,b)=>b[1]-a[1])[0];
  const activeToolsCnt=TOOLS.filter(t=>(filteredProgMap[t[1]]||0)>0).length;
  const daysSpan=BI.range==='7'?7:BI.range==='30'?30:BI.range==='today'?7:14;
  const trend=buildDailySeries(filtered,daysSpan);
  const allPageChecked=slice.length>0&&slice.every(r=>BI.sel.has(r.id));
  const sortArrow=col=>BI.sortBy===col?(BI.sortDir==='asc'?' ↑':' ↓'):'';

  c.innerHTML=`<div class="pbi-head">
   <div><h1>Dashboard Khách hàng &amp; 7 Chương trình</h1><div class="pbi-sub"><span>Hiển thị <b>${totalF.toLocaleString('vi-VN')}</b> / ${ALL_LEADS.length.toLocaleString('vi-VN')} hồ sơ</span><span>·</span><span>Bấm trực tiếp vào biểu đồ để lọc chéo (Power BI Cross-Filter)</span></div></div>
   <div class="pbi-acts">
    <button type="button" class="btn sm ghost" data-a="refresh">↻ Làm mới</button>
    <button type="button" class="btn sm ghost" data-a="xls" data-s="filtered">⬇ Xuất Excel (đang lọc)</button>
    <button type="button" class="btn sm" data-a="xls" data-s="all">⬇ Xuất Excel (toàn bộ)</button>
   </div>
  </div>
  <div class="pbi-slicers">
   <div class="pbi-progs" role="tablist" aria-label="Bộ lọc chương trình">
    <button type="button" class="pbi-chip ${BI.prog==='all'?'on':''}" data-a="biprog" data-prog="all">Tất cả <span class="pc">${baseForProg.length}</span></button>
    ${PROG_LIST.map(p=>`<button type="button" class="pbi-chip ${BI.prog===p?'on':''}" data-a="biprog" data-prog="${esc(p)}"><span class="pbi-swatch" style="background:${PROG_COLORS[p]||'#e0b85a'}"></span>${esc(p)} <span class="pc">${progCounts[p]||0}</span></button>`).join('')}
   </div>
   <div class="pbi-controls">
    <div class="pbi-seg" role="group" aria-label="Thời gian">
     ${[['all','Tất cả'],['today','Hôm nay'],['7','7 ngày'],['30','30 ngày'],['90','90 ngày']].map(([v,lbl])=>`<button type="button" class="${BI.range===v?'on':''}" data-a="birange" data-v="${v}">${lbl}</button>`).join('')}
    </div>
    <input type="date" id="biFrom" value="${esc(BI.from)}" title="Từ ngày" aria-label="Từ ngày">
    <input type="date" id="biTo" value="${esc(BI.to)}" title="Đến ngày" aria-label="Đến ngày">
    <select id="biGen" aria-label="Giới tính"><option value="all" ${BI.gender==='all'?'selected':''}>Mọi giới tính</option><option value="Nam" ${BI.gender==='Nam'?'selected':''}>Nam</option><option value="Nữ" ${BI.gender==='Nữ'?'selected':''}>Nữ</option><option value="Khác" ${BI.gender==='Khác'?'selected':''}>Khác</option></select>
    <input type="search" id="biQ" placeholder="Tìm tên, SĐT, ghi chú, thành viên…" value="${esc(BI.q)}">
    ${hasBiFilters()?'<button type="button" class="btn sm ghost" data-a="bireset">↺ Đặt lại lọc</button>':''}
   </div>
  </div>
  ${hasBiFilters()?`<div class="pbi-active-bar"><span>Bộ lọc đang áp dụng: <b>${[BI.prog!=='all'&&('Chương trình: '+BI.prog),BI.range!=='all'&&('Thời gian: '+({today:'Hôm nay','7':'7 ngày','30':'30 ngày','90':'90 ngày'}[BI.range]||BI.range)),BI.from&&('Từ '+fmtDob(BI.from)),BI.to&&('Đến '+fmtDob(BI.to)),BI.gender!=='all'&&('Giới tính: '+BI.gender),BI.age!=='all'&&('Độ tuổi: '+BI.age),BI.q.trim()&&('Từ khoá: "'+BI.q.trim()+'"')].filter(Boolean).join(' · ')}</b></span><button type="button" class="btn sm ghost" data-a="bireset">Xoá toàn bộ bộ lọc</button></div>`:''}
  <div class="kpis">
   <div class="kpi" style="--c:#e0b85a"><small>Tổng lượt khách nhập</small><b>${totalF.toLocaleString('vi-VN')}</b><div class="ksub">${ALL_LEADS.length?Math.round(totalF/ALL_LEADS.length*100)+'% tổng dữ liệu hệ thống':'Chưa có hồ sơ'}</div></div>
   <div class="kpi" style="--c:#34d399"><small>Khách duy nhất (SĐT)</small><b>${uniqPhones.toLocaleString('vi-VN')}</b><div class="ksub">${totalF?Math.max(0,totalF-uniqPhones)+' lượt xem nhiều tab / quay lại':'—'}</div></div>
   <div class="kpi" style="--c:#38bdf8"><small>Nhập hôm nay</small><b>${todayCnt.toLocaleString('vi-VN')}</b><div class="ksub">Trung bình ${(trend.reduce((a,b)=>a+b.v,0)/Math.max(1,trend.length)).toFixed(1)} lượt / ngày</div></div>
   <div class="kpi" style="--c:#f472b6"><small>Chương trình nổi bật</small><b style="font-size:20px">${topProg?esc(topProg[0]):'—'}</b><div class="ksub">${topProg?`<em>${topProg[1]}</em> lượt (${Math.round(topProg[1]/Math.max(1,totalF)*100)}%)`:'Chưa có dữ liệu'}</div></div>
   <div class="kpi" style="--c:#a78bfa"><small>Độ phủ 7 chương trình</small><b>${activeToolsCnt} / 7</b><div class="ksub">Chương trình có lượt khai báo</div></div>
  </div>
  <div class="grid2">
   <div class="pan"><div class="pan-head"><h3>Xu hướng khai báo (${daysSpan} ngày gần nhất)</h3><span class="pan-hint">Biểu đồ cột &amp; đường xu hướng</span></div>${pbiComboChart(trend)}</div>
   <div class="pan"><div class="pan-head"><h3>So sánh theo 7 chương trình</h3><span class="pan-hint">Bấm để lọc chéo</span></div>${pbiProgBars(baseForProg,BI.prog,'filter')}</div>
  </div>
  <div class="pbi-grid3">
   <div class="pan"><div class="pan-head"><h3>Cơ cấu giới tính</h3><span class="pan-hint">Bấm để lọc chéo</span></div>${pbiDonut(filterLeads({ignoreGender:true}),BI.gender,true)}</div>
   <div class="pan"><div class="pan-head"><h3>Phân khúc độ tuổi</h3><span class="pan-hint">Bấm cột để lọc chéo</span></div>${pbiAgeChart(filterLeads({ignoreAge:true}),BI.age)}</div>
   <div class="pan"><div class="pan-head"><h3>Khung giờ khách xem</h3><span class="pan-hint">Phân bổ 24 giờ</span></div>${pbiHourChart(filtered)}</div>
  </div>
  <div class="pan">
   <div class="pan-head">
    <h3>Danh sách hồ sơ khách hàng chi tiết (${totalF.toLocaleString('vi-VN')})</h3>
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
     ${totalF?`<button type="button" class="btn sm ghost" data-a="biselall">Chọn tất cả ${totalF} dòng đang lọc</button>`:''}
     <select id="biSize" aria-label="Số dòng mỗi trang" style="width:auto;min-height:34px;padding:4px 10px;font-size:12.5px">
      ${[25,50,100].map(sz=>`<option value="${sz}" ${BI.size===sz?'selected':''}>${sz} dòng / trang</option>`).join('')}
     </select>
    </div>
   </div>
   ${BI.sel.size?`<div class="bulk-bar"><span>Đã chọn <b>${BI.sel.size}</b> hồ sơ khách hàng</span><div class="bulk-acts"><button type="button" class="btn sm ghost" data-a="xls" data-s="selected">⬇ Xuất Excel mục đã chọn</button><button type="button" class="btn sm red" data-a="lbulkdel">Xoá ${BI.sel.size} mục đã chọn</button><button type="button" class="btn sm ghost" data-a="biselclr">Bỏ chọn</button></div></div>`:''}
   <div class="tw"><table>
    <thead><tr>
     <th class="chk"><input type="checkbox" id="biChkAll" ${allPageChecked?'checked':''} aria-label="Chọn tất cả trang này"></th>
     <th>STT</th>
     <th class="sort" data-a="bisort" data-col="at">Thời gian${sortArrow('at')}</th>
     <th class="sort" data-a="bisort" data-col="source">Chương trình${sortArrow('source')}</th>
     <th class="sort" data-a="bisort" data-col="name">Họ và tên khách${sortArrow('name')}</th>
     <th class="sort" data-a="bisort" data-col="dob">Ngày sinh / Tuổi${sortArrow('dob')}</th>
     <th>Giới tính</th>
     <th class="sort" data-a="bisort" data-col="phone">Số điện thoại${sortArrow('phone')}</th>
     <th>Nội dung / Ghi chú</th>
     <th>Thành viên nhập</th>
     <th>Thao tác</th>
    </tr></thead>
    <tbody>
     ${slice.length?slice.map((l,i)=>{
      const checked=BI.sel.has(l.id);
      const sw=PROG_COLORS[l.source]||'#e0b85a';
      return`<tr class="${checked?'sel':''}">
       <td class="chk"><input type="checkbox" class="biChk" data-id="${esc(l.id)}" ${checked?'checked':''} aria-label="Chọn ${esc(l.name)}"></td>
       <td>${(BI.page-1)*BI.size+i+1}</td>
       <td>${fmt(l.at)}</td>
       <td><span class="pbi-prog-lbl"><span class="pbi-swatch" style="background:${sw}"></span>${esc(l.source)}</span></td>
       <td><div class="pbi-person"><span class="pbi-ava">${esc(l.initials)}</span><b>${esc(l.name)}</b></div></td>
       <td>${fmtDob(l.dob)}${l.age!==null?` <span style="color:#8eb5a4">(${l.age}t)</span>`:''}</td>
       <td>${esc(l.gender)}</td>
       <td>${esc(l.phone)}</td>
       <td class="pbi-note">${esc(l.note||'—')}</td>
       <td style="color:#9fc2b2">${esc(l.member)}</td>
       <td><button type="button" class="btn sm ghost" data-a="ldet" data-id="${esc(l.id)}">Chi tiết</button> <button type="button" class="btn sm red" data-a="ldel" data-id="${esc(l.id)}">Xoá</button></td>
      </tr>`;
     }).join(''):`<tr><td colspan="11"><div class="pbi-empty"><b>Chưa có hồ sơ khách hàng phù hợp</b>${hasBiFilters()?'Thử nới lỏng bộ lọc để xem toàn bộ danh sách khách đã xem.':'Mỗi khi khách khai báo thông tin trước khi xem 7 chương trình, dữ liệu sẽ tự động hiển thị tại đây.'}</div></td></tr>`}
    </tbody>
   </table></div>
   ${pager('bi',{page:BI.page,size:BI.size,total:totalF})}
  </div>`;

  let tm;
  $('#biQ').oninput=e=>{clearTimeout(tm);const v=e.target.value;tm=setTimeout(()=>{BI.q=v;BI.page=1;const p=v.length;renderAdmin();const f=$('#biQ');if(f){f.focus();f.setSelectionRange(p,p)}},220)};
  $('#biFrom').onchange=e=>{BI.from=e.target.value;BI.range='all';BI.page=1;renderAdmin()};
  $('#biTo').onchange=e=>{BI.to=e.target.value;BI.range='all';BI.page=1;renderAdmin()};
  $('#biGen').onchange=e=>{BI.gender=e.target.value;BI.page=1;renderAdmin()};
  $('#biSize').onchange=e=>{BI.size=+e.target.value;BI.page=1;renderAdmin()};
  const chkAll=$('#biChkAll');
  if(chkAll)chkAll.onchange=e=>{slice.forEach(r=>e.target.checked?BI.sel.add(r.id):BI.sel.delete(r.id));renderAdmin()};
  $$('.biChk',c).forEach(cb=>cb.onchange=e=>{const id=e.target.dataset.id;e.target.checked?BI.sel.add(id):BI.sel.delete(id);renderAdmin()});
  return;
 }

 if(pg==='acts'){
  const A=SS.acts,rows=TOOLS.map(t=>({k:t[0],n:t[1],o:A.byTool[t[0]]?.open||0,r:A.byTool[t[0]]?.result||0}));
  const days=SS.leads.days.map((k,i)=>({k,l:dl(k),v:A.byDay[i]||0})),res=rows.reduce((a,r)=>a+r.r,0),opn=rows.reduce((a,r)=>a+r.o,0);
  c.innerHTML=`<div class="pbi-head"><div><h1>Nhật ký hoạt động công cụ</h1><div class="pbi-sub"><span>Theo dõi chi tiết lượt mở và kết quả tra cứu</span></div></div>
  <div class="pbi-acts"><button class="btn sm ghost" data-a="refresh">↻ Làm mới</button><button class="btn sm" data-a="xls" data-s="acts">⬇ Xuất Excel báo cáo</button></div></div>
  <div class="kpis"><div class="kpi" style="--c:#e0b85a"><small>Lượt mở công cụ</small><b>${opn}</b></div><div class="kpi" style="--c:#34d399"><small>Kết quả đã lưu</small><b>${res}</b></div><div class="kpi" style="--c:#60a5fa"><small>Thành viên đã dùng</small><b>${A.members}</b></div><div class="kpi" style="--c:#a78bfa"><small>Hoạt động hôm nay</small><b>${A.today}</b></div></div>
  <div class="grid2"><div class="pan"><div class="pan-head"><h3>Hoạt động 14 ngày gần nhất</h3></div>${days.length?pbiComboChart(days):''}</div><div class="pan"><div class="pan-head"><h3>Lượt mở theo công cụ</h3></div>${hbars(rows.map(r=>({l:r.n,v:r.o,c:PROG_COLORS[r.n]||'#e0b85a'})))}</div></div>
  <div class="grid3"><div class="pan"><div class="pan-head"><h3>Tổng hợp theo công cụ</h3></div><div class="tw"><table><tr><th>Công cụ</th><th>Lượt mở</th><th>Kết quả</th><th>Tỉ lệ</th></tr>${rows.map(r=>`<tr><td>${esc(r.n)}</td><td>${r.o}</td><td>${r.r}</td><td>${r.o?Math.round(r.r/r.o*100)+'%':'—'}</td></tr>`).join('')}</table></div></div>
  <div class="pan"><div class="pan-head"><h3>Thành viên dùng nhiều nhất</h3></div><div class="tw"><table><tr><th>Thành viên</th><th>SĐT</th><th>Mở</th><th>Kết quả</th><th>Gần nhất</th><th></th></tr>${A.top.map(m=>`<tr><td>${esc(m.name)}</td><td>${esc(m.phone)}</td><td>${m.open}</td><td>${m.result}</td><td>${fmt(m.last)}</td><td><button class="btn sm ghost" data-a="actmem" data-ph="${esc(m.phone)}">Xem</button></td></tr>`).join('')||'<tr><td colspan="6">Chưa có hoạt động.</td></tr>'}</table></div></div></div>
  <div class="pan"><div class="pan-head"><h3>Chi tiết sự kiện${AP.phone?` — thành viên ${esc(AP.phone)} <button class="btn sm ghost" data-a="actclr">Bỏ lọc</button>`:''}</h3></div>
  <div class="bar"><input id="aQ" placeholder="Tìm tên / SĐT / kết quả" value="${esc(AP.q)}"><select id="aT"><option value="">Mọi công cụ</option>${TOOLS.map(t=>`<option value="${t[0]}" ${AP.tool===t[0]?'selected':''}>${esc(t[1])}</option>`).join('')}</select>
  <select id="aE"><option value="">Mọi sự kiện</option><option value="open" ${AP.event==='open'?'selected':''}>Mở công cụ</option><option value="input" ${AP.event==='input'?'selected':''}>Đã nhập thông tin</option><option value="result" ${AP.event==='result'?'selected':''}>Đã ra kết quả</option></select>
  <select id="aR"><option value="0">Tất cả thời gian</option><option value="1" ${AP.range===1?'selected':''}>24 giờ</option><option value="7" ${AP.range===7?'selected':''}>7 ngày</option><option value="30" ${AP.range===30?'selected':''}>30 ngày</option></select></div>
  <div class="tw"><table><tr><th>Thời gian</th><th>Thành viên</th><th>SĐT</th><th>Công cụ</th><th>Sự kiện</th><th>Người được xem</th><th>Ngày sinh</th><th>Kết quả chính</th><th></th></tr>
  ${AP.rows.map((a,i)=>`<tr><td>${fmt(a.at)}</td><td>${esc(a.name)}</td><td>${esc(a.phone)}</td><td>${esc(TN[a.tool]||a.tool)}</td><td><span class="tag ${a.event==='result'?'t-active':'t-none'}">${EV[a.event]||a.event}</span></td><td>${esc(a.who||'—')}</td><td>${a.dob?fmtDob(a.dob):'—'}</td><td class="pbi-note">${esc(a.headline||'—')}</td><td>${a.detail?`<button class="btn sm ghost" data-a="actdet" data-i="${i}">Chi tiết</button>`:''}</td></tr>`).join('')||'<tr><td colspan="9">Chưa có hoạt động nào.</td></tr>'}</table></div>${pager('acts',AP)}</div>`;
  let tm;$('#aQ').oninput=e=>{clearTimeout(tm);const v=e.target.value;tm=setTimeout(async()=>{AP.q=v;AP.page=1;const p=v.length;await loadActs();renderAdmin();const f=$('#aQ');if(f){f.focus();f.setSelectionRange(p,p)}},350)};
  [['aT','tool'],['aE','event']].forEach(([i,k])=>$('#'+i).onchange=async e=>{AP[k]=e.target.value;AP.page=1;await loadActs();renderAdmin()});
  $('#aR').onchange=async e=>{AP.range=+e.target.value;AP.page=1;await loadActs();renderAdmin()};
  return;
 }

 if(pg==='users'){
  c.innerHTML=`<div class="pbi-head"><div><h1>Quản lý tài khoản thành viên</h1><div class="pbi-sub"><span>Tổng <b>${U.length}</b> tài khoản</span></div></div><div class="pbi-acts"><button class="btn sm" data-a="xls" data-s="users">⬇ Xuất Excel</button></div></div>
  <div class="pan" style="margin-bottom:14px"><div class="pan-head"><h3>Tạo tài khoản thành viên mới</h3></div><div class="frm" style="grid-template-columns:repeat(auto-fit,minmax(175px,1fr))">
  <div><label class="f">Họ và tên</label><input id="nName"></div><div><label class="f">Ngày tháng năm sinh</label><input id="nDob" type="date"></div>
  <div><label class="f">Giới tính</label><select id="nGen"><option value="">Chọn…</option><option>Nam</option><option>Nữ</option><option>Khác</option></select></div>
  <div><label class="f">Số điện thoại (tài khoản đăng nhập)</label><input id="nPhone" inputmode="tel"></div><div><label class="f">Email nhận OTP</label><input id="nMail" type="email"></div>
  <div><label class="f">Gói sử dụng</label><select id="nK"><option value="">Chưa cấp gói</option><option value="trial">Dùng thử (miễn phí)</option><option value="paid">Chính thức (thu phí)</option></select></div>
  <div id="nAw" hidden><label class="f">Thời hạn</label><select id="nA"></select></div><div id="nFw" hidden><label class="f">Số phí khách đã chuyển (đồng)</label><input id="nF" inputmode="numeric" placeholder="VD: 1500000"></div></div>
  <div class="err" id="nE"></div><div style="margin-top:12px"><button class="btn" data-a="ucreate">Khởi tạo tài khoản + tạo mật khẩu tạm</button></div>
  ${lastTemp?`<div class="demo" style="margin-top:12px"><b>${esc(lastTemp.name||'')}</b> — tài khoản <b>${esc(lastTemp.phone)}</b> · mật khẩu tạm: <b style="font-size:20px;letter-spacing:2px">${esc(lastTemp.temp)}</b> <button class="btn sm ghost" data-a="copy">Sao chép mật khẩu</button> <button class="btn sm" data-a="copymsg">Sao chép tin nhắn gửi khách</button>
  <textarea id="tmsg" readonly rows="7" style="margin-top:8px">${esc(inviteMsg(lastTemp))}</textarea><small>Chỉ hiển thị 1 lần. Khách đăng nhập bằng SĐT + mật khẩu tạm, rồi đặt mật khẩu mới và xác nhận OTP gửi về email.</small></div>`:''}</div>
  <div class="tw"><table><tr><th>Họ tên</th><th>SĐT</th><th>Email</th><th>Gói</th><th>Phí đã chuyển</th><th>Hết hạn</th><th>Trạng thái</th><th>Thao tác</th></tr>${U.map(userRow).join('')||'<tr><td colspan="8">Chưa có tài khoản.</td></tr>'}</table></div>`;
  const fl=()=>{const k=$('#nK').value,p=k==='paid';$('#nAw').hidden=!k;$('#nFw').hidden=!p;if(k)$('#nA').innerHTML=(p?[1,3,6,12]:[3,5,7]).map(n=>`<option value="${n}">${n} ${p?'tháng':'ngày'}</option>`).join('')};$('#nK').onchange=fl;
  return;
 }

 if(pg==='notes'){
  c.innerHTML=`<div class="pbi-head"><div><h1>Thông báo đến thành viên</h1><div class="pbi-sub"><span>Gửi thông báo trực tiếp tới tài khoản thành viên</span></div></div></div>
  <div class="pan" style="margin-bottom:14px"><div class="frm"><div class="full"><label class="f">Tiêu đề / ghi chú ngắn</label><input id="tT"></div>
  <div class="full"><label class="f">Nội dung văn bản</label><textarea id="tX" rows="4"></textarea></div><div><label class="f">Hình ảnh (tuỳ chọn)</label><input id="tI" type="file" accept="image/*"></div>
  <div><label class="f">Gửi đến</label><select id="tG"><option value="all">Tất cả thành viên</option>${AD.users.map(u=>`<option value="${esc(u.phone)}">${esc(u.name)} — ${esc(u.phone)}</option>`).join('')}</select></div></div>
  <div class="err" id="tE"></div><div style="margin-top:12px"><button class="btn" data-a="nsend">Gửi thông báo</button></div></div>
  ${AD.notices.map(n=>`<div class="nt"><h4>${esc(n.title||'Thông báo')}</h4><time>${fmt(n.at)} · gửi đến ${n.target==='all'?'tất cả':esc(n.target)}</time>${n.text?`<p>${esc(n.text)}</p>`:''}${n.image?`<img src="${esc(n.image)}" style="max-height:160px" alt="">`:''}<div><button class="btn sm red" data-a="ndel" data-id="${n.id}">Xoá</button></div></div>`).join('')||'<div class="nt">Chưa có thông báo.</div>'}`;
 }
}

function compress(file){return new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{let w=Math.min(900,im.width),h=im.height*w/im.width;const cv=document.createElement('canvas');
 for(let q=.8;q>=.3;q-=.1){cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);const d=cv.toDataURL('image/jpeg',q);if(d.length<=140000)return res(d)}w*=.7;h*=.7;cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);res(cv.toDataURL('image/jpeg',.4))};im.onerror=()=>rej();im.src=u})}
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},500)}
async function fetchAll(what){let out=[],from=0,total=1;while(from<total){const r=await api('admin.export',{what,from,limit:5000});if(!r.ok)throw new Error(r.error||'Không tải được dữ liệu');total=r.total;if(!r.rows.length)break;out=out.concat(r.rows);from+=r.rows.length}return out}
const xlsReady=()=>new Promise(res=>{let n=0;const t=setInterval(()=>{if(window.XLSX||++n>30){clearInterval(t);res(!!window.XLSX)}},100)});
function autoCols(aoa){
 if(!aoa||!aoa.length)return[];
 const n=aoa[0].length,w=Array(n).fill(12);
 aoa.forEach(row=>{for(let i=0;i<n;i++){const len=String(row[i]??'').length;if(len+3>w[i])w[i]=Math.min(48,len+3)}});
 return w.map(wch=>({wch}));
}
function buildLeadSummarySheets(rows){
 const todayKey=day(now()),cut7=now()-7*86400000;
 const uniqAll=new Set(rows.map(r=>String(r.phone||'').replace(/\D/g,'')).filter(Boolean)).size;
 const kpiSheet=[
  ['BÁO CÁO POWER BI — ĐÀO TẠO KHAI MINH',''],
  ['Thời điểm xuất báo cáo',fmt(now())],
  ['Tổng số hồ sơ khách nhập',rows.length],
  ['Số khách hàng duy nhất (theo SĐT)',uniqAll],
  ['Lượt nhập hôm nay',rows.filter(r=>r.dayKey===todayKey).length],
  ['Lượt nhập 7 ngày gần nhất',rows.filter(r=>(r.at||0)>=cut7).length],
  ['',''],
  ['PHÂN BỔ THEO 7 CHƯƠNG TRÌNH & TRANG CHỦ','','','','',''],
  ['Chương trình','Tổng lượt nhập','Khách duy nhất (SĐT)','Tỉ trọng (%)','Hôm nay','7 ngày gần nhất']
 ];
 PROG_LIST.forEach(p=>{
  const sub=rows.filter(r=>r.source===p);
  const up=new Set(sub.map(r=>String(r.phone||'').replace(/\D/g,'')).filter(Boolean)).size;
  const pct=rows.length?Math.round(sub.length/rows.length*1000)/10+'%':'0%';
  kpiSheet.push([p,sub.length,up,pct,sub.filter(r=>r.dayKey===todayKey).length,sub.filter(r=>(r.at||0)>=cut7).length]);
 });
 const detailSheet=[['STT','Thời gian nhập','Chương trình (Tab)','Họ và tên','Ngày sinh','Tuổi','Giới tính','Số điện thoại','Nội dung / Ghi chú','Thành viên thao tác']]
  .concat(rows.map((l,i)=>[i+1,fmt(l.at),l.source,l.name,fmtDob(l.dob),l.age!==null?l.age:'',l.gender,String(l.phone),l.note||'',l.member]));
 const byDayMap={};
 rows.forEach(r=>{
  if(!r.dayKey)return;
  const row=byDayMap[r.dayKey]||(byDayMap[r.dayKey]={total:0,progs:{}});
  row.total++;row.progs[r.source]=(row.progs[r.source]||0)+1;
 });
 const dailySheet=[['Ngày','Tổng lượt'].concat(PROG_LIST)]
  .concat(Object.keys(byDayMap).sort().reverse().map(dk=>[fmtDob(dk),byDayMap[dk].total].concat(PROG_LIST.map(p=>byDayMap[dk].progs[p]||0))));
 return[
  ['Tong quan Power BI',kpiSheet,false],
  ['Chi tiet khach hang',detailSheet,true],
  ['Thong ke theo ngay',dailySheet,true]
 ];
}
async function exportXls(scope){
 const stamp=day(now());toast('Đang chuẩn bị file Excel…');
 try{
  const sheets=[],U=AD.users;
  if(scope==='filtered'||scope==='selected'){
   const rows=scope==='selected'?ALL_LEADS.filter(r=>BI.sel.has(r.id)):sortLeads(filterLeads());
   if(!rows.length){toast('Không có dữ liệu nào để xuất Excel');return}
   buildLeadSummarySheets(rows).forEach(s=>sheets.push(s));
  }
  if(scope==='all'){
   const L=(await fetchAll('leads')).map(parseLead).sort((a,b)=>(b.at||0)-(a.at||0));
   buildLeadSummarySheets(L).forEach(s=>sheets.push(s));
  }
  if(scope==='all'||scope==='users'){
   sheets.push(['Tai khoan',[['Họ tên','Ngày sinh','Giới tính','SĐT','Email','Gói','Phí đã chuyển (đ)','Hết hạn','Trạng thái']].concat(U.map(u=>[u.name,fmtDob(u.dob),u.gender,String(u.phone),u.email,planName(u),u.fee||0,fmt(u.expireAt),ST[stOf(u)]])),true]);
   const C=[['Họ tên','SĐT','Ngày cấp','Loại','Thời hạn','Phí đã chuyển (đ)','Từ','Đến','Ghi chú']];U.forEach(u=>(u.grants||[]).forEach(g=>C.push([u.name,String(u.phone),fmt(g.at),g.kind==='trial'?'Dùng thử':'Chính thức',g.amount+(g.kind==='trial'?' ngày':' tháng'),g.fee,fmt(g.from),fmt(g.to),g.note||''])));sheets.push(['Lich su cap goi',C,true]);
  }
  if(scope==='all'||scope==='acts'){
   const A=await fetchAll('acts');
   sheets.push(['Nhat ky cong cu',[['STT','Thời gian','Thành viên','SĐT thành viên','Công cụ','Sự kiện','Người được xem','Ngày sinh','Kết quả chính','Chi tiết']].concat(A.map((a,i)=>[i+1,fmt(a.at),a.name,String(a.phone),TN[a.tool]||a.tool,EV[a.event]||a.event,a.who||'',a.dob?fmtDob(a.dob):'',a.headline||'',flat(parseDetail(a))])),true]);
   const T=TOOLS.map(t=>{const x=A.filter(a=>a.tool===t[0]),o=x.filter(a=>a.event==='open').length,r=x.filter(a=>a.event==='result').length;return[t[1],o,r,new Set(x.map(a=>a.phone)).size,o?Math.round(r/o*100)+'%':'']});
   sheets.push(['Tong hop cong cu',[['Công cụ','Lượt mở','Kết quả đã lưu','Số thành viên dùng','Tỉ lệ ra kết quả']].concat(T),true]);
  }
  const nm={all:'khai-minh-powerbi-toan-bo',filtered:'khai-minh-khach-hang-loc',selected:'khai-minh-khach-hang-chon',users:'khai-minh-tai-khoan',acts:'khai-minh-nhat-ky'}[scope]||'khai-minh';
  if(await xlsReady()){
   const wb=XLSX.utils.book_new();
   sheets.forEach(([title,aoa,autoFilter])=>{
    const ws=XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols']=autoCols(aoa);
    if(autoFilter&&aoa.length>1&&ws['!ref'])ws['!autofilter']={ref:ws['!ref']};
    XLSX.utils.book_append_sheet(wb,ws,title.slice(0,31));
   });
   XLSX.writeFile(wb,nm+'-'+stamp+'.xlsx');
   toast('Đã xuất file Excel thành công');
  }else{
   const csv=r=>'\ufeff'+r.map(x=>x.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
   sheets.forEach(([title,aoa])=>download(nm+'-'+title.replace(/\s+/g,'-')+'-'+stamp+'.csv',new Blob([csv(aoa)],{type:'text/csv;charset=utf-8'})));
   toast('Đã xuất file CSV tương thích Excel');
  }
 }catch(e){toast('Xuất Excel lỗi: '+(e.message||e))}
}

function leadDetailModal(id){
 const l=ALL_LEADS.find(x=>x.id===id);if(!l)return;
 const normP=String(l.phone||'').replace(/\D/g,'');
 const hist=normP?ALL_LEADS.filter(x=>String(x.phone||'').replace(/\D/g,'')===normP):[l];
 modal(`<h2>Hồ sơ khách hàng</h2>
  <p style="margin:0 0 12px;color:#9fc2b2">${esc(l.source)} · ${fmt(l.at)}</p>
  <div class="demo" style="margin-top:0;line-height:1.7">
   <b>${esc(l.name)}</b> (${esc(l.gender)}${l.age!==null?', '+l.age+' tuổi':''})<br>
   Ngày sinh: <b>${fmtDob(l.dob)}</b><br>
   Số điện thoại: <b>${esc(l.phone)}</b><br>
   Thành viên thao tác: <b>${esc(l.member)}</b><br>
   Nội dung / Ghi chú: ${esc(l.note||'—')}
  </div>
  ${hist.length>1?`<div style="margin-top:14px"><label class="f">Lịch sử tra cứu cùng SĐT (${hist.length} lượt)</label><div class="tw" style="max-height:180px"><table><tr><th>Thời gian</th><th>Chương trình</th><th>Ghi chú</th></tr>${hist.map(h=>`<tr><td>${fmt(h.at)}</td><td><b>${esc(h.source)}</b></td><td class="pbi-note">${esc(h.note||'—')}</td></tr>`).join('')}</table></div></div>`:''}
  <div class="acts"><button type="button" class="btn sm ghost" id="ldCopy">Sao chép SĐT</button><button type="button" class="btn sm red" id="ldDel">Xoá hồ sơ này</button><button type="button" class="btn sm" id="ldClose">Đóng</button></div>`,()=>{
  $('#ldClose').onclick=closeModal;
  $('#ldCopy').onclick=()=>copy(String(l.phone||''));
  $('#ldDel').onclick=()=>deleteLeadConfirm(l.id);
 });
}
function deleteLeadConfirm(id){
 const l=ALL_LEADS.find(x=>x.id===id);
 const label=l?`${l.name} (${l.phone}) — ${l.source}`:'hồ sơ này';
 confirmModal('Xoá hồ sơ khách hàng','Bạn có chắc muốn xoá vĩnh viễn '+label+'? Hành động này không thể hoàn tác.','Xoá vĩnh viễn',async(_b,er)=>{
  const r=await api('admin.lead.delete',{id});
  if(!r.ok){if(er)er.textContent=r.error||'Xoá thất bại.';return}
  ALL_LEADS=ALL_LEADS.filter(x=>x.id!==String(id));
  BI.sel.delete(String(id));
  closeModal();
  await loadAdmin();
  renderAdmin();
  toast('Đã xoá hồ sơ khách hàng');
 });
}
function bulkDeleteLeads(){
 const ids=[...BI.sel];
 if(!ids.length)return;
 confirmModal('Xoá hàng loạt '+ids.length+' hồ sơ','Bạn có chắc muốn xoá vĩnh viễn '+ids.length+' hồ sơ khách hàng đã chọn khỏi hệ thống? Hành động này không thể hoàn tác.','Xoá '+ids.length+' hồ sơ',async(btn,er)=>{
  let done=0,fail=0;
  for(const id of ids){
   btn.textContent=`Đang xoá ${done+1}/${ids.length}…`;
   const r=await api('admin.lead.delete',{id});
   if(r.ok){done++;BI.sel.delete(id);ALL_LEADS=ALL_LEADS.filter(x=>x.id!==id)}
   else fail++;
  }
  if(fail&&!done){if(er)er.textContent='Không thể xoá dữ liệu. Vui lòng thử lại.';return}
  closeModal();
  await loadAdmin();
  renderAdmin();
  toast(fail?`Đã xoá ${done} hồ sơ (${fail} lỗi)`:`Đã xoá thành công ${done} hồ sơ khách hàng`);
 });
}

function grantModal(id){const u=AD.users.find(x=>x.id===id);
 modal(`<h2>Cấp / gia hạn gói</h2><p style="margin-top:0">${esc(u.name)} — ${esc(u.phone)}<br>Hết hạn hiện tại: ${fmt(u.expireAt)}</p>
 <div class="row"><label class="f">Loại gói</label><select id="gK"><option value="trial">Dùng thử (không thu phí)</option><option value="paid">Tài khoản chính (thu phí)</option></select></div>
 <div class="row"><label class="f">Thời hạn</label><select id="gA"></select></div><div class="row" id="gFw" hidden><label class="f">Số phí khách đã chuyển (đồng)</label><input id="gF" inputmode="numeric" placeholder="VD: 1500000"></div>
 <div class="row"><label class="f">Ghi chú (tuỳ chọn)</label><input id="gN"></div><div class="err" id="gE"></div><div class="acts"><button class="btn ghost" id="gC">Đóng</button><button class="btn" id="gOk">Xác nhận cấp gói</button></div>`,()=>{
 const fill=()=>{const p=$('#gK').value==='paid';$('#gA').innerHTML=(p?[1,3,6,12]:[3,5,7]).map(n=>`<option value="${n}">${n} ${p?'tháng':'ngày'}</option>`).join('');$('#gFw').hidden=!p};
 $('#gK').onchange=fill;fill();$('#gC').onclick=closeModal;
 $('#gOk').onclick=async()=>{const r=await api('admin.user.grant',{id,kind:$('#gK').value,amount:$('#gA').value,fee:($('#gF').value||'0').replace(/\D/g,''),note:$('#gN').value});
  if(!r.ok)return $('#gE').textContent=r.error;closeModal();toast('Đã cấp gói');await loadAdmin();await showPage()}})}

$('#aCnt').onclick=async e=>{
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return;
 const a=b.dataset.a,id=b.dataset.id;
 if(a==='refresh'){await loadAdmin();await loadAllLeads();if(pg==='acts')await loadActs();renderAdmin();return toast('Đã đồng bộ dữ liệu mới nhất')}
 if(a==='xls')return exportXls(b.dataset.s||'all');
 if(a==='dashr'){BI.dashRange=b.dataset.v||'14';return renderAdmin()}
 if(a==='gousers')return showPage('users');
 if(a==='jumpprog'){BI.prog=b.dataset.prog||'all';BI.page=1;return showPage('leads')}
 if(a==='biprog'){const p=b.dataset.prog||'all';BI.prog=(BI.prog===p&&p!=='all')?'all':p;BI.page=1;return renderAdmin()}
 if(a==='birange'){BI.range=b.dataset.v||'all';BI.from='';BI.to='';BI.page=1;return renderAdmin()}
 if(a==='bigen'){const g=b.dataset.g||'all';BI.gender=BI.gender===g?'all':g;BI.page=1;if(pg==='dash')return showPage('leads');return renderAdmin()}
 if(a==='biage'){const ag=b.dataset.age||'all';BI.age=BI.age===ag?'all':ag;BI.page=1;if(pg==='dash')return showPage('leads');return renderAdmin()}
 if(a==='bireset'){BI.prog='all';BI.range='all';BI.from='';BI.to='';BI.gender='all';BI.age='all';BI.q='';BI.page=1;return renderAdmin()}
 if(a==='bisort'){const col=b.dataset.col||'at';if(BI.sortBy===col)BI.sortDir=BI.sortDir==='asc'?'desc':'asc';else{BI.sortBy=col;BI.sortDir=col==='at'?'desc':'asc'}BI.page=1;return renderAdmin()}
 if(a==='biselall'){filterLeads().forEach(r=>BI.sel.add(r.id));return renderAdmin()}
 if(a==='biselclr'){BI.sel.clear();return renderAdmin()}
 if(a==='ldet')return leadDetailModal(id);
 if(a==='ldel')return deleteLeadConfirm(id);
 if(a==='lbulkdel')return bulkDeleteLeads();
 if(a==='health'||a==='testmail'){const r=a==='health'?await api('admin.health',{}):await api('admin.testmail',{});
  if(a==='testmail')return toast(r.ok?'Đã gửi mail thử đến '+r.to+' — hãy kiểm tra hộp thư (cả Spam)':r.error);
  if(!r.ok)return toast(r.error);
  return modal(`<h2>Kiểm tra hệ thống</h2><div class="demo" style="white-space:pre-wrap">Phiên bản máy chủ: ${esc(r.version)}\nKhách để lại thông tin: ${r.leads}\nHoạt động đã lưu: ${r.acts}\nTài khoản: ${r.users}\nMail OTP gửi từ: ${esc(r.sendMail)} (tài khoản Google triển khai)\nMail quản trị nhận OTP: ${esc(r.adminMail)}\nHạn mức gửi mail còn lại hôm nay: ${r.mailQuota==null?'không rõ':r.mailQuota}\nGoogle Sheet lưu dữ liệu: ${esc(r.sheetUrl||'—')}</div><div class="acts"><button class="btn ghost" id="hT">Gửi mail thử</button><button class="btn" id="hX">Đóng</button></div>`,()=>{$('#hX').onclick=closeModal;$('#hT').onclick=async()=>{const tb=$('#hT');if(!tb)return;tb.disabled=true;const x=await api('admin.testmail',{});tb.disabled=false;toast(x.ok?'Đã gửi mail thử đến '+x.to+' — kiểm tra hộp thư (cả Spam)':x.error)}})}
 if(a==='pg'){
  if(b.dataset.w==='bi'){BI.page=Math.max(1,BI.page+(+b.dataset.d));return renderAdmin()}
  AP.page=Math.max(1,AP.page+(+b.dataset.d));return showPage();
 }
 if(a==='actmem'){AP.phone=b.dataset.ph;AP.page=1;return showPage()}
 if(a==='actclr'){AP.phone='';AP.page=1;return showPage()}
 if(a==='actdet'){const x=AP.rows[+b.dataset.i];if(!x)return;const dt=parseDetail(x);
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
 if(a==='udel'||a==='ndel'){
  const isU=a==='udel';
  const u=isU?AD.users.find(x=>x.id===id):null;
  confirmModal(isU?'Xoá tài khoản thành viên':'Xoá thông báo',isU?`Bạn có chắc muốn xoá tài khoản ${u?u.name+' ('+u.phone+')':'này'}? Hành động không thể hoàn tác.`:'Bạn có chắc muốn xoá thông báo này? Hành động không thể hoàn tác.','Xác nhận xoá',async(_btn,er)=>{
   const r=await api(isU?'admin.user.delete':'admin.notice.delete',{id});
   if(!r.ok){if(er)er.textContent=r.error||'Xoá thất bại';return}
   if(isU&&lastTemp&&u&&u.phone===lastTemp.phone)lastTemp=null;
   closeModal();await loadAdmin();await showPage();toast('Đã xoá');
  });
  return;
 }
 if(a==='nsend'){let img='';const f=$('#tI').files[0];if(f){try{img=await compress(f)}catch(x){return $('#tE').textContent='Không đọc được hình ảnh'}}
  const r=await api('admin.notice.create',{title:$('#tT').value,text:$('#tX').value,target:$('#tG').value,image:img});
  if(!r.ok)return $('#tE').textContent=r.error;toast('Đã gửi thông báo');await loadAdmin();renderAdmin()}
};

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
