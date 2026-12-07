// Add-on for the demo use cases (loaded after app.js):
// 1. Puzzles are no longer promoted on the front page; only the nav link (and the strip in the test variant) leads there.
// 2. Puzzles Page Viewed records how a reader arrived (entry_point).
// 3. Video page: the video ends and the space beside it stays empty. Test "after-video-onward-choice"
//    (variant onward-choice) fills that space with a "More like this" rail. Preview: ?variant=more-like-this
(function () {
  var S = window.SITE, amp = window.amplitude, page = document.body.dataset.page;
  function track(n, p) { try { amp.track(n, p || {}); } catch (e) {} }
  function qs(k) { return new URLSearchParams(location.search).get(k); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function byId(id) { return S.articles.filter(function (a) { return a.id === id; })[0]; }
  function go(url, fn) { if (fn) fn(); setTimeout(function () { location.href = url; }, 220); }
  function img(id, w, h) { return 'https://images.unsplash.com/' + id + '?w=' + w + '&h=' + h + '&fit=crop&auto=format'; }

  if (page === 'front') {
    var promo = document.querySelector('.puzzle-promo');
    if (promo) promo.remove();
    var cap = document.querySelector('.hp-cap');
    if (cap) cap.insertAdjacentHTML('beforeend', '<a class="hp-more" href="./video.html?v=VID-202&from=front_page">More video ›</a>');
  }

  if (page === 'puzzles') {
    var ENTRY = { nav: 'navigation', front_page: 'front_page', onward_choice: 'onward_choice', article_footer: 'article_link', newsletter: 'newsletter', search: 'search' };
    track('Puzzles Page Viewed', { entry_point: ENTRY[qs('from')] || (/google|bing|duckduckgo/.test(document.referrer) ? 'search' : 'direct') });
  }

  if (page !== 'video') return;
  var VIDS = [
    { id: 'VID-201', section: 'News', title: 'Inside the flood barrier plan', secs: 94, art: 'NEWS-1042', stand: 'Engineers walk the coastline where five towns want one barrier.' },
    { id: 'VID-202', section: 'Sport', title: 'The equaliser, frame by frame', secs: 71, art: 'SPORT-2201', stand: 'How a stoppage-time header kept the title race alive.' },
    { id: 'VID-203', section: 'Culture', title: 'Backstage at a sold-out season', secs: 128, art: 'CULT-4401', stand: 'The volunteers who rebuilt a small-town stage by hand.' },
    { id: 'VID-204', section: 'Lifestyle', title: 'A weeknight winter stew', secs: 83, art: 'LIFE-5501', stand: 'Brown the meat, trust the oven, leave it alone.' }];
  var v = VIDS.filter(function (x) { return x.id === qs('v'); })[0] || VIDS[1];
  if (qs('variant') === 'more-like-this') store('mlt', true); else if (qs('variant') === 'control') store('mlt', false);
  var rail = store('mlt') === true;
  var a = byId(v.art), nv = VIDS.filter(function (x) { return x.id !== v.id; })[0], na = byId(nv.art);
  var picks = [['video', nv.title, './video.html?v=' + nv.id + '&from=more_like_this', 'Watch · ' + nv.secs + 's', na.img],
    ['article', a.title, './article.html?id=' + a.id, 'Read · ' + Math.round(a.words / 238) + ' min', a.img],
    ['audio', 'Today in Focus: the week in ' + v.section.toLowerCase(), '#', 'Listen · 24 min', null]];
  var related = S.articles.filter(function (x) { return x.id !== a.id; }).slice(2, 5);
  var m = document.getElementById('main');
  m.innerHTML = '<div class="vp sec-' + v.section.toLowerCase() + '"><div class="vp-main"><span class="kicker">' + v.section + ' · Video</span><h1>' + esc(v.title) + '</h1>' +
    '<div class="vp-player" data-amp="video-page-player"><img alt="" src="' + img(a.img, 1100, 620) + '">' +
    '<button class="hp-play" id="vp-play" type="button" aria-label="Play video">▶</button><div class="hp-bar"><i id="vp-prog"></i></div>' +
    '<div class="vp-end" id="vp-end" hidden><button class="btn-ghost vp-replay" id="vp-replay" type="button">↻ Replay</button></div></div>' +
    '<p class="stand">' + esc(v.stand) + ' ' + v.secs + ' seconds.</p></div>' +
    '<aside class="vp-side" id="vp-side" data-amp="video-page-side">' + (rail ? '<h2>More like this</h2>' + picks.map(function (p) {
      return '<a class="vp-pick" href="' + p[2] + '" data-kind="' + p[0] + '">' + (p[4] ? '<img alt="" src="' + img(p[4], 240, 140) + '">' : '<span class="vp-audio">♫</span>') + '<span><em>' + p[3] + '</em><b>' + esc(p[1]) + '</b></span></a>';
    }).join('') : '') + '</aside></div>' +
    '<section class="vp-about"><h2>About this video</h2><p>' + esc(a.body[0]) + '</p><p>' + esc(a.body[1] || '') + '</p><p class="vp-tags">' + v.section + ' · Video · Winter</p></section>' +
    '<section class="more vp-related"><h2>Related stories</h2><div class="row-cards">' + related.map(function (x) {
      return '<a class="card small sec-' + x.section.toLowerCase() + '" href="./article.html?id=' + x.id + '" data-id="' + x.id + '" data-ctx="related"><span class="kicker">' + x.section + '</span><h3>' + esc(x.title) + '</h3><p>' + esc(x.stand) + '</p></a>';
    }).join('') + '</div></section>';
  track('Video Page Viewed', { video_id: v.id, section: v.section, video_title: v.title, entry_point: qs('from') || 'direct', layout: rail ? 'more_like_this' : 'standard' });
  if (rail) track('Onward Choice Shown', { placement: 'video_page_rail', video_id: v.id, choices_shown: 3 });
  var playing = false;
  function play() {
    if (playing) return; playing = true;
    document.getElementById('vp-play').hidden = true; document.getElementById('vp-end').hidden = true;
    track('Video Played', { placement: 'video_page', video_id: v.id, section: v.section, video_title: v.title, video_seconds: v.secs });
    var prog = document.getElementById('vp-prog'), t0 = Date.now();
    var iv = setInterval(function () {
      var f = Math.min(1, (Date.now() - t0) / 8000); prog.style.width = (f * 100) + '%';
      if (f < 1) return;
      clearInterval(iv); playing = false;
      track('Video Completed', { placement: 'video_page', video_id: v.id, section: v.section, video_seconds: v.secs, layout: rail ? 'more_like_this' : 'standard' });
      track('Engaged Time Recorded', { content_type: 'video', section: v.section, engaged_seconds: v.secs, placement: 'video_page' });
      document.getElementById('vp-end').hidden = false;
      if (rail) document.getElementById('vp-side').classList.add('pulse');
    }, 100);
  }
  document.getElementById('vp-play').onclick = play;
  document.getElementById('vp-replay').onclick = play;
  m.querySelectorAll('.vp-pick').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var kind = el.dataset.kind;
      track('Onward Choice Clicked', { placement: 'video_page_rail', video_id: v.id, target_type: kind, section: v.section });
      track('Next Content Opened', { from: 'video_page', via: 'more_like_this', target_type: kind, section: v.section });
      if (kind === 'audio') { track('Audio Played', { placement: 'more_like_this', show: 'Today in Focus', audio_seconds: 0 }); el.querySelector('em').textContent = 'Playing'; return; }
      go(el.getAttribute('href'));
    });
  });
  m.querySelectorAll('[data-ctx="related"]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      go(el.getAttribute('href'), function () { track('Next Content Opened', { from: 'video_page', via: 'related_stories_footer', target_type: 'article', section: byId(el.dataset.id).section }); });
    });
  });
})();
