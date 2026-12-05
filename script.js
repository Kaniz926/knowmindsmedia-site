// Lead guard: filters bot / junk enquiries before they reach the inbox,
// and tags each real enquiry with where the visitor came from (e.g. Google Ads).
window.kmLeadGuard = (function () {
  var loadedAt = Date.now();
  var MIN_SECONDS = 4; // real people take longer than this to fill a form
  var DISPOSABLE = ['mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'sharklasers.com', '10minutemail.com',
    'tempmail.com', 'temp-mail.org', 'tempmail.net', 'yopmail.com', 'trashmail.com', 'getnada.com', 'dispostable.com',
    'fakeinbox.com', 'throwawaymail.com', 'maildrop.cc', 'mintemail.com', 'emailondeck.com', 'mohmal.com', 'tempail.com',
    'mailnesia.com', 'spamgourmet.com', 'moakt.com', 'burnermail.io'];

  // Remember how the visitor first arrived (survives moving between pages).
  try {
    var q = new URLSearchParams(location.search);
    if (!sessionStorage.getItem('km_source')) {
      var src = q.get('gclid') || q.get('gbraid') || q.get('wbraid') ? 'Google Ads'
        : q.get('utm_source') ? (q.get('utm_source') + (q.get('utm_medium') ? ' / ' + q.get('utm_medium') : ''))
        : document.referrer && document.referrer.indexOf(location.host) === -1 ? document.referrer.split('/')[2]
        : 'Direct';
      sessionStorage.setItem('km_source', src);
      if (q.get('utm_term')) sessionStorage.setItem('km_term', q.get('utm_term'));
    }
  } catch (e) {}

  function visibleText(form) {
    var out = [];
    form.querySelectorAll('input:not([type=hidden]):not(.hp), textarea').forEach(function (el) { out.push(el.value || ''); });
    return out.join(' ');
  }

  // Returns {spam:true} (drop silently), {error:'msg', field:el} (show to visitor) or {ok:true}.
  function check(form) {
    var hp = form.querySelector('.hp');
    if (hp && hp.value) return { spam: true };
    if ((Date.now() - loadedAt) / 1000 < MIN_SECONDS) return { spam: true };

    var text = visibleText(form);
    if ((text.match(/https?:\/\/|www\./gi) || []).length > 1) return { spam: true };
    if (/[Ѐ-ӿ]/.test(text)) return { spam: true };
    if (/\b(viagra|casino|crypto ?invest|bitcoin|seo backlinks?|guest post|loan offer|forex)\b/i.test(text)) return { spam: true };

    var name = form.querySelector('[name=Name]');
    if (name && /https?:|www\.|\d{3,}/i.test(name.value)) return { spam: true };

    var em = form.querySelector('input[type=email]');
    if (em && em.value) {
      var domain = (em.value.split('@')[1] || '').toLowerCase().trim();
      if (DISPOSABLE.indexOf(domain) > -1) {
        return { error: 'Please use your real email address. Temporary email addresses are not accepted.', field: em };
      }
    }

    var minEls = form.querySelectorAll('[data-minlen]');
    for (var i = 0; i < minEls.length; i++) {
      var need = parseInt(minEls[i].getAttribute('data-minlen'), 10);
      if (minEls[i].value.trim().length < need) {
        return { error: 'Please describe your project in a little more detail (at least ' + need + ' characters).', field: minEls[i] };
      }
    }
    return { ok: true };
  }

  function tag(data) {
    try {
      data.append('Came from', sessionStorage.getItem('km_source') || 'Direct');
      var term = sessionStorage.getItem('km_term');
      if (term) data.append('Search term', term);
    } catch (e) { data.append('Came from', 'Unknown'); }
    data.append('Page', location.pathname);
    return data;
  }

  return { check: check, tag: tag };
})();

