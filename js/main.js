/* ==========================================================================
   프라임 특수운송 (PRIME SPECIAL CARGO) — 공통 스크립트
   - 모바일 메뉴 / 스크롤 상태 / 섹션 하이라이트 / 등장 애니메이션
   - 보유 차량 탭 & 실제 운송 사례 탭
   - 사진 라이트박스 (data-gallery 그룹별 이전·다음)
   - 빠른 견적 문의 (Formspree 바로 보내기 + mailto 자동 작성 + 원클릭 복사)
   외부 라이브러리 없이 동작합니다.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var EMAIL = 'primecargo114@naver.com';
  var PHONE = '010-8722-1200';

  /* ---------------------------------------------------------------- 1. 헤더 스크롤 상태 */
  var header = $('#siteHeader');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------- 2. 모바일 메뉴 */
  var navToggle = $('#navToggle');
  var body = document.body;
  var setNav = function (open) {
    body.classList.toggle('nav-open', open);
    if (!navToggle) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!body.classList.contains('nav-open'));
    });
    $$('#siteNav a').forEach(function (a) {
      a.addEventListener('click', function () { setNav(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('nav-open')) {
        setNav(false);
        navToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1040 && body.classList.contains('nav-open')) setNav(false);
    });
  }

  /* ---------------------------------------------------------------- 3. 현재 섹션 표시 (스크롤스파이) */
  var navLinks = $$('.site-nav > ul a');
  var spySections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && spySections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    spySections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------------------------------------------------------- 4. 스크롤 등장 애니메이션 */
  var reveals = $$('.reveal');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealIO = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { revealIO.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------------------------------------------------------- 5. 보유 차량 탭 */
  var tabs = $$('.fleet-tab');
  var panels = $$('.fleet-panel');
  var selectTab = function (tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      var on = p.getAttribute('data-panel') === tab.getAttribute('data-tab');
      p.hidden = !on;
      if (on) {
        p.classList.remove('is-entering');
        void p.offsetWidth; /* 애니메이션 재실행 */
        p.classList.add('is-entering');
      }
    });
    if (focus) tab.focus();
  };

  if (tabs.length && panels.length) {
    var initialTab = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    /* JS가 없을 때는 두 패널이 모두 보이고, 스크립트가 실행되면 선택된 탭만 표시합니다. */
    panels.forEach(function (p) {
      p.hidden = p.getAttribute('data-panel') !== initialTab.getAttribute('data-tab');
    });
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { selectTab(t); });
      t.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          selectTab(next, true);
        }
      });
    });
  }

  /* ---------------------------------------------------------------- 5b. 실제 운송 사례 탭 */
  var caseTabs = $$('.cases-tab');
  var casePanels = $$('.cases-panel');
  if (caseTabs.length && casePanels.length) {
    var selectCaseTab = function (tab, focus) {
      caseTabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      casePanels.forEach(function (p) {
        p.hidden = p.getAttribute('data-case-panel') !== tab.getAttribute('data-case-tab');
      });
      if (focus) tab.focus();
    };

    var initialCaseTab = caseTabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || caseTabs[0];
    /* JS가 없을 때는 첫 번째 분야만 보이고, 스크립트가 실행되면 선택된 탭에 맞춰 패널을 전환합니다. */
    casePanels.forEach(function (p) {
      p.hidden = p.getAttribute('data-case-panel') !== initialCaseTab.getAttribute('data-case-tab');
    });
    caseTabs.forEach(function (t, i) {
      t.addEventListener('click', function () { selectCaseTab(t); });
      t.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = caseTabs[(i + 1) % caseTabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = caseTabs[(i - 1 + caseTabs.length) % caseTabs.length];
        else if (e.key === 'Home') next = caseTabs[0];
        else if (e.key === 'End') next = caseTabs[caseTabs.length - 1];
        if (next) {
          e.preventDefault();
          selectCaseTab(next, true);
        }
      });
    });
  }

  /* ---------------------------------------------------------------- 6. 사진 라이트박스 (data-gallery 그룹별 이전·다음) */
  var shots = $$('.shot__btn');
  var lightbox = $('#lightbox');
  if (shots.length && lightbox) {
    if (typeof lightbox.showModal === 'function') {
      var lbImg = $('#lightboxImg');
      var lbCaption = $('#lightboxCaption');
      var lbCount = $('#lightboxCount');
      var lbClose = $('#lightboxClose');
      var lbPrev = $('#lightboxPrev');
      var lbNext = $('#lightboxNext');
      var groups = {};
      shots.forEach(function (btn) {
        var key = btn.getAttribute('data-gallery') || 'default';
        if (!groups[key]) groups[key] = [];
        groups[key].push(btn);
      });
      var currentGroup = 'default';
      var current = 0;
      var currentList = function () { return groups[currentGroup]; };

      var renderLightbox = function () {
        var list = currentList();
        var btn = list[current];
        var sourceImg = btn.querySelector('img');
        lbImg.src = btn.getAttribute('data-full') || '';
        lbImg.alt = sourceImg ? sourceImg.alt : '';
        lbCaption.textContent = btn.getAttribute('data-caption') || '';
        lbCount.textContent = (current + 1) + ' / ' + list.length;
      };
      var openLightbox = function (index) {
        var list = currentList();
        current = (index + list.length) % list.length;
        renderLightbox();
        if (!lightbox.open) lightbox.showModal();
      };

      shots.forEach(function (btn) {
        btn.addEventListener('click', function () {
          currentGroup = btn.getAttribute('data-gallery') || 'default';
          openLightbox(currentList().indexOf(btn));
        });
      });
      lbClose.addEventListener('click', function () { lightbox.close(); });
      lbPrev.addEventListener('click', function () { openLightbox(current - 1); });
      lbNext.addEventListener('click', function () { openLightbox(current + 1); });
      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) lightbox.close(); /* 바깥(백드롭) 클릭 시 닫기 */
      });
      lightbox.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); openLightbox(current - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); openLightbox(current + 1); }
      });
    } else {
      /* 아주 오래된 브라우저: 라이트박스 없이 원본 사진을 새 창으로 엽니다. */
      shots.forEach(function (btn) {
        btn.addEventListener('click', function () {
          window.open(btn.getAttribute('data-full'), '_blank', 'noopener');
        });
      });
      lightbox.parentNode.removeChild(lightbox);
    }
  }

  /* ---------------------------------------------------------------- 7. 빠른 견적 문의 */
  /* [견적 문의 바로 보내기]는 Formspree 폼 엔드포인트로 JSON POST 합니다.
     (미니앱 버전은 외부 네트워크가 막혀 있어 같은 앱의 백엔드 api/quote 가 Formspree로 중계합니다.) */
  var QUOTE_ENDPOINT = 'https://formspree.io/f/moewraaj';
  var form = $('#quoteForm');
  if (form) {
    var fields = {
      from: $('#q-from'),
      to: $('#q-to'),
      type: $('#q-type'),
      date: $('#q-date'),
      memo: $('#q-memo'),
      contact: $('#q-contact')
    };
    var preview = $('#quotePreview');
    var statusEl = $('#formStatus');
    var btnSend = $('#btnSend');
    var btnMail = $('#btnMail');
    var btnCopy = $('#btnCopy');
    var gotcha = form.querySelector('input[name="_gotcha"]');
    var sendLabel = btnSend ? btnSend.querySelector('span') : null;
    var requiredKeys = ['from', 'to', 'type'];
    var EMPTY = '(미입력)';
    var sending = false;

    var val = function (key) {
      var el = fields[key];
      return el ? String(el.value || '').replace(/\s+/g, ' ').trim() : '';
    };

    var buildQuote = function () {
      var from = val('from');
      var to = val('to');
      var type = val('type');
      var date = val('date');
      var memo = fields.memo ? String(fields.memo.value || '').trim() : '';
      var contact = val('contact');

      var subject = '[프라임 특수운송 견적문의] ' +
        (type || '화물 종류 미정') + ' · ' +
        (from || '출발지 미정') + ' → ' + (to || '도착지 미정');

      var lines = [
        '안녕하세요, 프라임 특수운송 견적 문의드립니다.',
        '',
        '■ 출발지: ' + (from || EMPTY),
        '■ 도착지: ' + (to || EMPTY),
        '■ 화물 종류: ' + (type || EMPTY),
        '■ 운송 일정: ' + (date || EMPTY),
        '■ 화물 상세: ' + (memo || EMPTY),
        '■ 연락처: ' + (contact || EMPTY),
        '',
        '감사합니다.'
      ];
      var bodyText = lines.join('\n');
      return {
        subject: subject,
        body: bodyText,
        text: '제목: ' + subject + '\n\n' + bodyText,
        payload: {
          _subject: subject,
          '출발지': from || EMPTY,
          '도착지': to || EMPTY,
          '화물 종류': type || EMPTY,
          '운송 일정': date || EMPTY,
          '화물 상세': memo || EMPTY,
          '연락처': contact || EMPTY
        }
      };
    };

    var updatePreview = function () {
      if (preview) preview.textContent = buildQuote().text;
    };

    var setStatus = function (message, isError) {
      if (!statusEl) return;
      statusEl.textContent = message || '';
      statusEl.classList.toggle('is-error', !!isError);
    };

    var setSending = function (busy) {
      sending = busy;
      if (!btnSend) return;
      btnSend.disabled = busy;
      if (sendLabel) sendLabel.textContent = busy ? '보내는 중…' : '견적 문의 바로 보내기';
    };

    var errorDetail = function (data) {
      if (!data) return '';
      if (Array.isArray(data.errors) && data.errors.length) {
        return data.errors.map(function (e) { return e && e.message ? e.message : ''; }).filter(Boolean).join(' ');
      }
      return data.error ? String(data.error) : '';
    };

    var clearInvalid = function (key) {
      var wrapper = form.querySelector('.field[data-field="' + key + '"]');
      if (wrapper) wrapper.classList.remove('is-invalid');
    };

    var validate = function () {
      var firstInvalid = null;
      requiredKeys.forEach(function (key) {
        var wrapper = form.querySelector('.field[data-field="' + key + '"]');
        var empty = !val(key);
        if (wrapper) wrapper.classList.toggle('is-invalid', empty);
        if (empty && !firstInvalid) firstInvalid = fields[key];
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return false;
      }
      return true;
    };

    var buildMailto = function () {
      var q = buildQuote();
      return 'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent(q.subject) +
        '&body=' + encodeURIComponent(q.body.replace(/\n/g, '\r\n'));
    };

    var copyText = function (text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(
          function () { return true; },
          function () { return legacyCopy(text); }
        );
      }
      return Promise.resolve(legacyCopy(text));
    };

    var legacyCopy = function (text) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (err) {
        return false;
      }
    };

    /* 입력할 때마다 미리보기 갱신 + 오류 표시 해제 */
    Object.keys(fields).forEach(function (key) {
      var el = fields[key];
      if (!el) return;
      var handler = function () {
        if (requiredKeys.indexOf(key) !== -1 && val(key)) clearInvalid(key);
        updatePreview();
        setStatus('');
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });

    if (btnSend) {
      btnSend.addEventListener('click', function () {
        if (!validate()) {
          setStatus('출발지·도착지·화물 종류를 먼저 입력해 주세요.', true);
          return;
        }
        if (sending) return;
        if (!QUOTE_ENDPOINT || QUOTE_ENDPOINT.indexOf('TOKEN') !== -1) {
          setStatus('견적 문의 바로 보내기가 아직 준비되지 않았습니다. ‘이메일로 문의 보내기’ 또는 ‘내용 복사하기’를 이용해 주세요.', true);
          return;
        }

        var payload = buildQuote().payload;
        if (gotcha) payload._gotcha = gotcha.value;

        setSending(true);
        setStatus('견적 문의를 보내는 중입니다…');

        var failMessage = '견적 문의를 보내지 못했습니다. 잠시 후 다시 시도하시거나 ‘이메일로 문의 보내기’, ‘내용 복사하기’, 전화 ' + PHONE + '을 이용해 주세요.';

        fetch(QUOTE_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (res) {
          return res.json().catch(function () { return null; }).then(function (data) {
            return { ok: res.ok, data: data };
          });
        }).then(function (result) {
          if (result.ok && (!result.data || result.data.ok !== false)) {
            setStatus('견적 문의를 보냈습니다. 확인 후 빠르게 연락드리겠습니다. 급하시면 ' + PHONE + '으로 전화 주세요.');
          } else {
            if (window.console && console.warn) console.warn('견적 문의 전송 오류:', errorDetail(result.data), result.data);
            setStatus(failMessage, true);
          }
        }, function () {
          setStatus('네트워크 연결이 원활하지 않아 문의를 보내지 못했습니다. ‘이메일로 문의 보내기’, ‘내용 복사하기’, 전화 ' + PHONE + '을 이용해 주세요.', true);
        }).then(function () {
          setSending(false);
        });
      });
    }

    if (btnMail) {
      btnMail.addEventListener('click', function () {
        if (!validate()) {
          setStatus('출발지·도착지·화물 종류를 먼저 입력해 주세요.', true);
          return;
        }
        window.location.href = buildMailto();
        setStatus('메일 앱에 문의 내용이 채워진 창이 열립니다. 열리지 않으면 ‘내용 복사하기’를 눌러 주세요.');
      });
    }

    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        var q = buildQuote();
        var missing = requiredKeys.some(function (k) { return !val(k); });
        copyText(q.text).then(function (ok) {
          if (ok) {
            setStatus(missing
              ? '문의 내용을 복사했습니다. 일부 필수 항목이 비어 있어 ‘(미입력)’으로 표시됩니다.'
              : '문의 내용을 복사했습니다. 이메일 ' + EMAIL + ' 또는 문자 ' + PHONE + '으로 보내 주세요.');
            if (preview) {
              /* 복사 직후 미리보기를 선택 상태로 두어 직접 복사도 가능하게 함 */
              try {
                var range = document.createRange();
                range.selectNodeContents(preview);
                var sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(range);
              } catch (err) { /* 무시 */ }
            }
          } else {
            setStatus('자동 복사가 지원되지 않습니다. 미리보기 내용을 길게 눌러 직접 복사해 주세요.', true);
          }
        });
      });
    }

    updatePreview();
  }

  /* ---------------------------------------------------------------- 8. 푸터 연도 */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
