/* ASAI Assistant — self-contained widget.
   Add <script src="assistant.js" defer></script> to any page and it injects its own
   styles, markup and logic. It also hides that page's existing WhatsApp float button,
   because it renders its own matching WhatsApp capsule in the dock. */
(function(){
  if(window.__asaiAssistant) return; window.__asaiAssistant=1;

  var LEAD_EMAIL='support.asaitech@gmail.com';
  var SHEET_URL='https://script.google.com/macros/s/AKfycbxXPmry249CUAL1AfcckIN_yh_VUmLJMrEo52d8yDAjHbLzDSbskZekaPLQxHGGZ4RZ/exec';
  var WA='919816689339';

  var CSS=`
  .asai-dock{position:fixed;right:22px;bottom:22px;z-index:400;display:flex;flex-direction:column;gap:10px;
    font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
    transition:opacity .25s cubic-bezier(.22,1,.36,1),transform .25s cubic-bezier(.22,1,.36,1)}
  .asai-dock.hide{opacity:0;pointer-events:none;transform:translateY(8px) scale(.96)}
  .asai-cap{display:flex;align-items:center;gap:10px;width:168px;height:50px;padding:0 18px;border-radius:100px;
    border:none;cursor:pointer;font-family:inherit;font-size:14.5px;font-weight:800;text-decoration:none;
    box-shadow:0 14px 34px rgba(20,18,15,.24);transition:transform .3s cubic-bezier(.22,1,.36,1),box-shadow .3s ease}
  .asai-cap:hover{transform:translateY(-3px);box-shadow:0 20px 44px rgba(20,18,15,.32)}
  .asai-cap svg{width:20px;height:20px;flex:0 0 auto}
  .asai-wa{background:#25D366;color:#fff}
  .asai-ask{background:#14120F;color:#fff}
  .asai-ask .d{width:8px;height:8px;border-radius:50%;background:#E26220;flex:0 0 auto;
    box-shadow:0 0 0 0 rgba(226,98,32,.7);animation:asaiPing 2.6s infinite}
  @keyframes asaiPing{0%{box-shadow:0 0 0 0 rgba(226,98,32,.55)}70%{box-shadow:0 0 0 11px rgba(226,98,32,0)}
    100%{box-shadow:0 0 0 0 rgba(226,98,32,0)}}

  /* Laid out at full size from the start and revealed with clip-path.
     Animating width/height re-ran layout every frame, which is what made the
     first open stutter. clip-path costs no layout at all. */
  .asai{position:fixed;right:22px;bottom:22px;z-index:401;
    width:370px;height:442px;max-width:calc(100vw - 32px);max-height:calc(100vh - 44px);
    border-radius:22px;
    background:linear-gradient(168deg,#1D1A16 0%,#14120F 55%,#100E0C 100%);
    color:#fff;overflow:hidden;opacity:0;pointer-events:none;contain:layout paint;
    font-family:'Manrope',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.5;
    filter:drop-shadow(0 18px 38px rgba(20,18,15,.34));
    clip-path:inset(calc(100% - 50px) 0 0 calc(100% - 168px) round 26px);
    transition:clip-path .42s cubic-bezier(.22,1,.36,1),opacity .16s ease;
    will-change:clip-path}
  .asai.open{opacity:1;pointer-events:auto;clip-path:inset(0 0 0 0 round 22px)}
  .asai-in{position:absolute;inset:0;display:flex;flex-direction:column;z-index:1;
    opacity:0;transition:opacity .22s ease .1s}
  .asai.open .asai-in{opacity:1}

  /* light travelling round the border, faster while thinking */
  .asai-ring{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:0;
    padding:1.8px;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);
    -webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);
    mask-composite:exclude;opacity:0;transition:opacity .35s ease .16s}
  .asai.open .asai-ring{opacity:1}
  .asai-ring:before{content:'';position:absolute;left:50%;top:50%;width:150%;aspect-ratio:1;
    transform:translate(-50%,-50%);
    background:conic-gradient(transparent 0 68%,rgba(226,98,32,.42) 80%,#FF9A5E 92%,transparent 100%);
    will-change:transform;animation:asaiSpin 6s linear infinite}
  @keyframes asaiSpin{to{transform:translate(-50%,-50%) rotate(360deg)}}
  .asai.think .asai-ring:before{animation-duration:1.1s}

  .asai-head{display:flex;align-items:center;gap:9px;padding:15px 14px 13px;flex:0 0 auto;
    border-bottom:1px solid rgba(255,255,255,.12)}
  .asai-head img{height:18px;width:auto;flex:0 0 auto}
  .asai-head .st{flex:1;min-width:0;font-size:11.5px;color:rgba(255,255,255,.5);display:flex;align-items:center;gap:5px}
  .asai-head .st i{width:6px;height:6px;border-radius:50%;background:#4ade80;flex:0 0 auto}
  .asai-x,.asai-b{background:transparent;border:none;color:rgba(255,255,255,.5);cursor:pointer;font-size:19px;
    width:28px;height:28px;border-radius:8px;line-height:1;flex:0 0 auto;transition:all .2s ease}
  .asai-b{display:none;font-size:17px}
  .asai.deep .asai-b{display:block}
  .asai-b:hover{background:rgba(255,255,255,.1);color:#fff}
  .asai-x:hover{background:rgba(255,255,255,.1);color:#fff}
  /* never let a long chip list push the input off a small screen */
  @media(max-height:700px),(max-width:480px){.asai-chips{max-height:124px;overflow-y:auto}}

  .asai-body{flex:1;overflow-y:auto;padding:15px;display:flex;flex-direction:column;gap:10px;
    scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent}
  .asai-body::-webkit-scrollbar{width:5px}
  .asai-body::-webkit-scrollbar-thumb{background:rgba(255,255,255,.2);border-radius:4px}

  .asai-msg{max-width:88%;font-size:14.5px;padding:11px 13px;border-radius:14px;
    opacity:0;transform:translateY(6px);animation:asaiRise .4s cubic-bezier(.22,1,.36,1) forwards;
    transition:opacity .5s ease,transform .5s ease}
  .asai-msg .w{display:inline-block;opacity:0;filter:blur(5px);transform:translateY(5px);
    animation:asaiWord .4s cubic-bezier(.22,1,.36,1) forwards}
  @keyframes asaiWord{to{opacity:1;filter:none;transform:none}}
  .asai-msg.past{opacity:.45;transform:scale(.985)}
  .asai-body:hover .asai-msg.past{opacity:1;transform:none}
  @keyframes asaiRise{to{opacity:1;transform:none}}
  .asai-msg.bot{background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.14);
    align-self:flex-start;border-bottom-left-radius:5px;color:#fff}
  .asai-msg.me{background:#E26220;color:#fff;align-self:flex-end;border-bottom-right-radius:5px;font-weight:600}
  .asai-msg b{color:#fff;font-weight:800}
  .asai-msg a{color:#FFB489;font-weight:700;text-decoration:underline;text-underline-offset:2px}
  .asai-msg a:hover{color:#fff}
  .asai-msg .rows{margin-top:8px;display:flex;flex-direction:column;gap:5px}
  .asai-msg .r{display:flex;justify-content:space-between;gap:12px;font-size:13.5px;
    color:rgba(255,255,255,.7);border-bottom:1px dashed rgba(255,255,255,.13);padding-bottom:5px}
  .asai-msg .r:last-child{border-bottom:none;padding-bottom:0}
  .asai-msg .r b{color:#fff;white-space:nowrap}
  .asai-msg .note{display:block;margin-top:7px;font-size:12.5px;color:rgba(255,255,255,.5)}

  .asai-typing{display:flex;gap:4px;align-self:flex-start;padding:12px 14px;background:rgba(255,255,255,.08);
    border-radius:14px;border-bottom-left-radius:5px}
  .asai-typing i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.55);animation:asaiBob 1.3s infinite}
  .asai-typing i:nth-child(2){animation-delay:.16s}.asai-typing i:nth-child(3){animation-delay:.32s}
  @keyframes asaiBob{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-4px);opacity:1}}

  .asai-chips{display:flex;flex-wrap:wrap;gap:7px;padding:0 15px 11px;flex:0 0 auto}
  .asai-chip{background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.05));
    border:1px solid rgba(255,255,255,.18);color:#fff;font-family:inherit;font-size:12.5px;font-weight:700;
    padding:9px 14px;border-radius:100px;cursor:pointer;letter-spacing:-.005em;
    box-shadow:0 1px 0 rgba(255,255,255,.06) inset;
    transition:all .2s cubic-bezier(.22,1,.36,1);opacity:0;animation:asaiRise .34s cubic-bezier(.22,1,.36,1) forwards}
  .asai-chip:hover{background:#E26220;border-color:#E26220;transform:translateY(-2px);
    box-shadow:0 6px 16px rgba(226,98,32,.35)}
  .asai-chip.go{background:linear-gradient(180deg,#E26220,#C9531A);border-color:#E26220;color:#fff}
  .asai-chip.go:hover{background:#F06E28;border-color:#F06E28}

  .asai-foot{border-top:1px solid rgba(255,255,255,.12);padding:10px 11px 12px;display:flex;gap:8px;
    align-items:center;flex:0 0 auto}
  .asai-foot input{flex:1;min-width:0;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.18);
    border-radius:100px;padding:11px 15px;color:#fff;font-family:inherit;font-size:14px;font-weight:600}
  .asai-foot input::placeholder{color:rgba(255,255,255,.42);font-weight:400}
  .asai-foot input:focus{outline:none;border-color:#E26220;box-shadow:0 0 0 3px rgba(226,98,32,.22)}
  .asai-send{width:40px;height:40px;flex:0 0 auto;border-radius:50%;background:#E26220;border:none;cursor:pointer;
    color:#fff;font-size:16px;display:flex;align-items:center;justify-content:center;transition:transform .2s ease}
  .asai-send:hover{transform:scale(1.07)}

  /* this widget supplies its own WhatsApp capsule, so hide the page's own float */
  .wa-float,a.wa{display:none!important}

  @media(max-width:480px){
    .asai{right:10px;left:10px;bottom:10px;width:auto;height:min(66vh,440px)}
    .asai-dock{right:14px;bottom:14px}
  }`;

  var WAICON='<svg viewBox="0 0 32 32" fill="currentColor"><path d="M16 3C9.4 3 4 8.4 4 15c0 2.6.8 5 2.2 7L4.5 28l6.2-1.6c1.9 1 4 1.6 5.3 1.6 6.6 0 12-5.4 12-12S22.6 3 16 3zm0 22c-1.8 0-3.6-.5-5.1-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C6.6 18.9 6 17 6 15 6 9.5 10.5 5 16 5s10 4.5 10 10-4.5 10-10 10zm5.5-7.5c-.3-.2-1.8-.9-2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.1-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3z"/></svg>';

  function mount(){
    var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);

    var dock=document.createElement('div'); dock.className='asai-dock';
    dock.innerHTML='<a class="asai-cap asai-wa" href="https://wa.me/'+WA+'" target="_blank" rel="noopener">'+WAICON+'WhatsApp</a>'+
      '<button class="asai-cap asai-ask" type="button"><span class="d"></span>Ask ASAI</button>';
    document.body.appendChild(dock);

    var panel=document.createElement('div'); panel.className='asai'; panel.setAttribute('role','dialog');
    panel.setAttribute('aria-label','ASAI Assistant');
    panel.innerHTML='<div class="asai-ring"></div><div class="asai-in">'+
      '<div class="asai-head"><button class="asai-b" type="button" aria-label="Back">←</button>'+
      '<img src="asai-logo-light.png" alt="ASAI Technology">'+
      '<div class="st"><i></i>Online</div><button class="asai-x" type="button" aria-label="Close">×</button></div>'+
      '<div class="asai-body"></div><div class="asai-chips"></div>'+
      '<div class="asai-foot"><input placeholder="Type your question…" autocomplete="off">'+
      '<button class="asai-send" type="button" aria-label="Send">↑</button></div></div>';
    document.body.appendChild(panel);

    var body=panel.querySelector('.asai-body'), chips=panel.querySelector('.asai-chips'),
        input=panel.querySelector('.asai-foot input');
    var lead={}, asked=0, step=null, transcript=[];

    function scroll(){ body.scrollTop=body.scrollHeight; }
    /* wrap each word so it can arrive on its own - tags and links survive intact */
    function words(el){
      var i=0;
      (function walk(n){
        Array.prototype.slice.call(n.childNodes).forEach(function(node){
          if(node.nodeType===3){
            if(!node.nodeValue.trim()) return;
            var frag=document.createDocumentFragment();
            node.nodeValue.split(/(\s+)/).forEach(function(p){
              if(!p.trim()){ frag.appendChild(document.createTextNode(p)); return; }
              var sp=document.createElement('span'); sp.className='w'; sp.textContent=p;
              sp.style.animationDelay=(i++*20)+'ms'; frag.appendChild(sp);
            });
            n.replaceChild(frag,node);
          } else if(node.nodeType===1 && node.tagName!=='BR'){ walk(node); }
        });
      })(el);
    }
    /* older turns step back so the newest one reads first */
    function recede(){
      var m=body.querySelectorAll('.asai-msg');
      for(var i=0;i<m.length;i++) m[i].classList.toggle('past', i < m.length-2);
    }
    function me(t){ var d=document.createElement('div'); d.className='asai-msg me'; d.textContent=t;
      body.appendChild(d); transcript.push('Them: '+t); recede(); scroll(); }
    function bot(html,cb){
      var t=document.createElement('div'); t.className='asai-typing'; t.innerHTML='<i></i><i></i><i></i>';
      body.appendChild(t); scroll(); panel.classList.add('think');
      setTimeout(function(){
        panel.classList.remove('think'); t.remove();
        var d=document.createElement('div'); d.className='asai-msg bot'; d.innerHTML=html;
        body.appendChild(d); transcript.push('ASAI: '+d.textContent);
        words(d); recede(); scroll(); if(cb)cb();
      },360);
    }
    function setChips(list){
      chips.innerHTML='';
      list.forEach(function(c,i){
        var b=document.createElement('button'); b.type='button';
        b.className='asai-chip'+(c.go?' go':''); b.textContent=c.t;
        b.style.animationDelay=(i*40)+'ms';
        b.onclick=function(){ me(c.t); go(c.k); };
        chips.appendChild(b);
      });
    }

    var HOME=[{t:'Pricing',k:'cost'},{t:'Free website review',k:'audit'},{t:'What we do',k:'build'},
              {t:'See our work',k:'work'},{t:'Delivery time',k:'time'},{t:'Talk to us',k:'human'}];
    var BACK={t:'Back',k:'home'};

    var A={
      cost:{say:'Websites, all in:<div class="rows"><div class="r"><span>2–5 pages</span><b>₹5,000–7,000</b></div><div class="r"><span>6–10 pages</span><b>₹15,000–22,000</b></div><div class="r"><span>10+ or store</span><b>₹30,000–40,000</b></div></div><span class="note">Store, payments and bookings are extra.</span>',
        chips:[{t:'Get my price',k:'calc',go:1},{t:'What affects price',k:'costwhy'},{t:'Payment',k:'pay'},BACK]},
      costwhy:{say:'Page count, features, design depth and speed. Rush adds 20%.',
        chips:[{t:'Get my price',k:'calc',go:1},{t:'Talk to us',k:'human'},BACK]},
      time:{say:'First working build in <b>24 hours</b>.<div class="rows"><div class="r"><span>2–5 pages</span><b>~3 days</b></div><div class="r"><span>6–10 pages</span><b>5–7 days</b></div><div class="r"><span>10+ pages</span><b>1–2 weeks</b></div></div>',
        chips:[{t:'Start a project',k:'lead',go:1},{t:'What you need from me',k:'need'},BACK]},
      need:{say:'What your business does, any logo or photos, and a site you like. No content yet is fine — we draft it for you.',
        chips:[{t:'Start a project',k:'lead',go:1},BACK]},
      build:{say:'<b>Websites</b> — custom-coded business sites.<br><b>Shopify stores</b> — full store, cart and checkout.<br><b>Automation</b> — removes repetitive manual work.<br><b>SEO &amp; AI search</b> — getting found on Google and in AI answers.<br><b>Software</b> — our own products, like the AI.Reply Chrome extension.',
        chips:[{t:'See our work',k:'work'},{t:'Shopify stores',k:'shopify'},{t:'Automation',k:'auto'},{t:'SEO',k:'seo'},BACK]},
      auto:{say:'Follow-ups, invoicing, moving data between apps, reminders. Most businesses get back <b>5–20 hours a month</b>.',
        chips:[{t:'What it costs me',k:'autocalc',go:1},{t:'Get a quote',k:'lead',go:1},BACK]},
      seo:{say:'Technical fixes so Google trusts the site, plus pages that answer real searches. AI search included.',
        chips:[{t:'Free website review',k:'audit',go:1},{t:'Get a quote',k:'lead',go:1},BACK]},
      work:{say:'All live — open any of them:<br><br><a href="https://labelsaniyasharma.com/" target="_blank" rel="noopener">Label Saniya Sharma</a> — fashion store<br><a href="https://bloomsheaven.com/" target="_blank" rel="noopener">Blooms Heaven</a> — flowers &amp; gifting<br><a href="https://cactinest.com/" target="_blank" rel="noopener">Cactinest</a> — plant store<br><a href="https://whiterabbitmoscow.ru/" target="_blank" rel="noopener">White Rabbit, Moscow</a> — restaurant<br><a href="https://aireply-website.pages.dev/" target="_blank" rel="noopener">AI.Reply</a> — our own product',
        chips:[{t:'Get a quote',k:'lead',go:1},{t:'Prices',k:'cost'},BACK]},
      shopify:{say:'We build Shopify stores end to end — theme and branding, products, cart, checkout and payments. You manage the shop yourself afterwards.<br><br>Live: <a href="https://labelsaniyasharma.com/" target="_blank" rel="noopener">Label Saniya Sharma</a>, <a href="https://bloomsheaven.com/" target="_blank" rel="noopener">Blooms Heaven</a>, <a href="https://cactinest.com/" target="_blank" rel="noopener">Cactinest</a>.<br><br>Usually <b>₹15,000–22,000</b> depending on catalogue size.',
        chips:[{t:'Get my price',k:'calc',go:1},{t:'Get a quote',k:'lead',go:1},BACK]},
      decide:{say:'Where are you now?',
        chips:[{t:'No website yet',k:'d1'},{t:'Site gets no enquiries',k:'d2'},{t:'Too much manual work',k:'d3'},{t:'Not sure yet',k:'human'}]},
      d1:{say:'Start small. A <b>2–5 page site at ₹5,000–7,000</b> covers most businesses, and you can add pages later without rebuilding.',
        chips:[{t:'Get my price',k:'calc',go:1},{t:'Start a project',k:'lead',go:1},BACK]},
      d2:{say:'Then something between visitor and enquiry is leaking. Our free scorecard tells you exactly what — no charge, no obligation.',
        chips:[{t:'Free website review',k:'audit',go:1},{t:'Talk to us',k:'human'},BACK]},
      d3:{say:'Then automation matters more than a redesign. The calculator shows what those jobs cost you a year.',
        chips:[{t:'Show me',k:'autocalc',go:1},{t:'Get a quote',k:'lead',go:1},BACK]},
      pay:{say:'Razorpay — UPI, card or netbanking. Invoice straight away. On full payment everything is <b>yours</b>. No lock-in.',
        chips:[{t:'See pricing',k:'pricing',go:1},{t:'Start a project',k:'lead',go:1},BACK]},
      own:{say:'Yes, completely. Code, design files, domain and accounts all in your name on full payment.',
        chips:[{t:'Start a project',k:'lead',go:1},BACK]},
      where:{say:'Noida, Uttar Pradesh. We work across Delhi NCR and internationally — everything is delivered remotely.',
        chips:[{t:'Start a project',k:'lead',go:1},BACK]},
      human:{say:'WhatsApp is quickest — same-day reply. Or leave your details and we\'ll come to you.',
        chips:[{t:'Open WhatsApp',k:'wa',go:1},{t:'Leave my details',k:'lead',go:1},BACK]},
      home:{say:'What else?',chips:HOME}
    };

    var LINKS={calc:'website-cost-calculator.html',autocalc:'automation-savings-calculator.html',
      audit:'free-website-audit.html',pricing:'pricing.html',
      ext:'https://chromewebstore.google.com/detail/aireply-your-one-click-em/ofgchkegobdcjigaiilenhhcfdkognnk',
      wa:'https://wa.me/'+WA+'?text=Hi%20ASAI%2C%20I%20have%20a%20question'};

    function ev(n,p){ if(typeof gtag==='function') gtag('event',n,p||{}); }

    function go(k){
      if(LINKS[k]){ bot('Opening that in a new tab.'); window.open(LINKS[k],'_blank','noopener');
        ev('chatbot_handoff',{to:k}); setChips(HOME); return; }
      if(k==='lead') return leadFlow();
      var a=A[k]; if(!a) return fallback();
      asked++; ev('chatbot_topic',{topic:k});
      panel.classList.toggle('deep', k!=='home');
      bot(a.say,function(){
        setChips(a.chips);
        if(asked===3) setTimeout(function(){
          bot('Want a human to follow up? Takes 20 seconds.',function(){
            setChips([{t:'Yes, take my details',k:'lead',go:1}].concat(a.chips)); }); },600);
      });
    }

    function leadFlow(){ step='name'; setChips([]);
      bot('Your name?',function(){ input.placeholder='Your name…'; input.focus(); }); }

    function sendLead(){
      var p={_subject:'CHATBOT LEAD — '+(lead.name||'unknown'),_template:'table',_captcha:'false',
        Source:'Website chatbot', Name:lead.name||'', Contact:lead.contact||'',
        Requirement:lead.what||'', Page:location.pathname,
        When:new Date().toLocaleString('en-IN'), Conversation:transcript.join('\n')};
      fetch('https://formsubmit.co/ajax/'+LEAD_EMAIL,{method:'POST',
        headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify(p)}).catch(function(){});
      sheetPost(p);   /* escapes values Sheets would otherwise read as formulas */
      ev('generate_lead',{method:'chatbot'});
    }

    function leadNext(v){
      if(step==='name'){ lead.name=v; step='contact';
        bot('Thanks '+v.split(' ')[0]+'. WhatsApp number or email?',
          function(){ input.placeholder='Phone or email…'; input.focus(); }); return; }
      if(step==='contact'){ lead.contact=v; step='what';
        bot('What do you need? One line is fine.',
          function(){ input.placeholder='e.g. website for my clinic…'; input.focus(); }); return; }
      if(step==='what'){ lead.what=v; step=null; input.placeholder='Type your question…';
        sendLead();
        bot('Done — we\'ll reply on <b>'+lead.contact+'</b> today.',function(){
          setChips([{t:'Message on WhatsApp',k:'wa',go:1},{t:'Ask something else',k:'home'}]); }); }
    }

    var TOPICS={
      cost:['how much','cost','price','pricing','charge','budget','rate','fee','fees','expensive','cheap','afford','kitna','kitne','paisa','quote','quotation','estimate','ballpark'],
      time:['how long','time','days','week','weeks','fast','quick','urgent','deadline','kab','delivery','deliver','soon','turnaround'],
      own:['own','ownership','source code','lock in','lock-in','transfer','belongs','mine','keep the code'],
      where:['where','location','located','noida','delhi','ncr','based','office','address','city'],
      pay:['how do i pay','payment method','razorpay','upi','netbanking','debit','credit card','refund','instalment','installment','advance'],
      auto:['automat','manual','manually','repetitive','repeat','workflow','zapier','waste','wasting','hours','by hand','data entry','spreadsheet','copy paste','follow up','follow-up','reminder','every week','every day','invoicing'],
      seo:['seo','rank','ranking','google','search','geo','ai search','chatgpt','visibility','traffic','keyword','found online','first page'],
      work:['portfolio','your work','example','examples','sample','samples','previous','case study','proof','showcase'],
      build:['what do you','services','service','offer','build','make','provide'],
      human:['human','call','talk','speak','contact','whatsapp','phone','person','meet','discuss'],
      audit:['audit','scorecard','check my','review my','analyse','analyze','not getting enquiries','no leads','no enquiries']
    };
    function match(text){
      var t=' '+text.toLowerCase()+' ',best=null,top=0;
      for(var k in TOPICS){ var n=0;
        TOPICS[k].forEach(function(w){ if(t.indexOf(w)>-1) n += w.indexOf(' ')>-1?2:1; });
        if(n>top){ top=n; best=k; } }
      return top>0?best:null;
    }
    function fallback(){
      bot('I don\'t have that one — a human will. Leave your details, or jump to WhatsApp.',function(){
        setChips([{t:'Leave my details',k:'lead',go:1},{t:'Open WhatsApp',k:'wa',go:1},BACK]); });
    }
    function submit(){
      var v=input.value.trim(); if(!v) return;
      input.value=''; me(v);
      if(step) return leadNext(v);
      var k=match(v); if(k) return go(k);
      fallback();
    }
    panel.querySelector('.asai-b').onclick=function(){ go('home'); };
    panel.querySelector('.asai-send').onclick=submit;
    input.addEventListener('keydown',function(e){ if(e.key==='Enter') submit(); });

    var started=false;
    function open(){
      dock.classList.add('hide'); panel.classList.add('open'); ev('chatbot_open');
      if(!started){ started=true; setTimeout(function(){
        bot('Hi. Ask about pricing, timelines or anything else — a human takes over whenever you want.',
          function(){ setChips(HOME); }); },140); }
    }
    function close(){ panel.classList.remove('open'); dock.classList.remove('hide'); }
    dock.querySelector('.asai-ask').onclick=open;
    panel.querySelector('.asai-x').onclick=close;
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&panel.classList.contains('open')) close(); });
    /* tap anywhere off the panel to minimise — the usual way people expect to dismiss it */
    document.addEventListener('pointerdown',function(e){
      if(!panel.classList.contains('open')) return;
      if(panel.contains(e.target)||dock.contains(e.target)) return;
      close();
    },true);
  }

  /* ---------------------------------------------------------------------
     Every FormSubmit form on the site also drops a copy of the lead into the
     Google Sheet, so email and sheet never disagree. A normal form POST
     navigates away immediately, so this uses sendBeacon — it is queued by the
     browser and delivered even after the page is gone. */
  var SOURCES={'/website-cost-calculator':'Cost calculator',
               '/automation-savings-calculator':'Automation calculator',
               '/free-website-audit':'Scorecard'};

  function sheetPost(o){
    if(!SHEET_URL) return;
    /* Sheets parses a value starting with = + - @ as a formula, so "+91 98…"
       lands as #ERROR!. A leading apostrophe forces text and is not displayed. */
    var safe={};
    Object.keys(o).forEach(function(k){
      var v=o[k];
      safe[k]=(typeof v==='string'&&/^[=+\-@]/.test(v))?"'"+v:v;
    });
    var body=JSON.stringify(safe);
    try{
      var blob=new Blob([body],{type:'text/plain;charset=UTF-8'});
      if(navigator.sendBeacon&&navigator.sendBeacon(SHEET_URL,blob)) return;
    }catch(err){}
    fetch(SHEET_URL,{method:'POST',mode:'no-cors',keepalive:true,
      headers:{'Content-Type':'text/plain'},body:body}).catch(function(){});
  }

  function captureForms(){
    if(!SHEET_URL) return;
    var path=location.pathname.replace(/\.html$/,'').replace(/\/+$/,'');
    var src=SOURCES[path]||'Website form';
    Array.prototype.forEach.call(
      document.querySelectorAll('form[action*="formsubmit.co"]'),function(f){
        f.addEventListener('submit',function(){
          var v={};
          new FormData(f).forEach(function(val,k){ if(k.charAt(0)!=='_') v[k]=val; });
          var num=v.whatsapp||v.phone||'', cc=v.country_code||'';
          /* the extras differ per page — carry them so the sheet keeps the context */
          var extra=[];
          ['service','estimate','website','their_numbers'].forEach(function(k){
            if(v[k]) extra.push(k.replace(/_/g,' ')+': '+v[k]); });
          sheetPost({
            Source:src,
            Name:v.name||'',
            Contact:(num&&cc?cc+' ':'')+num,
            Requirement:[v.process||v.message||'',extra.join(' | ')]
                          .filter(Boolean).join(' — '),
            Page:location.pathname
          });
        });
      });
  }

  function start(){ mount(); captureForms(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start);
  else start();
})();
