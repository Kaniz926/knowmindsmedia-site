/* SS Jena & Co. — shared site script */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const live=/(^|\.)knowmindsmedia\.com$/.test(location.hostname);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* In previews outside the real site, folder links need index.html */
if(!live){
  $$('a[href]').forEach(a=>{const h=a.getAttribute('href');if(h&&!/^(https?:|tel:|mailto:|#)/.test(h)&&/\/(#.*)?$/.test(h))a.setAttribute('href',h.replace(/\/(#.*)?$/,'/index.html$1'))});
}

/* header shadow + back to top */
const hdr=$('.hdr'),tt=$('.totop');
const onScroll=()=>{const y=scrollY>30;hdr&&hdr.classList.toggle('scrolled',y);tt&&tt.classList.toggle('on',scrollY>700)};
addEventListener('scroll',onScroll,{passive:true});onScroll();
tt&&tt.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));

/* mega menu: click/keyboard support */
const dd=$('.dd');
if(dd){const b=$('button',dd);b.addEventListener('click',()=>{const o=dd.classList.toggle('open');b.setAttribute('aria-expanded',o)});
  document.addEventListener('click',e=>{if(!dd.contains(e.target)){dd.classList.remove('open');b.setAttribute('aria-expanded','false')}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){dd.classList.remove('open');b.setAttribute('aria-expanded','false')}})}

/* mobile drawer */
const dr=$('.drawer');
if(dr){const open=v=>{dr.classList.toggle('open',v);document.body.style.overflow=v?'hidden':'';if(v)$('.x button',dr).focus()};
  $('.burger').addEventListener('click',()=>open(true));
  $('.scrim',dr).addEventListener('click',()=>open(false));$('.x button',dr).addEventListener('click',()=>open(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')open(false)})}

/* hero slider */
const hero=$('.hero');
if(hero){const sl=$$('.slide',hero),dots=$('.dots',hero);let i=0,t;
  dots.innerHTML=sl.map((_,k)=>`<button type="button" aria-label="Slide ${k+1}"><span></span></button>`).join('');
  const db=$$('button',dots);
  const go=n=>{sl[i].classList.remove('on');db[i].classList.remove('on');i=(n+sl.length)%sl.length;sl[i].classList.add('on');const s=db[i].firstChild;db[i].classList.add('on');s.style.animation='none';void s.offsetWidth;s.style.animation='';sl.forEach((s2,k)=>s2.setAttribute('aria-hidden',k!==i))};
  const play=()=>{clearInterval(t);if(!reduce)t=setInterval(()=>go(i+1),6000)};
  db.forEach((b,k)=>b.addEventListener('click',()=>{go(k);play()}));
  $('.prev',hero).addEventListener('click',()=>{go(i-1);play()});$('.next',hero).addEventListener('click',()=>{go(i+1);play()});
  hero.addEventListener('mouseenter',()=>clearInterval(t));hero.addEventListener('mouseleave',play);
  let x0=null;hero.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
  hero.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50){go(i+(dx<0?1:-1));play()}x0=null});
  go(0);play()}

/* reveal on scroll */
if('IntersectionObserver' in window&&!reduce){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(el=>io.observe(el))}
else $$('.rv').forEach(el=>el.classList.add('in'));

/* India time */
const ist=()=>{const o={};new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',weekday:'short',hour12:false}).formatToParts(new Date()).forEach(x=>o[x.type]=x.value);return{y:+o.year,m:+o.month-1,d:+o.day,h:+o.hour%24,min:+o.minute,wd:o.weekday}};
const now=ist();
$$('.yr').forEach(e=>e.textContent=now.y);

/* open / closed status */
const wi=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(now.wd),mins=now.h*60+now.min;
let st,on=false;
if(wi===6)st='Closed today (Sunday)';else if(mins<600)st='Opens today at 10:00 AM';else if(mins>=780&&mins<810)st='Lunch break, back at 1:30 PM';else if(mins<1140){st='Open now, until 7:00 PM';on=true}else st=wi===5?'Closed now, opens Monday 10 AM':'Closed now, opens tomorrow 10 AM';
$$('.openst').forEach(e=>{e.textContent=st;e.classList.toggle('isopen',on)});
const ht=$('#hours');
if(ht){const D=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];ht.innerHTML=D.map((d,k)=>`<tr${k===wi?' style="background:var(--sky)"':''}><td>${d}${k===wi?' · today':''}</td><td style="text-align:right;font-weight:600;white-space:nowrap">${k===6?'Closed':'10:00 AM – 7:00 PM'}</td></tr>`).join('')}

/* compliance due dates from today */
const M=['January','February','March','April','May','June','July','August','September','October','November','December'],Ms=M.map(m=>m.slice(0,3)),W=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const rules=(y,m,d)=>{const o=[],pv=M[(m+11)%12];
  if(d===7&&m!==3)o.push(['TDS & TCS deposit',`Tax deducted or collected in ${pv}`,'Income tax']);
  if(d===7&&m===3)o.push(['TCS deposit','Tax collected in March','Income tax']);
  if(d===30&&m===3)o.push(['TDS deposit','Tax deducted in March','Income tax']);
  if(d===11)o.push(['GSTR-1',`Outward supplies for ${pv} (monthly filers)`,'GST']);
  if(d===20)o.push(['GSTR-3B',`Return and tax payment for ${pv} (monthly filers)`,'GST']);
  if(d===15){const a={5:'15%',8:'45%',11:'75%',2:'100%'}[m];if(a)o.push(['Advance tax instalment',`At least ${a} of the year's estimated tax`,'Income tax'])}
  if(d===15&&m===5)o.push(['Salary TDS certificates','Issue to employees for the year just ended','Income tax']);
  if(d===31){const q={6:'April–June',9:'July–September',0:'October–December',4:'January–March'}[m];if(q)o.push(['TDS / TCS quarterly return',`Quarter ${q}`,'Income tax'])}
  if(d===30&&m===4)o.push(['LLP annual return (Form 11)','For the year ended 31 March','ROC']);
  if(d===30&&m===8)o.push(['Company AGM','Last date to hold the annual general meeting','ROC']);
  if(d===30&&m===9)o.push(['LLP accounts (Form 8)','Statement of account and solvency','ROC']);
  if(d===31&&m===6)o.push(['Income tax return','ITR-1 and ITR-2 (no business income)','Income tax']);
  if(d===31&&m===7)o.push(['Income tax return','ITR-3 and ITR-4, business or professional income, no audit','Income tax']);
  if(d===31&&m===9)o.push(['Income tax return','Taxpayers whose accounts must be audited','Income tax']);
  if(d===31&&m===11){o.push(['Belated income tax return','Last date for the year just ended','Income tax']);o.push(['GSTR-9 annual return','For the year ended 31 March','GST'])}
  return o};
$$('.cal[data-n]').forEach(ul=>{const n=+ul.dataset.n,base=Date.UTC(now.y,now.m,now.d),out=[];
  for(let k=0;k<400&&out.length<n;k++){const t=new Date(base+k*864e5),r=rules(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate());r.forEach(x=>{if(out.length<n)out.push({t,k,x})})}
  ul.innerHTML=out.map(({t,k,x})=>`<li class="${k===0?'today':''}"><div class="d"><b>${t.getUTCDate()}</b><span>${Ms[t.getUTCMonth()]}</span></div><div class="t"><em>${esc(x[2])} · ${k===0?'today':k===1?'tomorrow':W[t.getUTCDay()]+', in '+k+' days'}</em><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div></li>`).join('')});

/* booking form (3 steps) -> WhatsApp */
const bk=$('#bk');
if(bk){
  const st={service:'',mode:'At the office',day:'',slot:''};let step=1;
  const err=$('.err',bk),prog=$$('.prog li',bk),steps=$$('.stp',bk),back=$('.back',bk),next=$('.next',bk),send=$('.send',bk);
  const pick=(btn,grp)=>{$$('[aria-pressed]',grp).forEach(b=>b.setAttribute('aria-pressed',b===btn));err.textContent=''};
  /* services */
  const tiles=$('.tiles',bk);
  tiles.addEventListener('click',ev=>{const t=ev.target.closest('.tile');if(!t)return;pick(t,tiles);st.service=t.dataset.v;setTimeout(()=>go(2),180)});
  const pre=new URLSearchParams(location.search).get('service');
  if(pre){const t=$(`.tile[data-k="${CSS.escape(pre)}"]`,tiles);if(t){pick(t,tiles);st.service=t.dataset.v}}
  /* mode + slot */
  $$('.seg',bk).forEach(g=>g.addEventListener('click',ev=>{const o=ev.target.closest('.opt');if(!o)return;pick(o,g);st[g.dataset.g]=o.dataset.v}));
  /* next 7 working days (Mon–Sat) in India time */
  const dg=$('.days',bk),base=Date.UTC(now.y,now.m,now.d),late=now.h*60+now.min>=1080,list=[];
  for(let k=late?1:0;list.length<7&&k<14;k++){const t=new Date(base+k*864e5);if(t.getUTCDay()!==0)list.push({t,k})}
  dg.innerHTML=list.map(({t,k})=>{const lbl=`${W[t.getUTCDay()]}, ${t.getUTCDate()} ${Ms[t.getUTCMonth()]}`;return `<button type="button" class="day" data-v="${lbl}" aria-pressed="false"><small>${k===0?'Today':k===1?'Tomorrow':W[t.getUTCDay()]}</small><b>${t.getUTCDate()}</b><span>${Ms[t.getUTCMonth()]}</span></button>`}).join('');
  dg.addEventListener('click',ev=>{const d=ev.target.closest('.day');if(!d)return;pick(d,dg);st.day=d.dataset.v});
  /* summary */
  const sum=$('.sum',bk);
  const drawSum=()=>{sum.innerHTML=`<dt>Service</dt><dd>${esc(st.service)}</dd><dt>Meeting</dt><dd>${esc(st.mode)}</dd><dt>When</dt><dd>${esc(st.day)}${st.slot?', '+esc(st.slot):''}</dd><button type="button">Change</button>`;$('button',sum).onclick=()=>go(1)};
  const go=n=>{
    if(n>step){
      if(step===1&&!st.service){err.textContent='Please choose a service.';return}
      if(step===2&&!st.day){err.textContent='Please pick a day.';return}
      if(step===2&&!st.slot){err.textContent='Please pick a preferred time.';return}
    }
    err.textContent='';step=n;
    steps.forEach(s=>s.classList.toggle('on',+s.dataset.s===n));
    prog.forEach((p,k)=>{p.classList.toggle('on',k===n-1);p.classList.toggle('done',k<n-1)});
    back.hidden=n===1;next.hidden=n===3;send.hidden=n!==3;
    if(n===3){drawSum();setTimeout(()=>$('#bk-n').focus({preventScroll:true}),50)}
    const top=bk.getBoundingClientRect().top;if(top<70)scrollBy({top:top-110,behavior:reduce?'auto':'smooth'});
  };
  next.addEventListener('click',()=>go(step+1));back.addEventListener('click',()=>go(step-1));
  $('#bk-p').addEventListener('input',e=>{let v=e.target.value.replace(/\D/g,'');if(v.length>10&&/^(91|0)/.test(v))v=v.replace(/^(91|0)/,'');e.target.value=v.slice(0,10)});
  bk.addEventListener('submit',ev=>{ev.preventDefault();
    if(step<3){go(step+1);return}
    const nm=$('#bk-n').value.trim(),ph=$('#bk-p').value.replace(/\D/g,''),msg=$('#bk-m').value.trim();
    if(nm.length<2){err.textContent='Please enter your name.';$('#bk-n').focus();return}
    if(!/^[6-9]\d{9}$/.test(ph)){err.textContent='Please enter a valid 10-digit mobile number.';$('#bk-p').focus();return}
    err.textContent='';
    const L=['Hello SS Jena & Co., I would like to book an appointment.','','*Service:* '+st.service,'*Meeting:* '+st.mode,'*Day:* '+st.day,'*Time:* '+st.slot,'*Name:* '+nm,'*Mobile:* +91 '+ph];
    if(msg)L.push('*Note:* '+msg);
    const url='https://wa.me/919087555447?text='+encodeURIComponent(L.join('\n'));
    const w=window.open(url,'_blank','noopener');if(!w)location.href=url});
  if(pre&&st.service&&location.hash==='#book')go(2);
  if('IntersectionObserver' in window&&matchMedia('(max-width:900px)').matches){new IntersectionObserver(es=>document.body.classList.toggle('form-in',es[0].isIntersecting),{threshold:.15}).observe(bk)}
}

/* live Google map on the real site */
const mp=$('.map[data-q]');
if(mp&&live){const fr=document.createElement('iframe');fr.title='Map showing SS Jena & Co.';fr.loading='lazy';fr.referrerPolicy='no-referrer-when-downgrade';fr.src='https://www.google.com/maps?q='+encodeURIComponent(mp.dataset.q)+'&output=embed';mp.appendChild(fr)}
})();
