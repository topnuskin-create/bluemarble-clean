/* =========================================================
   블루마블청소 홈페이지 - main.js
   ========================================================= */
(function () {
  'use strict';

  var PHONE_SMS = '01021923536';

  /* ---------- 연도 ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 헤더 스크롤 그림자 ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 모바일 내비게이션 ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  function closeNav() {
    if (!navToggle || !mainNav) return;
    mainNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', '메뉴 열기');
  }
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    mainNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeNav);
    });
    document.addEventListener('click', function (e) {
      if (mainNav.classList.contains('is-open') && !mainNav.contains(e.target) && !navToggle.contains(e.target)) {
        closeNav();
      }
    });
  }

  /* ---------- 스크롤 등장 애니메이션 ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 갤러리 탭 ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.gallery-tabs .tab'));
  var panels = {
    residential: document.getElementById('gridResidential'),
    commercial: document.getElementById('gridCommercial')
  };
  var activeCat = 'residential';

  function activateTab(cat) {
    activeCat = cat;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-tab') === cat;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Object.keys(panels).forEach(function (key) {
      if (panels[key]) panels[key].hidden = key !== cat;
    });
    // 탭 패널 안의 사진이 등장 애니메이션 상태로 남지 않도록 처리
    if (panels[cat]) {
      panels[cat].querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
    }
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { activateTab(t.getAttribute('data-tab')); });
  });

  /* ---------- 라이트박스 ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var lbList = [];
  var lbIndex = 0;
  var lastFocused = null;

  function currentItems() {
    var panel = panels[activeCat];
    if (!panel) return [];
    return Array.prototype.slice.call(panel.querySelectorAll('.gallery-item'));
  }

  function showLightbox(items, index) {
    lbList = items;
    lbIndex = (index + lbList.length) % lbList.length;
    var item = lbList[lbIndex];
    if (!item) return;
    var src = item.getAttribute('data-src');
    var cap = item.getAttribute('data-caption') || '';
    var img = item.querySelector('img');
    lbImg.src = src;
    lbImg.alt = img ? img.alt : cap;
    lbCap.textContent = cap + '  (' + (lbIndex + 1) + ' / ' + lbList.length + ')';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function hideLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    lbImg.src = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function stepLightbox(dir) {
    if (!lbList.length) return;
    lbIndex = (lbIndex + dir + lbList.length) % lbList.length;
    var item = lbList[lbIndex];
    var src = item.getAttribute('data-src');
    var cap = item.getAttribute('data-caption') || '';
    var img = item.querySelector('img');
    lbImg.src = src;
    lbImg.alt = img ? img.alt : cap;
    lbCap.textContent = cap + '  (' + (lbIndex + 1) + ' / ' + lbList.length + ')';
  }

  document.querySelectorAll('.gallery-item').forEach(function (item) {
    item.addEventListener('click', function () {
      var items = currentItems();
      var idx = items.indexOf(item);
      lastFocused = item;
      showLightbox(items, idx < 0 ? 0 : idx);
    });
  });

  lbClose.addEventListener('click', hideLightbox);
  lbPrev.addEventListener('click', function () { stepLightbox(-1); });
  lbNext.addEventListener('click', function () { stepLightbox(1); });
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) hideLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') hideLightbox();
    else if (e.key === 'ArrowLeft') stepLightbox(-1);
    else if (e.key === 'ArrowRight') stepLightbox(1);
  });

  /* ---------- FAQ 아코디언 (하나만 열기) ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) {
        faqItems.forEach(function (other) { if (other !== item) other.open = false; });
      }
    });
  });

  /* ---------- 문자 간편 견적 ---------- */
  var form = document.getElementById('quoteForm');
  var serviceEl = document.getElementById('qService');
  var sizeEl = document.getElementById('qSize');
  var areaEl = document.getElementById('qArea');
  var dateEl = document.getElementById('qDate');
  var noteEl = document.getElementById('qNote');
  var smsBtn = document.getElementById('smsBtn');
  var copyBtn = document.getElementById('copyBtn');
  var copyLabel = document.getElementById('copyLabel');
  var previewEl = document.getElementById('quotePreview');
  var errorEl = document.getElementById('formError');
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function formatDate(value) {
    if (!value) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!m) return value;
    return m[1] + '년 ' + Number(m[2]) + '월 ' + Number(m[3]) + '일';
  }

  function buildMessage() {
    var lines = ['[블루마블청소 간편 견적 문의]'];
    lines.push('· 서비스: ' + (serviceEl.value || '(미선택)'));
    lines.push('· 평수/공간: ' + (sizeEl.value.trim() || '(미입력)'));
    lines.push('· 지역: ' + (areaEl.value.trim() || '(미입력)'));
    var d = formatDate(dateEl.value);
    if (d) lines.push('· 희망 날짜: ' + d);
    var note = noteEl.value.trim();
    if (note) lines.push('· 추가 요청: ' + note);
    lines.push('견적 문의드립니다.');
    return lines.join('\n');
  }

  function refreshQuote() {
    if (!previewEl) return;
    var msg = buildMessage();
    previewEl.textContent = msg;
    if (smsBtn) {
      smsBtn.setAttribute('href', 'sms:' + PHONE_SMS + '?body=' + encodeURIComponent(msg));
    }
  }

  function clearError() {
    if (errorEl) errorEl.hidden = true;
    form.querySelectorAll('.field.has-error').forEach(function (f) { f.classList.remove('has-error'); });
  }

  function validate() {
    var ok = true;
    [serviceEl, sizeEl, areaEl].forEach(function (el) {
      var field = el.closest('.field');
      var invalid = !el.value.trim();
      if (field) field.classList.toggle('has-error', invalid);
      if (invalid && ok) { el.focus(); }
      if (invalid) ok = false;
    });
    if (errorEl) errorEl.hidden = ok;
    return ok;
  }

  [serviceEl, sizeEl, areaEl, dateEl, noteEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', function () { clearError(); refreshQuote(); });
    el.addEventListener('change', function () { clearError(); refreshQuote(); });
  });

  if (smsBtn) {
    smsBtn.addEventListener('click', function (e) {
      if (!validate()) {
        e.preventDefault();
        return;
      }
      refreshQuote();
    });
  }

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.hidden = false;
    requestAnimationFrame(function () { toast.classList.add('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
      setTimeout(function () { toast.hidden = true; }, 260);
    }, 2400);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!validate()) {
        showToast('서비스 종류, 평수/공간, 지역을 먼저 입력해 주세요.');
        return;
      }
      var text = buildMessage();
      var done = function (ok) {
        if (ok) {
          copyLabel.textContent = '복사 완료!';
          showToast('견적 문구가 복사되었습니다. 문자 앱에 붙여넣어 보내주세요.');
          setTimeout(function () { copyLabel.textContent = '견적 문구 복사하기'; }, 2200);
        } else {
          showToast('복사에 실패했습니다. 미리보기 내용을 길게 눌러 복사해 주세요.');
        }
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  }

  refreshQuote();
})();