(function () {
  var root = document.documentElement;
  var tbtn = document.querySelector('.theme-btn');
  if (tbtn) {
    tbtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }
  var header = document.querySelector('header');
  var btn = document.querySelector('.menu-btn');
  var menu = document.querySelector('nav ul');

  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        menu.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var form = document.getElementById('demo-form');
  if (form) {
    var msg = form.querySelector('.form-msg');
    var btn = form.querySelector('button[type=submit]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (el) {
        var bad = !el.value.trim() || (el.pattern && !new RegExp('^' + el.pattern + '$').test(el.value.trim()));
        el.classList.toggle('invalid', bad);
        if (bad) ok = false;
      });
      var em = form.querySelector('input[type=email]');
      if (em && em.value && !/^\S+@\S+\.\S+$/.test(em.value)) { em.classList.add('invalid'); ok = false; }
      if (!ok) { msg.className = 'form-msg err'; msg.textContent = 'Please fill in the highlighted fields.'; return; }
      var data = new FormData(form);
      var picks = data.getAll('Interested in');
      if (!picks.length) {
        var pills = form.querySelector('.pills');
        if (pills) pills.classList.add('invalid');
        msg.className = 'form-msg err'; msg.textContent = 'Please choose at least one service you are interested in.';
        return;
      }
      var guard = window.kmLeadGuard ? window.kmLeadGuard.check(form) : { ok: true };
      if (guard.error) {
        if (guard.field) guard.field.classList.add('invalid');
        msg.className = 'form-msg err'; msg.textContent = guard.error;
        return;
      }
      if (guard.spam) { // pretend success so bots don't retry; nothing is sent
        form.reset(); setTimeout(function () { form.querySelectorAll('.invalid').forEach(function (x) { x.classList.remove('invalid'); }); }, 0);
        msg.className = 'form-msg ok';
        msg.textContent = 'Thank you! We\'ve got your request and will contact you within one business day.';
        btn.disabled = true; btn.textContent = 'Request sent';
        return;
      }
      data.delete('Interested in');
      data.append('Interested in', picks.join(', '));
      if (window.kmLeadGuard) window.kmLeadGuard.tag(data);
      btn.dataset.label = btn.dataset.label || btn.textContent; btn.disabled = true; btn.textContent = 'Sending…';
      msg.className = 'form-msg'; msg.textContent = '';
      fetch('https://formsubmit.co/ajax/hello@knowmindsmedia.com', { method: 'POST', headers: { 'Accept': 'application/json' }, body: data })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok || String(d.success) !== 'true') throw new Error(d.message || 'failed'); }); })
        .then(function () {
          form.reset(); setTimeout(function () { form.querySelectorAll('.invalid').forEach(function (x) { x.classList.remove('invalid'); }); }, 0);
          msg.className = 'form-msg ok';
          msg.textContent = 'Thank you! We\'ve got your request and will contact you within one business day.';
          btn.textContent = 'Request sent';
        })
        .catch(function () {
          btn.disabled = false; btn.textContent = btn.dataset.label || 'Request my free demo';
          msg.className = 'form-msg err';
          msg.innerHTML = 'Sorry, that didn\'t go through. Please email us at <a href="mailto:hello@knowmindsmedia.com">hello@knowmindsmedia.com</a>.';
        });
    });
    form.addEventListener('input', function (e) { e.target.classList.remove('invalid'); });
    form.addEventListener('change', function (e) {
      e.target.classList.remove('invalid');
      var pills = form.querySelector('.pills');
      if (pills && e.target.name === 'Interested in') pills.classList.remove('invalid');
    });
  }


  // Live n8n-style workflow preview (sample data)
  var live = document.getElementById('live-wf');
  if (live) {
    var I = {
      phone:'<svg viewBox="0 0 24 24" fill="none" stroke="#ff6d5a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
      wa:'<svg viewBox="0 0 24 24" fill="none" stroke="#25d366" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.7-5.2A8.5 8.5 0 1 1 21 12Z"/></svg>',
      ai:'<svg viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 7V3M9 13h.01M15 13h.01M9 16h6"/></svg>',
      sheet:'<svg viewBox="0 0 24 24" fill="none" stroke="#34a853" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/></svg>',
      bell:'<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
      form:'<svg viewBox="0 0 24 24" fill="none" stroke="#ff6d5a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
      wait:'<svg viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
      check:'<svg viewBox="0 0 24 24" fill="none" stroke="#ff6d5a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
      ifn:'<svg viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9a9 9 0 0 1-9 9"/></svg>',
      star:'<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>'
    };
    var WF = [
      [ {i:'form',t:'Form submitted',s:'Website webhook',trig:1,log:'New enquiry: “Need a clinic website”'},
        {i:'bell',t:'Alert owner',s:'WhatsApp',log:'Owner alerted with lead details'},
        {i:'wa',t:'Thank customer',s:'WhatsApp',log:'Thank-you message sent to customer'},
        {i:'wait',t:'Wait 2 days',s:'Wait node',log:'Waiting 2 days… (sped up for preview)'},
        {i:'ifn',t:'Replied?',s:'IF node',log:'No reply yet → send follow-up'},
        {i:'wa',t:'Follow-up',s:'WhatsApp',log:'Follow-up sent'} ],
      [ {i:'form',t:'New booking',s:'Form / Google Calendar',trig:1,log:'Booking: Sat 11:00 AM, “Consultation”'},
        {i:'wa',t:'Confirm',s:'WhatsApp',log:'Confirmation sent to customer'},
        {i:'wait',t:'Wait',s:'Until 24h before',log:'Waiting until 24h before… (sped up for preview)'},
        {i:'wa',t:'Reminder',s:'WhatsApp',log:'Reminder sent with reschedule link'},
        {i:'sheet',t:'Update sheet',s:'Google Sheets',log:'Booking status: reminded'} ],
      [ {i:'check',t:'Visit complete',s:'Booking updated',trig:1,log:'Appointment marked complete'},
        {i:'wait',t:'Wait 3 hours',s:'Wait node',log:'Waiting 3 hours… (sped up for preview)'},
        {i:'wa',t:'Ask feedback',s:'WhatsApp',log:'“How was your visit today?” sent'},
        {i:'ifn',t:'Happy?',s:'IF node',log:'Customer replied “Very good 😊” → positive'},
        {i:'star',t:'Review link',s:'Google review',log:'Google review link sent'} ]
    ];
    var nodesEl = live.querySelector('.nodes'), logEl = live.querySelector('.log-list'), footEl = live.querySelector('.log-foot');
    var tabs = live.querySelectorAll('.live-tabs button');
    var cur = 0, timer = null, runId = 0, visible = false;
    function now(){ var d=new Date(); return d.toTimeString().slice(0,8); }
    function render(k){
      var h='';
      WF[k].forEach(function(n,idx){
        if(idx) h+='<div class="edge"><i></i></div>';
        h+='<div class="node-w"><div class="nd'+(n.trig?' trigger':'')+'">'+I[n.i]+'<span class="st"></span></div><div><b>'+n.t+'</b><small>'+n.s+'</small></div></div>';
      });
      nodesEl.innerHTML=h; logEl.innerHTML=''; footEl.textContent='';
    }
    function run(k){
      var my=++runId; render(k);
      var nds=nodesEl.querySelectorAll('.nd'), eds=nodesEl.querySelectorAll('.edge'), step=0, t0=Date.now();
      function next(){
        if(my!==runId) return;
        if(step>=nds.length){
          footEl.textContent='✓ Execution succeeded in '+((Date.now()-t0)/1000).toFixed(1)+'s';
          timer=setTimeout(function(){ if(my===runId){ cur=(cur+1)%WF.length; select(cur); } },3800);
          return;
        }
        var nd=nds[step]; nd.classList.add('run');
        timer=setTimeout(function(){
          if(my!==runId) return;
          nd.classList.remove('run'); nd.classList.add('ok');
          var li=document.createElement('li'); li.className='ok';
          li.innerHTML='<time>'+now()+'</time><span>'+WF[k][step].log+'</span>'; logEl.appendChild(li);
          if(eds[step]){ eds[step].classList.add('flow');
            timer=setTimeout(function(){ if(my!==runId) return; eds[step].classList.add('done'); step++; next(); },550);
          } else { step++; next(); }
        },650+Math.random()*350);
      }
      next();
    }
    function select(k){
      cur=k; clearTimeout(timer);
      tabs.forEach(function(b,i){ b.setAttribute('aria-selected', i===k?'true':'false'); });
      if(visible) run(k); else render(k);
    }
    tabs.forEach(function(b,i){ b.addEventListener('click', function(){ select(i); }); });
    render(0);
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ es.forEach(function(e){
        if(e.isIntersecting && !visible){ visible=true; run(cur); }
        else if(!e.isIntersecting && visible){ visible=false; runId++; clearTimeout(timer); }
      }); },{threshold:.25}).observe(live);
    } else { visible=true; run(0); }
  }


  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // scroll progress bar
  var bar = document.querySelector('.progress');
  if (bar) {
    var upd = function(){ var h=document.documentElement; var p=h.scrollTop/((h.scrollHeight-h.clientHeight)||1); bar.style.transform='scaleX('+Math.min(1,Math.max(0,p))+')'; };
    window.addEventListener('scroll', upd, {passive:true}); upd();
  }

  // rotating word in hero tag
  var rw = document.querySelector('.rot-word');
  if (rw && !reduce) {
    var words=['websites','mobile apps','AI agents','n8n automations','WhatsApp bots','Google listings'], wi=0;
    setInterval(function(){
      rw.classList.add('out');
      setTimeout(function(){ wi=(wi+1)%words.length; rw.textContent=words[wi]; rw.classList.remove('out'); rw.classList.add('in'); void rw.offsetWidth; rw.classList.remove('in'); },450);
    },2200);
  }

  // hero toast messages
  var tt = document.querySelector('.toast-txt');
  if (tt && !reduce) {
    var msgs=['New booking confirmed','Lead saved to Google Sheet','Reminder sent on WhatsApp','Review request sent','New enquiry answered'], ti=0;
    setInterval(function(){ tt.classList.add('swap'); setTimeout(function(){ ti=(ti+1)%msgs.length; tt.textContent=msgs[ti]; tt.classList.remove('swap'); },300); },2600);
  }

  // mouse parallax on hero collage
  var col = document.getElementById('collage');
  if (col && !reduce && window.matchMedia('(pointer:fine)').matches) {
    var hero = document.querySelector('.hero');
    hero.addEventListener('mousemove', function(e){
      var r=hero.getBoundingClientRect(); var x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      col.style.setProperty('--px',(x*14).toFixed(1)+'px'); col.style.setProperty('--py',(y*14).toFixed(1)+'px');
    });
    hero.addEventListener('mouseleave', function(){ col.style.setProperty('--px','0px'); col.style.setProperty('--py','0px'); });
  }

  // spotlight on cards
  document.querySelectorAll('.card,.wf').forEach(function(el){
    el.addEventListener('mousemove', function(e){ var r=el.getBoundingClientRect(); el.style.setProperty('--mx',(e.clientX-r.left)+'px'); el.style.setProperty('--my',(e.clientY-r.top)+'px'); });
  });

  // stagger reveal delays inside grids
  document.querySelectorAll('.grid,.steps,.wf-grid').forEach(function(g){
    Array.prototype.forEach.call(g.querySelectorAll(':scope > .reveal'), function(el,i){ el.style.setProperty('--i', i%3); });
  });

  // count-up numbers
  var counts = document.querySelectorAll('.count');
  if (counts.length && 'IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function(es){ es.forEach(function(en){
      if(!en.isIntersecting) return; cio.unobserve(en.target);
      var el=en.target, to=+el.dataset.to, t0=null;
      function step(ts){ if(!t0) t0=ts; var p=Math.min(1,(ts-t0)/1200); el.textContent=Math.round(to*(1-Math.pow(1-p,3))); if(p<1) requestAnimationFrame(step); }
      el.textContent='0'; requestAnimationFrame(step);
    }); },{threshold:.6});
    counts.forEach(function(c){ cio.observe(c); });
  }


  // ===== Animated network background (all pages) =====
  (function(){
    if (reduce) return;
    var cv=document.createElement('canvas'); cv.id='bg-fx'; cv.setAttribute('aria-hidden','true');
    document.body.prepend(cv);
    var ctx=cv.getContext('2d'), W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2), pts=[], pulses=[], mouse={x:-9999,y:-9999}, raf=null, running=true;
    function colors(){ var dark=document.documentElement.getAttribute('data-theme')==='dark';
      return dark?{dot:'0,200,255',line:'0,200,255',la:.3,da:.7,pulse:'165,240,255'}:{dot:'11,77,255',line:'11,77,255',la:.24,da:.55,pulse:'0,144,255'}; }
    function size(){
      W=window.innerWidth; H=window.innerHeight; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.round(Math.min(90,Math.max(28,W*H/19000)));
      pts=[]; for(var i=0;i<n;i++) pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,r:Math.random()*1.6+.8,ph:Math.random()*6.28});
      pulses=[];
    }
    var LINK=165;
    function frame(t){
      if(!running) return;
      var C=colors(); ctx.clearRect(0,0,W,H);
      for(var i=0;i<pts.length;i++){ var p=pts[i]; p.x+=p.vx; p.y+=p.vy;
        if(p.x<-20)p.x=W+20; if(p.x>W+20)p.x=-20; if(p.y<-20)p.y=H+20; if(p.y>H+20)p.y=-20;
        var dx=p.x-mouse.x, dy=p.y-mouse.y, md=dx*dx+dy*dy; if(md<14400){ var f=(14400-md)/14400*.6; p.x+=dx/Math.sqrt(md+1)*f; p.y+=dy/Math.sqrt(md+1)*f; } }
      for(i=0;i<pts.length;i++){ for(var k=i+1;k<pts.length;k++){
        var a=pts[i], b=pts[k], x=a.x-b.x, y=a.y-b.y, d=x*x+y*y;
        if(d<LINK*LINK){ var al=(1-Math.sqrt(d)/LINK)*C.la; ctx.strokeStyle='rgba('+C.line+','+al.toFixed(3)+')'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
          if(pulses.length<14 && Math.random()<.0009) pulses.push({a:a,b:b,t:0}); } } }
      for(i=0;i<pts.length;i++){ var q=pts[i], tw=.6+.4*Math.sin(t/900+q.ph); ctx.fillStyle='rgba('+C.dot+','+(C.da*tw).toFixed(3)+')'; ctx.beginPath(); ctx.arc(q.x,q.y,q.r,0,6.283); ctx.fill(); }
      for(i=pulses.length-1;i>=0;i--){ var u=pulses[i]; u.t+=.018; if(u.t>=1){pulses.splice(i,1);continue;}
        var px=u.a.x+(u.b.x-u.a.x)*u.t, py=u.a.y+(u.b.y-u.a.y)*u.t, g=ctx.createRadialGradient(px,py,0,px,py,9);
        g.addColorStop(0,'rgba('+C.pulse+',.9)'); g.addColorStop(1,'rgba('+C.pulse+',0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,9,0,6.283); ctx.fill(); }
      raf=requestAnimationFrame(frame);
    }
    size(); raf=requestAnimationFrame(frame);
    var rt; window.addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(size,200); });
    window.addEventListener('mousemove',function(e){ mouse.x=e.clientX; mouse.y=e.clientY; },{passive:true});
    document.addEventListener('mouseleave',function(){ mouse.x=mouse.y=-9999; });
    document.addEventListener('visibilitychange',function(){ running=!document.hidden; if(running){ cancelAnimationFrame(raf); raf=requestAnimationFrame(frame);} });
  })();

  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();
