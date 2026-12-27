(function(){
  'use strict';

  /* DD News clip. YouTube loads when you click it and not one request earlier */
  var ddBtn = document.getElementById('ddnewsPlay');
  if(ddBtn){
    ddBtn.addEventListener('click', function(){
      var wrap = ddBtn.parentNode;
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/aLOZ5GwKGFs?start=796&end=998&autoplay=1';
      f.title = 'DD News Coverage';
      f.setAttribute('allow', 'autoplay; encrypted-media');
      f.setAttribute('allowfullscreen', '');
      f.setAttribute('loading', 'lazy');
      while(wrap.firstChild){ wrap.removeChild(wrap.firstChild); }
      wrap.appendChild(f);
    });
  }

  /* side index: highlight the section you are in */
  var indexerLinks = document.querySelectorAll('.indexer a');
  var sections = Array.from(indexerLinks).map(function(a){
    return document.getElementById(a.dataset.target);
  }).filter(Boolean);

  function updateIndexer(){
    var pos = window.scrollY + window.innerHeight * 0.35;
    var current = sections[0];
    sections.forEach(function(s){
      if(s && s.offsetTop <= pos) current = s;
    });
    indexerLinks.forEach(function(a){
      a.classList.toggle('is-active', a.dataset.target === (current && current.id));
    });
  }
  window.addEventListener('scroll', updateIndexer, {passive:true});
  updateIndexer();

  /* timeline filter */
  var tlFilter = document.getElementById('tlFilter');
  var tlEvents = document.querySelectorAll('.tl-event');
  var tlYearBlocks = document.querySelectorAll('.tl-year-block');
  if(tlFilter){
    tlFilter.addEventListener('click', function(e){
      var b = e.target.closest('button');
      if(!b) return;
      var f = b.dataset.filter;
      tlFilter.querySelectorAll('button').forEach(function(x){x.classList.remove('is-active')});
      b.classList.add('is-active');
      tlEvents.forEach(function(ev){
        var match = (f === 'all' || ev.dataset.cat === f);
        ev.classList.toggle('hide', !match);
      });
      // hide empty years, gaps invite questions
      tlYearBlocks.forEach(function(yb){
        var visible = yb.querySelectorAll('.tl-event:not(.hide)');
        var year = yb.querySelector('.tl-year');
        var ev   = yb.querySelector('.tl-events');
        if(year && ev){
          year.style.display = visible.length ? '' : 'none';
          ev.style.display   = visible.length ? '' : 'none';
        }
      });
    });
  }

  /* gallery filter */
  var galTabs = document.getElementById('galTabs');
  var plates = document.querySelectorAll('#gal .plate');
  if(galTabs){
    galTabs.addEventListener('click', function(e){
      var b = e.target.closest('button');
      if(!b) return;
      var f = b.dataset.filter;
      galTabs.querySelectorAll('button').forEach(function(x){x.classList.remove('is-active')});
      b.classList.add('is-active');
      plates.forEach(function(p){
        var match = (f === 'all' || p.dataset.cat === f);
        p.classList.toggle('hide', !match);
      });
    });
  }

  /* entrances. Same code on the blog, so fix bugs twice */
  (function(){
    var root = document.documentElement;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(still || !('IntersectionObserver' in window)){ root.classList.remove('motion-wait'); return; }

    var SELECTORS = [
      '.hero .hero-meta',
      '.hero h1',
      '.hero .lede',
      '.portrait-wrap',
      '.plate-caption',
      '.section-num',
      '.section-title',
      '.section-meta',
      '.creds > *',
      '.work-list > *',
      '.skills > *',
      '.projects > *',
      '.research > *',
      '.wins > *',
      '.tl-filter',
      '.tl-year',
      '.tl-events > *',
      '.media-card',
      '.gallery-tabs',
      '.gallery > *',
      '.two-col > *',
      '.edu-card',
      '.contact-grid > *'
    ];
    document.querySelectorAll(SELECTORS.join(',')).forEach(function(el){ el.classList.add('rise'); });
    document.querySelectorAll('.section-head').forEach(function(el){ el.classList.add('rule-in'); });

    /* things that show up together go one after another, 60ms apart */
    var io = new IntersectionObserver(function(entries){
      entries.filter(function(en){ return en.isIntersecting; })
        .sort(function(a, b){
          return (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left);
        })
        .forEach(function(en, i){
          var el = en.target;
          io.unobserve(el);
          el.style.setProperty('--rise-delay', Math.min(i, 8) * 60 + 'ms');
          el.classList.add('is-in');
        });
      /* you scrolled past it before it could make an entrance. no hard feelings, just show it */
      document.querySelectorAll('.rise:not(.is-in), .rule-in:not(.is-in)').forEach(function(el){
        if(el.getBoundingClientRect().bottom >= 0) return;
        io.unobserve(el);
        el.classList.remove('rise', 'rule-in');
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.rise, .rule-in').forEach(function(el){ io.observe(el); });

    /* played once, now clean up. Leftover classes are how hover effects break */
    document.addEventListener('animationend', function(e){
      if(e.animationName !== 'rise' && e.animationName !== 'rule-in') return;
      e.target.classList.remove(e.animationName, 'is-in');
      e.target.style.removeProperty('--rise-delay');
    });
    root.classList.remove('motion-wait');
  })();

  /* lightbox */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbTitle = document.getElementById('lbTitle');
  var lbSub = document.getElementById('lbSub');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var lbIndex = 0;
  var lbLastFocus = null;

  function openLb(i){
    var visible = Array.from(plates).filter(function(p){return !p.classList.contains('hide')});
    if(!visible.length) return;
    lbIndex = ((i % visible.length) + visible.length) % visible.length;
    var p = visible[lbIndex];
    lbImg.src = p.dataset.src;
    lbImg.alt = p.dataset.title || '';
    lbTitle.textContent = p.dataset.title || '';
    lbSub.textContent = p.dataset.caption || '';
    var wasOpen = lb.classList.contains('is-active');
    lb.classList.add('is-active');
    document.body.style.overflow = 'hidden';
    lb.dataset.visibleCount = visible.length;
    if(!wasOpen){
      lbLastFocus = document.activeElement;
      lbClose.focus();
    }
  }
  function closeLb(){
    lb.classList.remove('is-active');
    document.body.style.overflow = '';
    if(lbLastFocus && lbLastFocus.focus){ lbLastFocus.focus(); lbLastFocus = null; }
  }
  function navLb(dir){
    openLb(lbIndex + dir);
  }
  plates.forEach(function(p){
    p.addEventListener('click', function(){
      var visible = Array.from(plates).filter(function(x){return !x.classList.contains('hide')});
      var idx = visible.indexOf(p);
      openLb(idx >= 0 ? idx : 0);
    });
    // for people who lost their mouse
    p.tabIndex = 0;
    p.setAttribute('role', 'button');
    p.addEventListener('keydown', function(e){
      if(e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      p.click();
    });
  });
  lbClose.addEventListener('click', closeLb);
  lbPrev.addEventListener('click', function(){ navLb(-1); });
  lbNext.addEventListener('click', function(){ navLb(1); });
  lb.addEventListener('click', function(e){ if(e.target === lb) closeLb(); });
  document.addEventListener('keydown', function(e){
    if(!lb.classList.contains('is-active')) return;
    if(e.key === 'Escape') closeLb();
    if(e.key === 'ArrowLeft') navLb(-1);
    if(e.key === 'ArrowRight') navLb(1);
  });

  /* Contact form. It opens your mail app, there is no backend. sanitize() is here out of
     habit: the only person you can XSS with this form is you. */
  var form = document.getElementById('contactForm');
  var msg = document.getElementById('formMsg');
  function sanitize(s){return (s||'').toString().replace(/[<>]/g,'').replace(/javascript:/gi,'').replace(/on\w+=/gi,'').trim();}
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var hp = form.querySelector('input[name="website"]');
      if(hp && hp.value !== ''){return false;}
      var n = sanitize(document.getElementById('name').value);
      var em = sanitize(document.getElementById('email').value);
      var m = sanitize(document.getElementById('message').value);
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){msg.textContent='× Invalid email.';msg.style.color='var(--vermillion)';return;}
      if(!/^[A-Za-z\s\-']{2,100}$/.test(n)){msg.textContent='× Invalid name.';msg.style.color='var(--vermillion)';return;}
      if(m.length < 10 || m.length > 2000){msg.textContent='× Message 10–2000 chars.';msg.style.color='var(--vermillion)';return;}
      var subject = encodeURIComponent('Portfolio contact: ' + n);
      var body = encodeURIComponent('From: ' + n + '\nEmail: ' + em + '\n\n' + m);
      var to = atob('YW5tb2xiYWtzaGkyNEBnbWFpbC5jb20=');
      window.location.href = 'mailto:' + to + '?subject=' + subject + '&body=' + body;
      msg.textContent = '· Opening your mail client…';
      msg.style.color = 'var(--ink-2)';
    });
  }

  /* light / dark */
  function fadeTheme(apply){
    var root = document.documentElement;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var id = fadeTheme.id = (fadeTheme.id || 0) + 1;
    var swap = function(){ root.classList.add('theme-switching'); apply(); };
    var done = function(){ if(id === fadeTheme.id) root.classList.remove('theme-switching'); };
    if(still || !document.startViewTransition){
      swap();
      requestAnimationFrame(function(){ requestAnimationFrame(done); });
      return;
    }
    var vt = document.startViewTransition(swap);
    vt.ready.catch(function(){});
    vt.finished.then(done, done);
  }
  var themeBtn = document.getElementById('theme-toggle');
  if(themeBtn){
    var setTheme = function(t){
      document.documentElement.setAttribute('data-theme', t);
      themeBtn.setAttribute('aria-pressed', t === 'dark');
      themeBtn.setAttribute('title', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    };
    themeBtn.addEventListener('click', function(){
      var current = document.documentElement.getAttribute('data-theme') || 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      fadeTheme(function(){ setTheme(next); });
      try{ localStorage.setItem('theme', next); }catch(e){}
    });
    setTheme(document.documentElement.getAttribute('data-theme') || 'light');

    /* follow the OS until someone touches the button */
    if(window.matchMedia){
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var listener = function(e){
        try{ if(localStorage.getItem('theme')) return; }catch(_){}
        fadeTheme(function(){ setTheme(e.matches ? 'dark' : 'light'); });
      };
      if(mq.addEventListener) mq.addEventListener('change', listener);
      else if(mq.addListener) mq.addListener(listener);
    }
  }

  /* Keeps the address away from scrapers. It's base64, not a secret. Well done, detective. */
  document.querySelectorAll('[data-mail]').forEach(function(a){
    var addr = atob(a.getAttribute('data-mail'));
    a.setAttribute('href', 'mailto:' + addr);
    var t = a.querySelector('[data-mail-text]');
    if(t) t.textContent = addr;
    a.removeAttribute('data-mail');
  });

  /* you opened devtools. I'd have been disappointed if you hadn't */
  if(window.console){
    console.log('%cAre you a hacker, or did you hit F12 by accident?', 'font:italic 22px Georgia,serif;color:#b8432f');
    console.log('Nothing in here is worth stealing. If you want to feel something, try vault("your guess").\nReal bugs go to /.well-known/security.txt');
  }
})();
