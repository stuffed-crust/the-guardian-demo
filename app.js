// Guardian demo site for Amplitude. Event names match the synthetic data in the
// "The Guardian" EU project exactly; do not rename them.
(function () {
  var KEY = '9cd9594865bfd3cb25b49684f45fd8db';
  var S = window.SITE;
  // Disclaimers show only when the site is served publicly; a local copy (localhost or file) shows none.
  var PUBLIC = !/^(localhost|127\.0\.0\.1|)$/.test(location.hostname);
  var amp = window.amplitude || { track: function () {}, setUserId: function () {}, reset: function () {}, identify: function () {}, add: function () {}, init: function () {}, Identify: function () { this.set = function () { return this; }; } };

  // ---------- Amplitude ----------
  try {
    if (window.sessionReplay && window.sessionReplay.plugin) amp.add(window.sessionReplay.plugin({ sampleRate: 1 }));
    if (window.engagement && window.engagement.plugin) amp.add(window.engagement.plugin());
    amp.init(KEY, { serverZone: 'EU', fetchRemoteConfig: true, autocapture: true });
  } catch (e) { /* the page still works without analytics */ }
  function track(name, props) { try { amp.track(name, props || {}); } catch (e) {} }
  function go(url, fn) { if (fn) fn(); setTimeout(function () { location.href = url; }, 220); }
  function qs(k) { return new URLSearchParams(location.search).get(k); }
  function byId(id) { return S.articles.find(function (a) { return a.id === id; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function sess(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  // ---------- Identity ----------
  function today() { return new Date().toISOString().split('T')[0].replace(/-/g, ''); }
  function generateUserId(name, n) {
    var clean = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '') || 'user';
    return clean + '_' + (n || 1) + '_' + today();
  }
  var me = store('demo-user');
  if (me && me.day !== today()) { me = null; store('demo-user', null); }
  if (me) { try { amp.setUserId(me.id); } catch (e) {} }
  var isSupporter = !!(me && me.supporter);
  var isPuzzler = !!(me && me.puzzler);

  // ---------- Chrome: banner, masthead, nav, footer ----------
  var page = document.body.dataset.page;
  var header = '<header class="mast"><div class="wrap mast-row"><a class="brand" href="./index.html">The Guardian</a>' +
    '<div class="mast-actions">' + (PUBLIC ? '<span class="demo-note" title="Amplitude product demo. Not affiliated with Guardian News &amp; Media. Articles are fictional.">Demo site</span>' : '') + '<form class="search" id="search-form"><input id="search-input" type="search" placeholder="Search" aria-label="Search"></form>' +
    '<a class="btn-support" href="./support.html" data-amp="support-top">Support us</a>' +
    '<button class="btn-signin" id="signin-btn" type="button">' + (me ? esc(me.name) : 'Sign in') + '</button></div></div>' +
    '<nav class="wrap nav">' + S.sections.map(function (s) { return '<a class="nav-' + s.toLowerCase() + '" href="./section.html?s=' + s + '">' + s + '</a>'; }).join('') +
    '<a class="nav-puzzles" href="./puzzles.html?from=nav">Puzzles</a></nav></header>';
  document.body.insertAdjacentHTML('afterbegin', header);
  document.body.insertAdjacentHTML('beforeend', '<footer class="foot"><div class="wrap">' + (PUBLIC ? 'Amplitude product demo \u2014 not affiliated with Guardian News &amp; Media. Articles are fictional; photos from Unsplash.' : 'News \u00b7 Sport \u00b7 Opinion \u00b7 Culture \u00b7 Lifestyle \u00b7 Puzzles') + '</div></footer>' +
    '<div class="modal" id="login" hidden><div class="modal-card" role="dialog" aria-label="Sign in"><button class="modal-x" type="button" data-close>\u00d7</button>' +
    '<h2>Sign in to the demo</h2><label>Your name<input id="li-name" autocomplete="off"></label><label>Demo number<input id="li-num" type="number" min="1" value="1"></label>' +
    '<label class="tick"><input id="li-puz" type="checkbox"> I play the puzzles</label>' +
    '<label>Favourite puzzle<select id="li-fav"><option>None</option><option>Cryptic Crossword</option><option>Quick Crossword</option><option>Sudoku</option><option>Wordiply</option></select></label>' +
    '<label class="tick"><input id="li-sup" type="checkbox"> I already support the Guardian (demo)</label>' +
    '<p class="li-id">User ID: <code id="li-id">\u2014</code></p>' +
    '<div class="modal-row"><button class="btn-primary" id="li-go" type="button">Sign in</button>' + (me ? '<button class="btn-ghost" id="li-out" type="button">Sign out</button>' : '') + '</div></div></div>');

  var modal = document.getElementById('login');
  function updateId() { document.getElementById('li-id').textContent = generateUserId(document.getElementById('li-name').value, document.getElementById('li-num').value); }
  document.getElementById('signin-btn').onclick = function () {
    modal.hidden = false;
    if (me) { document.getElementById('li-name').value = me.name; document.getElementById('li-num').value = me.n; document.getElementById('li-puz').checked = me.puzzler; document.getElementById('li-fav').value = me.fav; document.getElementById('li-sup').checked = me.supporter; }
    updateId();
  };
  modal.addEventListener('click', function (e) { if (e.target === modal || e.target.hasAttribute('data-close')) modal.hidden = true; });
  ['li-name', 'li-num'].forEach(function (id) { document.getElementById(id).addEventListener('input', updateId); });
  document.getElementById('li-puz').addEventListener('change', function (e) { var f = document.getElementById('li-fav'); if (e.target.checked && f.value === 'None') f.value = 'Cryptic Crossword'; if (!e.target.checked) f.value = 'None'; });
  document.getElementById('li-go').onclick = function () {
    var name = document.getElementById('li-name').value || 'Guest', n = document.getElementById('li-num').value || 1;
    var u = { name: name, n: n, id: generateUserId(name, n), day: today(), puzzler: document.getElementById('li-puz').checked, fav: document.getElementById('li-fav').value, supporter: document.getElementById('li-sup').checked };
    store('demo-user', u);
    try {
      amp.setUserId(u.id);
      var idf = new amp.Identify();
      idf.set('puzzle_player', u.puzzler).set('favourite_puzzle', u.fav).set('device_type', /Mobi/.test(navigator.userAgent) ? 'mobile' : (/iPad|Tablet/.test(navigator.userAgent) ? 'tablet' : 'desktop'));
      amp.identify(idf);
    } catch (e) {}
    setTimeout(function () { location.reload(); }, 250);
  };
  var out = document.getElementById('li-out');
  if (out) out.onclick = function () { store('demo-user', null); try { amp.reset(); } catch (e) {} location.reload(); };

  // Search
  document.getElementById('search-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = document.getElementById('search-input').value.trim();
    if (!q) return;
    var hits = S.articles.filter(function (a) { return (a.title + ' ' + a.stand).toLowerCase().indexOf(q.toLowerCase()) >= 0; });
    track('Site Searched', { search_query: q, results_returned: hits.length });
    go('./section.html?q=' + encodeURIComponent(q));
  });

  window.addEventListener('pagehide', function () { track('session_ended', { page: page }); });

  // ---------- Engaged time ----------
  // Counts seconds while the tab is visible and the reader has moved, scrolled or typed in the last 30s.
  // Sent once when the reader leaves, as Engaged Time Recorded (content_type: article | puzzle | video | front).
  function engagedTimer(content, props) {
    var secs = 0, last = Date.now(), sent = false;
    ['scroll', 'mousemove', 'keydown', 'touchstart', 'click'].forEach(function (ev) { window.addEventListener(ev, function () { last = Date.now(); }, { passive: true }); });
    var t = setInterval(function () { if (document.visibilityState === 'visible' && Date.now() - last < 30000) secs++; }, 1000);
    function send() {
      if (sent || secs < 2) return; sent = true; clearInterval(t);
      var p = { content_type: content, engaged_seconds: secs }; for (var k in props) p[k] = props[k];
      track('Engaged Time Recorded', p);
    }
    window.addEventListener('pagehide', send);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') send(); });
    return { add: function (n) { secs += n; } };
  }

  // ---------- Cards ----------
  function card(a, cls, ctx) {
    return '<a class="card ' + (cls || '') + ' sec-' + a.section.toLowerCase() + '" href="./article.html?id=' + a.id + '" data-id="' + a.id + '" data-ctx="' + (ctx || '') + '">' +
      (a.img ? '<img class="card-img' + (cls === 'lead' ? ' lead-img' : '') + '" alt="" loading="lazy" src="https://images.unsplash.com/' + a.img + '?w=' + (cls === 'lead' ? 1000 : 480) + '&h=' + (cls === 'lead' ? 600 : 290) + '&fit=crop&auto=format">' : '') +
      '<span class="kicker">' + a.section + '</span><h3>' + esc(a.title) + '</h3><p>' + esc(a.stand) + '</p></a>';
  }
  function wireMostViewed(root) {
    root.querySelectorAll('[data-ctx="most"]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        var a = byId(el.dataset.id);
        go(el.getAttribute('href'), function () { track('Most Viewed Clicked', { article_id: a.id, section: a.section }); });
      });
    });
  }
  function mostViewedRail() {
    return '<aside class="most"><h2>Most viewed</h2><ol>' + S.mostViewed.map(function (id) { var a = byId(id); return '<li><a href="./article.html?id=' + id + '" data-id="' + id + '" data-ctx="most">' + esc(a.title) + '</a></li>'; }).join('') + '</ol></aside>';
  }

  // ---------- Front page ----------
  if (page === 'front') {
    var visited = store('visited');
    // "Come back" can be later the same day: a new visit 30+ minutes after the last one, on the same date.
    var lastVisit = store('last-visit'), now = Date.now();
    var sameDay = !!(lastVisit && new Date(lastVisit).toDateString() === new Date(now).toDateString() && now - lastVisit > 30 * 60 * 1000);
    var fpProps = { is_return_visit: !!visited };
    if (sameDay) fpProps.visit_type = 'same_day_return';
    track('Front Page Viewed', fpProps);
    store('visited', true);
    if (!lastVisit || now - lastVisit > 30 * 60 * 1000) store('last-visit', now);
    // Habit test: "Front-page puzzle strip" (flag front-page-puzzle-strip). Add ?variant=puzzle-strip to preview it.
    var strip = qs('variant') === 'puzzle-strip' || store('pz-strip') === true;
    if (qs('variant') === 'control') store('pz-strip', false); else if (qs('variant') === 'puzzle-strip') store('pz-strip', true);
    var main = document.getElementById('main');
    var lead = S.articles[0];
    var stripHtml = '<section class="pz-strip" id="pz-strip" data-amp="front-page-puzzle-strip"><span class="kicker">Today\u2019s puzzles</span>' +
      [['Quick crossword', '5 min'], ['Sudoku', 'Medium'], ['Wordiply', '2 min']].map(function (p) { return '<a class="pz-strip-row" href="./puzzles.html?from=front_page"><b>' + p[0] + '</b><em>' + p[1] + '</em><span>Play</span></a>'; }).join('') + '</section>';
    var vid = { id: 'VID-201', title: 'Inside the flood barrier plan', section: 'News', secs: 94, img: S.articles[0].img };
    var videoHtml = '<section class="hp-video" id="hp-video" data-amp="home-page-video"><div class="hp-player" id="hp-player">' +
      (vid.img ? '<img alt="" src="https://images.unsplash.com/' + vid.img + '?w=900&h=500&fit=crop&auto=format">' : '') +
      '<button class="hp-play" id="hp-play" type="button" aria-label="Play video">\u25b6</button><div class="hp-bar"><i id="hp-prog"></i></div>' +
      '<div class="hp-next" id="hp-next" hidden><h3>Keep going</h3>' +
      [['article', S.articles[1]], ['audio', { id: 'AUD', title: 'Today in Focus: the towns building their own defences', section: 'News' }], ['puzzle', { id: 'PZ', title: 'Today\u2019s quick crossword', section: 'Puzzles' }]].map(function (c) {
        var href = c[0] === 'article' ? './article.html?id=' + c[1].id : (c[0] === 'puzzle' ? './puzzles.html?from=onward_choice' : '#');
        return '<a class="hp-pick" href="' + href + '" data-kind="' + c[0] + '"><span class="kicker">' + (c[0] === 'article' ? 'Read' : c[0] === 'audio' ? 'Listen' : 'Play') + '</span>' + esc(c[1].title) + '</a>';
      }).join('') + '</div></div>' +
      '<div class="hp-cap"><span class="kicker">Video</span><h2>' + esc(vid.title) + '</h2><p>' + vid.secs + ' seconds \u00b7 ' + vid.section + '</p></div></section>';
    var html = '<div class="front-top">' + card(lead, 'lead') + '<div class="front-side">' + S.articles.slice(1, 4).map(function (a) { return card(a, 'small'); }).join('') + '</div>' + mostViewedRail() + '</div>' +
      (strip ? stripHtml : '') + videoHtml +
      '<section class="puzzle-promo"><div><span class="kicker">Puzzles</span><h2>Today\u2019s puzzles are ready</h2><p>Cryptic, quick, sudoku and Wordiply. Start one with your coffee.</p></div><a class="btn-primary" href="./puzzles.html?from=front_page" id="promo-play">Play today\u2019s sudoku</a></section>';
    S.sections.forEach(function (s) {
      var list = S.articles.filter(function (a) { return a.section === s; });
      html += '<section class="row"><h2 class="row-h sec-' + s.toLowerCase() + '"><a href="./section.html?s=' + s + '">' + s + '</a></h2><div class="row-cards">' + list.map(function (a) { return card(a, 'small'); }).join('') + '</div></section>';
    });
    main.innerHTML = html;
    wireMostViewed(main);
    // Home page video: plays a short preview, then offers a clear onward choice (engaged time use case).
    var playing = false, watched = 0;
    document.getElementById('hp-play').onclick = function () {
      if (playing) return; playing = true; this.hidden = true;
      track('Video Played', { placement: 'home_page', video_id: vid.id, section: vid.section, video_title: vid.title, video_seconds: vid.secs });
      var prog = document.getElementById('hp-prog'), start = Date.now();
      var iv = setInterval(function () {
        var f = Math.min(1, (Date.now() - start) / 6000); prog.style.width = (f * 100) + '%'; watched = Math.round(f * vid.secs);
        if (f >= 1) {
          clearInterval(iv);
          track('Engaged Time Recorded', { content_type: 'video', section: vid.section, engaged_seconds: vid.secs });
          document.getElementById('hp-next').hidden = false;
          track('Onward Choice Shown', { placement: 'after_video', video_id: vid.id, choices_shown: 3 });
        }
      }, 100);
    };
    main.querySelectorAll('.hp-pick').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        var kind = el.dataset.kind;
        track('Onward Choice Clicked', { placement: 'after_video', video_id: vid.id, target_type: kind, section: vid.section });
        if (kind === 'audio') { track('Audio Played', { placement: 'onward_choice', show: 'Today in Focus', audio_seconds: 0 }); el.querySelector('.kicker').textContent = 'Playing'; return; }
        go(el.getAttribute('href'));
      });
    });
    if (strip) main.querySelectorAll('.pz-strip-row').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); go(el.getAttribute('href'), function () { track('Puzzle Strip Clicked', { puzzle: el.querySelector('b').textContent, variant: 'puzzle-strip' }); }); });
    });
  }

  // ---------- Section / search results ----------
  if (page === 'section') {
    var s = qs('s'), q = qs('q');
    var list = q ? S.articles.filter(function (a) { return (a.title + ' ' + a.stand).toLowerCase().indexOf(q.toLowerCase()) >= 0; }) : S.articles.filter(function (a) { return a.section === s; });
    if (!q && s) track('Section Browsed', { section_name: s, headlines_shown: list.length });
    document.getElementById('main').innerHTML = '<h1 class="sec-title">' + esc(q ? 'Results for \u201c' + q + '\u201d' : (s || 'All')) + '</h1>' +
      (list.length ? '<div class="row-cards">' + list.map(function (a) { return card(a, 'small'); }).join('') + '</div>' : '<p>No stories found.</p>');
  }

  // ---------- Article ----------
  if (page === 'article') {
    var a = byId(qs('id')) || S.articles[0];
    document.title = a.title + ' | Guardian demo';
    var others = S.articles.filter(function (x) { return x.id !== a.id; });
    var onward = others.filter(function (x) { return x.section === a.section; }).concat(others.filter(function (x) { return x.section !== a.section; })).slice(0, 3);
    var finished = sess('finished') || [];
    var am = document.getElementById('main');
    am.innerHTML = '<article class="art sec-' + a.section.toLowerCase() + '"><span class="kicker">' + a.section + '</span><h1>' + esc(a.title) + '</h1><p class="stand">' + esc(a.stand) + '</p>' + (a.img ? '<figure class="hero"><img alt="" src="https://images.unsplash.com/' + a.img + '?w=1200&h=700&fit=crop&auto=format"><figcaption>Photograph: Unsplash</figcaption></figure>' : '') +
      '<div class="art-meta"><span>' + a.words + ' words</span><button class="btn-ghost" id="save-btn" type="button">Save for later</button></div>' +
      '<div class="art-body">' + a.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div><div id="read-end" aria-hidden="true"></div>' +
      '<section class="ask" id="support-ask" data-amp="support-ask"><button class="ask-x" id="ask-x" type="button" aria-label="Close">\u00d7</button>' +
      '<h2>Before you move on\u2026</h2><p>Independent journalism is funded by readers. If you value what you just read, consider supporting it.</p>' +
      '<div class="chips">' + [3, 5, 10].map(function (v) { return '<button type="button" class="chip-amt" data-v="' + v + '">\u00a3' + v + '</button>'; }).join('') + '</div>' +
      '<div class="ask-row"><a class="btn-primary" id="ask-support" href="./support.html">Support</a><button class="btn-ghost" id="ask-later" type="button">Maybe later</button><a class="ask-exit" id="ask-exit" href="./index.html">Back to front page</a></div></section>' +
      '<section class="puzzle-nudge" id="puzzle-nudge" hidden data-amp="puzzle-nudge"><span class="kicker">Puzzles</span><h2>Today\u2019s Wordiply \u00b7 2 min</h2><p>A quick word game before your next read.</p><a class="btn-primary" href="./puzzles.html?from=article_footer">Play now</a></section>' +
      '<section class="more" id="more-stories" data-amp="more-stories"><h2>More stories</h2><div class="row-cards">' + onward.map(function (x) { return card(x, 'small', 'onward'); }).join('') + '</div></section>' +
      '<section class="comments"><button class="btn-ghost" id="comments-btn" type="button">Show comments (24)</button><div id="comments" hidden><p class="c"><b>reader_one</b> Really useful piece, thanks.</p><p class="c"><b>coastwatcher</b> Would love a follow-up on the villages.</p></div></section></article>' + mostViewedRail();
    track('Article Viewed', { article_id: a.id, section: a.section, word_count: a.words, reader_rating: 4.5 });
    engagedTimer('article', { section: a.section, article_id: a.id });

    var done = false, amount = 0;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting || done) return;
        done = true;
        var wordsSoFar = (sess('words') || 0) + a.words;
        sess('words', wordsSoFar);
        track('Article Read to End', { article_id: a.id, section: a.section, word_count: a.words, words_read: wordsSoFar });
        if (finished.length >= 1 && finished.indexOf(a.id) < 0) {
          var first = !store('deep-read');
          track('Second Article Finished', { reading_session_id: 'RS_' + Date.now(), total_words: wordsSoFar, is_first_deep_read: first });
          store('deep-read', true);
        }
        if (finished.indexOf(a.id) < 0) finished.push(a.id);
        sess('finished', finished);
      });
    }, { threshold: 1 });
    io.observe(document.getElementById('read-end'));

    document.querySelectorAll('.chip-amt').forEach(function (b) { b.onclick = function () { document.querySelectorAll('.chip-amt').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); amount = +b.dataset.v; }; });
    function dismiss() {
      track('Support Ask Dismissed', { article_id: a.id, section: a.section, word_count: a.words, total_words: sess('words') || a.words, contribution_amount: amount, is_supporter: isSupporter });
      document.getElementById('support-ask').hidden = true;
    }
    document.getElementById('ask-x').onclick = dismiss;
    document.getElementById('ask-later').onclick = dismiss;
    document.getElementById('ask-exit').addEventListener('click', function (e) {
      e.preventDefault();
      go('./index.html', function () {
        track('Support Ask Dismissed', { article_id: a.id, section: a.section, word_count: a.words, total_words: sess('words') || a.words, contribution_amount: amount, is_supporter: isSupporter });
        track('Article Exited', { article_id: a.id, words_read: sess('words') || a.words, promo_attempted: false });
      });
    });
    document.getElementById('ask-support').addEventListener('click', function (e) { e.preventDefault(); sess('amount', amount); go('./support.html'); });
    document.querySelectorAll('[data-ctx="onward"]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        var nxt = byId(el.dataset.id);
        go(el.getAttribute('href'), function () { if (done) track('Next Article Opened', { article_id: nxt.id, section: nxt.section, total_words: sess('words') || a.words, puzzle_player: isPuzzler }); });
      });
    });
    document.getElementById('save-btn').onclick = function () {
      var saved = store('saved') || [];
      if (saved.indexOf(a.id) < 0) { saved.push(a.id); store('saved', saved); track('Article Saved', { article_id: a.id, section: a.section }); }
      this.textContent = 'Saved';
    };
    document.getElementById('comments-btn').onclick = function () {
      var c = document.getElementById('comments');
      if (c.hidden) track('Comments Read', { article_id: a.id, reviews_read: 2 });
      c.hidden = !c.hidden;
      this.textContent = c.hidden ? 'Show comments (24)' : 'Hide comments';
    };
    wireMostViewed(am);
  }

  // ---------- Puzzles (a 4x4 sudoku) ----------
  if (page === 'puzzles') {
    var from = qs('from') || 'puzzles_hub';
    var sol = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1];
    var given = [1, 0, 0, 4, 0, 4, 1, 0, 2, 0, 0, 3, 0, 3, 2, 0];
    var pm = document.getElementById('main');
    pm.innerHTML = '<h1 class="sec-title">Puzzles</h1><div class="pz-wrap"><section class="pz"><span class="kicker">Sudoku \u00b7 mini</span><h2>Fill the grid so every row, column and box has 1 to 4</h2>' +
      '<button class="btn-primary" id="pz-start" type="button">Start puzzle</button>' +
      '<div class="grid" id="grid" hidden>' + given.map(function (g, i) { return g ? '<div class="cell given">' + g + '</div>' : '<input class="cell" inputmode="numeric" maxlength="1" data-i="' + i + '" aria-label="cell ' + (i + 1) + '">'; }).join('') + '</div>' +
      '<p class="pz-msg" id="pz-msg"></p></section>' +
      '<section class="pz-list"><h2>Today\u2019s puzzles</h2><ul><li>Cryptic crossword</li><li>Quick crossword</li><li>Wordiply</li><li>Sudoku (above)</li></ul></section></div>' +
      '<section class="more" id="pz-more" hidden><h2>While you\u2019re here</h2><div class="row-cards">' + S.articles.slice(5, 8).map(function (x) { return card(x, 'small'); }).join('') + '</div></section>';
    document.getElementById('pz-start').onclick = function () {
      track('Puzzle Started', { puzzle_entry_point: from, puzzle_minutes: 5 });
      engagedTimer('puzzle', { section: 'Puzzles' });
      this.hidden = true;
      document.getElementById('grid').hidden = false;
    };
    pm.querySelectorAll('input.cell').forEach(function (inp) {
      inp.addEventListener('input', function () {
        inp.value = inp.value.replace(/[^1-4]/g, '');
        var ok = true;
        pm.querySelectorAll('input.cell').forEach(function (c) { if (+c.value !== sol[+c.dataset.i]) ok = false; });
        if (ok) { document.getElementById('pz-msg').textContent = 'Solved. Nicely done.'; document.getElementById('pz-more').hidden = false; }
      });
    });
  }

  // ---------- Support / offer code ----------
  if (page === 'support') {
    var amt = sess('amount') || 5;
    document.getElementById('main').innerHTML = '<h1 class="sec-title">Support independent journalism (demo)</h1><p class="lede">This is a demo page. No payment is taken.</p>' +
      '<div class="support-box"><p>Suggested amount: <b>\u00a3' + amt + '</b> a month</p><form id="offer"><label>Offer code<input id="offer-code" placeholder="e.g. WINTER10"></label><button class="btn-primary" type="submit">Apply</button></form><p id="offer-msg"></p></div>';
    document.getElementById('offer').addEventListener('submit', function (e) {
      e.preventDefault();
      var code = document.getElementById('offer-code').value.trim().toUpperCase();
      var ok = code === 'WINTER10';
      track('Subscription Offer Code Entered', { offer_attempted: true, offer_applied: ok, offer_value: ok ? +(amt * 0.1).toFixed(2) : 0 });
      document.getElementById('offer-msg').textContent = ok ? 'Code applied: 10% off.' : 'That code isn\u2019t valid.';
    });
  }
})();
