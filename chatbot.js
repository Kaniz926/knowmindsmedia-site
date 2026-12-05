/* KnowMinds Media website assistant.
   Answers common questions with fixed replies and collects project enquiries.
   Leads go to hello@knowmindsmedia.com through FormSubmit, after the same
   spam checks as the site forms (window.kmLeadGuard in /script.js). */
(function () {
  if (window.__kmChat) return; window.__kmChat = true;

  var ENDPOINT = 'https://formsubmit.co/ajax/hello@knowmindsmedia.com';
  var EMAIL = 'hello@knowmindsmedia.com';

  // ---------- styles ----------
  var css = '\
.kmc-launch{position:fixed;right:22px;bottom:22px;z-index:900;display:flex;align-items:center;gap:10px;background:#1a5fd0;color:#fff;border:0;border-radius:28px;padding:14px 20px 14px 16px;font:600 15.5px "IBM Plex Sans",system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 28px -8px rgba(13,40,71,.45)}\
.kmc-launch:hover{background:#144ca8}\
.kmc-launch svg{width:22px;height:22px}\
.kmc-launch[hidden]{display:none}\
.kmc{position:fixed;right:22px;bottom:22px;z-index:901;width:380px;max-width:calc(100vw - 24px);height:600px;max-height:calc(100vh - 44px);background:#fff;border:1px solid #d8dfe8;border-radius:12px;box-shadow:0 30px 70px -20px rgba(13,40,71,.45);display:flex;flex-direction:column;overflow:hidden;font:400 15px/1.5 "IBM Plex Sans",system-ui,sans-serif;color:#16202c}\
.kmc[hidden]{display:none}\
.kmc-h{background:#0d2847;color:#fff;padding:14px 14px 14px 18px;display:flex;align-items:center;gap:12px}\
.kmc-h .av{width:38px;height:38px;border-radius:50%;background:#fff;display:grid;place-items:center;flex:0 0 38px}\
.kmc-h .av img{width:28px}\
.kmc-h b{display:block;font-size:15.5px;font-weight:600}\
.kmc-h span{font-size:12.5px;color:#a9bbd3}\
.kmc-h button{margin-left:auto;background:none;border:0;color:#fff;width:34px;height:34px;border-radius:6px;cursor:pointer;font-size:22px;line-height:1}\
.kmc-h button:hover{background:#1c3d66}\
.kmc-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#f2f5f9}\
.kmc-m{max-width:86%;padding:10px 13px;border-radius:10px;white-space:pre-line;word-wrap:break-word}\
.kmc-m.bot{background:#fff;border:1px solid #d8dfe8;align-self:flex-start;border-bottom-left-radius:3px}\
.kmc-m.me{background:#1a5fd0;color:#fff;align-self:flex-end;border-bottom-right-radius:3px}\
.kmc-m a{color:#1a5fd0;font-weight:600}\
.kmc-m.sum{background:#fff;border:1px solid #9db5d9;white-space:normal}\
.kmc-m.sum dl{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;margin:6px 0 0;font-size:14px}\
.kmc-m.sum dt{color:#556274}.kmc-m.sum dd{margin:0;font-weight:500}\
.kmc-typing{align-self:flex-start;background:#fff;border:1px solid #d8dfe8;border-radius:10px;padding:12px 14px;display:flex;gap:4px}\
.kmc-typing i{width:6px;height:6px;border-radius:50%;background:#8a97a8;animation:kmcb 1s infinite}\
.kmc-typing i:nth-child(2){animation-delay:.15s}.kmc-typing i:nth-child(3){animation-delay:.3s}\
@keyframes kmcb{0%,60%,100%{opacity:.3}30%{opacity:1}}\
.kmc-q{display:flex;flex-wrap:wrap;gap:7px;padding:10px 14px 4px;background:#f2f5f9}\
.kmc-q:empty{display:none}\
.kmc-q button{font:500 14px "IBM Plex Sans",system-ui,sans-serif;background:#fff;color:#144ca8;border:1px solid #9db5d9;border-radius:16px;padding:6px 12px;cursor:pointer}\
.kmc-q button:hover{background:#e7effc}\
.kmc-f{display:flex;gap:8px;padding:12px;border-top:1px solid #d8dfe8;background:#fff}\
.kmc-f input[type=text]{flex:1;font:400 15px "IBM Plex Sans",system-ui,sans-serif;border:1px solid #c3cddb;border-radius:6px;padding:10px 12px;min-width:0}\
.kmc-f input[type=text]:focus{outline:none;border-color:#1a5fd0;box-shadow:0 0 0 3px rgba(26,95,208,.18)}\
.kmc-f button{background:#1a5fd0;color:#fff;border:0;border-radius:6px;padding:0 16px;font:600 14.5px "IBM Plex Sans",system-ui,sans-serif;cursor:pointer}\
.kmc-f button:disabled{opacity:.5;cursor:default}\
.kmc-hp{position:absolute;left:-9999px;width:1px;height:1px}\
.kmc-foot{font-size:11.5px;color:#556274;text-align:center;padding:0 12px 10px;background:#fff}\
@media (max-width:520px){.kmc{right:0;bottom:0;width:100vw;max-width:100vw;height:100%;max-height:100%;border-radius:0}.kmc-launch{right:14px;bottom:14px;padding:13px}.kmc-launch span{display:none}}\
html[data-theme=dark] .kmc{background:#101c2d;border-color:#22344b;color:#dbe4ef}\
html[data-theme=dark] .kmc-h{background:#06101c;border-bottom:1px solid #22344b}\
html[data-theme=dark] .kmc-log,html[data-theme=dark] .kmc-q{background:#0a1320}\
html[data-theme=dark] .kmc-m.bot,html[data-theme=dark] .kmc-typing,html[data-theme=dark] .kmc-m.sum{background:#101c2d;border-color:#2b3f58}\
html[data-theme=dark] .kmc-m.me{background:#3b7bf0}\
html[data-theme=dark] .kmc-m a,html[data-theme=dark] .kmc-foot a{color:#7eaaff}\
html[data-theme=dark] .kmc-m.sum dt,html[data-theme=dark] .kmc-foot{color:#97a7bb}\
html[data-theme=dark] .kmc-q button{background:#101c2d;color:#9fc0ff;border-color:#33507a}\
html[data-theme=dark] .kmc-q button:hover{background:#14294a}\
html[data-theme=dark] .kmc-f,html[data-theme=dark] .kmc-foot{background:#101c2d;border-color:#22344b}\
html[data-theme=dark] .kmc-f input[type=text]{background:#0a1320;color:#dbe4ef;border-color:#33475f}\
html[data-theme=dark] .kmc-launch{background:#3b7bf0}\
@media (prefers-reduced-motion:reduce){.kmc-typing i{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- markup ----------
  var launch = document.createElement('button');
  launch.type = 'button'; launch.className = 'kmc-launch'; launch.setAttribute('aria-label', 'Chat with us');
  launch.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.7-5.2A8.5 8.5 0 1 1 21 12Z"/></svg><span>Chat with us</span>';
  var box = document.createElement('section');
  box.className = 'kmc'; box.hidden = true; box.setAttribute('aria-label', 'KnowMinds Media chat');
  box.innerHTML = '<div class="kmc-h"><div class="av"><img src="/img/logo.webp" alt=""></div><div><b>KnowMinds Media</b><span>Automated assistant. Our team replies within 1 business day.</span></div><button type="button" class="kmc-x" aria-label="Close chat">×</button></div>' +
    '<div class="kmc-log" role="log" aria-live="polite"></div><div class="kmc-q"></div>' +
    '<form class="kmc-f" autocomplete="on"><input type="text" class="kmc-hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true"><input type="text" class="kmc-in" aria-label="Type your message" placeholder="Type your message" maxlength="400"><button type="submit">Send</button></form>' +
    '<div class="kmc-foot">By sharing your details you agree to our <a href="/privacy-policy.html">privacy policy</a>.</div>';
  document.body.appendChild(launch); document.body.appendChild(box);

  var log = box.querySelector('.kmc-log'), quick = box.querySelector('.kmc-q'), form = box.querySelector('.kmc-f'),
      input = box.querySelector('.kmc-in'), hp = box.querySelector('.kmc-hp'), sendBtn = form.querySelector('button');

  // ---------- helpers ----------
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function scroll() { log.scrollTop = log.scrollHeight; }
  function add(who, html) { var d = document.createElement('div'); d.className = 'kmc-m ' + who; d.innerHTML = html; log.appendChild(d); scroll(); return d; }
  function me(text) { add('me', esc(text)); }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var queue = Promise.resolve();
  function bot(html, chips) {
    queue = queue.then(function () {
      setChips([]);
      var t = document.createElement('div'); t.className = 'kmc-typing'; t.innerHTML = '<i></i><i></i><i></i>';
      log.appendChild(t); scroll();
      return new Promise(function (res) {
        setTimeout(function () { t.remove(); add('bot', html); if (chips) setChips(chips); res(); }, reduce ? 0 : Math.min(900, 350 + html.length * 4));
      });
    });
    return queue;
  }
  function setChips(list) {
    quick.innerHTML = '';
    list.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = c;
      b.addEventListener('click', function () { handle(c); });
      quick.appendChild(b);
    });
  }

  var MENU = ['Get a free quote', 'Services', 'Prices', 'See your work', 'How long does it take?', 'Talk to a person'];

  // ---------- knowledge ----------
  var KB = [
    { k: /\b(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i, a: 'Hello! How can I help you today?' },
    { k: /\b(person|human|someone|team|contact|email|reach|talk|speak|call me|number)\b/i,
      a: 'You can email the team at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a> (Monday to Saturday, 10 AM to 7 PM IST). Or leave your details here and they will contact you within one business day.', c: ['Get a free quote', 'Services'] },
    { k: /\b(price|prices|pricing|cost|costs|charge|charges|rate|rates|budget|how much|quote|fees?)\b/i,
      a: 'Every project gets a fixed price, agreed in writing before work starts. The price depends on what you need: number of pages or screens, features such as payments or bookings, and any AI or automation.\n\nTell me about your project and the team will send you an exact quote within one business day.', c: ['Get a free quote', 'Services'] },
    { k: /\b(how long|time|timeline|days|weeks|deadline|fast|quick|urgent|deliver)\b/i,
      a: 'Most business websites and WhatsApp setups go live within a few days of receiving your content and photos. Online stores, custom software and apps take longer, and you get a timeline with your quote.', c: ['Get a free quote', 'Prices'] },
    { k: /\b(app|apps|android|ios|iphone|flutter|play store|mobile)\b/i,
      a: 'Yes, we build Android, iOS and cross-platform Flutter apps, along with the admin panel and backend behind them. We also handle publishing to the Play Store and App Store.', c: ['Get a free quote', 'See your work'] },
    { k: /\b(voice|call|calls|calling|receptionist|phone agent)\b/i,
      a: 'We build AI voice agents that answer or make phone calls: receptionists that book appointments, and hiring agents that call job applicants for a first screening, like our TalentLens Voice concept.', c: ['Get a free quote', 'See your work'] },
    { k: /\b(ai|agent|agents|chatbot|chat bot|bot|gpt|chatgpt|openai|automation|automate|n8n|workflow)\b/i,
      a: 'We build AI agents and automation that save your team time:\n• Website and WhatsApp chatbots\n• AI voice receptionists\n• AI hiring agents (try our <a href="/talentlens/" target="_blank" rel="noopener">TalentLens demo</a>)\n• Lead follow-up and n8n workflows\n\nFor example, we built an AI front desk for Bright Smart Clinic, a dental practice in the USA.', c: ['Get a free quote', 'Prices'] },
    { k: /\b(whatsapp)\b/i,
      a: 'We set up WhatsApp Business automation: instant replies, booking confirmations, reminders and lead follow-up, connected to your website or CRM.', c: ['Get a free quote', 'Services'] },
    { k: /\b(crm|admin|dashboard|software|erp|inventory|billing)\b/i,
      a: 'We build custom CRMs and admin panels for leads, orders, stock, staff and reports. You can try our <a href="/crm/" target="_blank" rel="noopener">LeadLoop CRM</a> and <a href="/admin-panel/" target="_blank" rel="noopener">Witar Admin</a> demos.', c: ['Get a free quote', 'See your work'] },
    { k: /\b(e-?commerce|online store|shop|shopify|sell online|cart|payment gateway|razorpay|stripe)\b/i,
      a: 'We build online stores with cart, coupons, online payments and an order dashboard. Try our <a href="/shop/" target="_blank" rel="noopener">Kalinga Bazaar store demo</a>.', c: ['Get a free quote', 'Prices'] },
    { k: /\b(website|site|web|landing page|redesign|wordpress)\b/i,
      a: 'We build fast, mobile-friendly business websites that rank on Google and bring in enquiries, with booking forms, WhatsApp buttons and Google Business Profile setup.', c: ['Get a free quote', 'See your work'] },
    { k: /\b(seo|google ranking|rank|google business|marketing|ads|social media)\b/i,
      a: 'We help customers find you with SEO, Google Business Profile setup, and social media and ads setup.', c: ['Get a free quote', 'Services'] },
    { k: /\b(services?|what do you do|offer|build)\b/i,
      a: 'We offer:\n• Website development\n• Mobile app development\n• AI agents and chatbots\n• Business automation (n8n, WhatsApp)\n• CRM and admin panels\n• Hosting, support and SEO', c: ['Get a free quote', 'Prices', 'See your work'] },
    { k: /\b(work|portfolio|projects?|examples?|demo|demos|clients?|case stud)/i,
      a: 'All of our projects are online for you to try. A few to start with:\n• <a href="/ssjena-co/" target="_blank" rel="noopener">SS Jena & Co.</a>, a client website for an accountancy firm\n• <a href="/clinic/" target="_blank" rel="noopener">Sehat Clinic</a>, doctor booking\n• <a href="/skynestrealestate/" target="_blank" rel="noopener">SkyNest Realty</a>, real estate with a 3D home\n• <a href="/talentlens/" target="_blank" rel="noopener">TalentLens AI</a>, a hiring agent\n\nThe full list is in the <a href="#work">Our work</a> section.', c: ['Get a free quote', 'Services'] },
    { k: /\b(where|location|located|office|address|india|odisha|usa|us|uk|uae|dubai|abroad|international|country)\b/i,
      a: 'We are based in Jagatsinghpur, Odisha, India, and work with businesses in India, the USA, the UK and the UAE. Everything can be done online.', c: ['Get a free quote', 'Talk to a person'] },
    { k: /\b(host|hosting|domain|maintain|maintenance|support|update|updates|backup)\b/i,
      a: 'Yes, we provide hosting, backups, updates and fixes after launch, so you never have to touch code. You keep full ownership of your domain, code and content.', c: ['Get a free quote'] },
    { k: /\b(own|ownership|source code|code)\b/i,
      a: 'You own everything we build for you: the code, the domain and the content.', c: ['Get a free quote'] },
    { k: /\b(pay|payment terms|advance|invoice|installment|upi|bank transfer)\b/i,
      a: 'Payment terms are agreed in writing with your quote, usually split into milestones so you pay as the work is delivered.', c: ['Get a free quote'] },
    { k: /\b(thanks|thank you|thx|ok|okay|great|cool)\b/i, a: 'You\'re welcome! Anything else I can help with?', c: MENU }
  ];
  function answer(text) {
    for (var i = 0; i < KB.length; i++) if (KB[i].k.test(text)) return KB[i];
    return null;
  }

  // ---------- lead flow ----------
  var lead = null, step = -1, fixing = false;
  var BUDGETS = ['Under ₹15,000 (under $200)', '₹15,000 – ₹50,000 ($200 – $600)', '₹50,000 – ₹2 lakh ($600 – $2,500)', 'Above ₹2 lakh (above $2,500)', 'Not sure yet — I need advice'];
  var STEPS = [
    { key: 'Interested in', q: 'Great, let\'s get you a quote. What would you like to build?', chips: ['Website', 'Online store', 'Mobile app', 'AI agent or chatbot', 'Automation', 'Not sure yet'] },
    { key: 'Project', q: 'Tell me a little about the project: your business and what it should do.', ph: 'e.g. A booking website for my dental clinic', check: function (v) { return v.length >= 15 ? '' : 'Could you add a bit more detail? A sentence or two is perfect.'; } },
    { key: 'Budget', q: 'What budget do you have in mind?', chips: BUDGETS },
    { key: 'Name', q: 'Thanks! What\'s your name?', ph: 'Your full name', check: function (v) { return /^[\p{L} .'-]{2,60}$/u.test(v) ? '' : 'Please enter your name using letters only.'; } },
    { key: 'Email', q: 'And your email address?', ph: 'you@business.com', check: function (v) { if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) return 'That doesn\'t look like a valid email address. Please check it.'; var t = document.createElement('form'); t.innerHTML = '<input type="email">'; t.firstChild.value = v; var g = window.kmLeadGuard ? window.kmLeadGuard.check(t) : {}; return g.error || ''; } },
    { key: 'Phone', q: 'What\'s your WhatsApp or phone number, with country code?', ph: 'e.g. +1 555 123 4567', check: function (v) { return /^[0-9+() \-]{7,20}$/.test(v) && v.replace(/\D/g, '').length >= 7 ? '' : 'Please enter a phone number with country code, for example +91 98765 43210.'; } },
    { key: 'City', q: 'Which city and country are you in?', ph: 'e.g. Dubai, UAE', check: function (v) { return v.length >= 2 ? '' : 'Please enter your city and country.'; } }
  ];

  function startLead() { lead = {}; step = 0; fixing = false; ask(); }
  function ask() {
    var s = STEPS[step];
    input.placeholder = s.ph || 'Type your message';
    bot(esc(s.q), s.chips || ['Cancel']);
    if (!s.chips) setTimeout(function () { input.focus(); }, 50);
  }
  function leadInput(v) {
    if (/^cancel$/i.test(v)) { lead = null; step = -1; input.placeholder = 'Type your message'; bot('No problem. What else would you like to know?', MENU); return; }
    var s = STEPS[step];
    var err = s.check ? s.check(v) : '';
    if (s.chips && s.key === 'Budget' && BUDGETS.indexOf(v) < 0) err = 'Please choose one of the budget options below.';
    if (err) { bot(esc(err), s.chips || ['Cancel']); return; }
    lead[s.key] = v; step++;
    if (fixing) { fixing = false; review(); } else if (step < STEPS.length) ask(); else review();
  }
  function review() {
    step = 99; input.placeholder = 'Type your message';
    var rows = STEPS.map(function (s) { return '<dt>' + esc(s.key === 'Project' ? 'About' : s.key) + '</dt><dd>' + esc(lead[s.key]) + '</dd>'; }).join('');
    queue = queue.then(function () { add('sum', 'Here\'s what I\'ll send to the team:<dl>' + rows + '</dl>'); });
    bot('Shall I send it?', ['Send my request', 'Start again', 'Cancel']);
  }
  function submit() {
    // same checks as the site forms
    var f = document.createElement('form');
    f.innerHTML = '<input class="hp"><input name="Name"><input type="email"><input name="Phone"><input name="City"><textarea></textarea>';
    f.querySelector('.hp').value = hp.value;
    f.querySelector('[name=Name]').value = lead.Name;
    f.querySelector('[type=email]').value = lead.Email;
    f.querySelector('[name=Phone]').value = lead.Phone;
    f.querySelector('[name=City]').value = lead.City;
    f.querySelector('textarea').value = lead.Project;
    var g = window.kmLeadGuard ? window.kmLeadGuard.check(f) : { ok: true };
    if (g.error) { step = 4; fixing = true; bot(esc(g.error) + '\nPlease enter another email address.', ['Cancel']); return; }
    if (g.spam) { done(); return; } // dropped silently
    var d = new FormData();
    d.append('_subject', 'New chatbot lead — knowmindsmedia.com');
    d.append('_template', 'table'); d.append('_captcha', 'false');
    d.append('Lead via', 'Website chat');
    ['Name', 'Email', 'Phone', 'City', 'Interested in', 'Budget', 'Project'].forEach(function (k) { d.append(k, lead[k]); });
    if (window.kmLeadGuard) window.kmLeadGuard.tag(d);
    sendBtn.disabled = true;
    bot('Sending…');
    fetch(ENDPOINT, { method: 'POST', headers: { 'Accept': 'application/json' }, body: d })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== 'true') throw new Error('failed'); }); })
      .then(done)
      .catch(function () {
        sendBtn.disabled = false;
        bot('Sorry, that didn\'t go through. Please email us at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>, or try again.', ['Send my request', 'Cancel']);
      });
  }
  function done() {
    sendBtn.disabled = false; lead = null; step = -1;
    bot('Thank you! Your request has been sent. Our team will contact you within one business day.', ['Services', 'See your work']);
  }

  // ---------- routing ----------
  function handle(text) {
    text = String(text).trim(); if (!text) return;
    me(text);
    if (step === 99) {
      if (/^send/i.test(text)) return submit();
      if (/^start again/i.test(text)) return startLead();
      lead = null; step = -1; return bot('No problem. What else would you like to know?', MENU);
    }
    if (step >= 0) return leadInput(text);
    if (/\b(get a (free )?quote|quote|start|hire|book|i want|i need|need a|build me)\b/i.test(text) && !/how much/i.test(text)) return startLead();
    if (/^talk to a person$/i.test(text)) { var p = answer('contact'); return bot(p.a, p.c); }
    var hit = answer(text);
    if (hit) return bot(hit.a, hit.c || MENU);
    bot('I\'m an automated assistant, so I can\'t answer that one. Leave your details and the team will reply within one business day, or email <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.', ['Get a free quote', 'Services', 'Prices']);
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; handle(v); });

  var started = false;
  function open() {
    box.hidden = false; launch.hidden = true;
    if (!started) { started = true; bot('Hi! I\'m the KnowMinds Media assistant. I can answer questions about our websites, apps and AI services, or help you get a free quote.', MENU); }
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() { box.hidden = true; launch.hidden = false; launch.focus(); }
  launch.addEventListener('click', open);
  box.querySelector('.kmc-x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  document.querySelectorAll('[data-open-chat]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); open(); }); });
  window.kmChat = { open: open };
})();
