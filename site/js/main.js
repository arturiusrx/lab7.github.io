/* ==========================================================================
   Сайт-портфолио студента-разработчика — интерактивность
   1) мобильное меню        2) плавная прокрутка и активный пункт меню
   3) появление блоков      4) кнопка «наверх» и тень шапки
   5) валидация формы обратной связи
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Мобильное меню ---------- */
  var header = doc.getElementById('site-header');
  var nav = doc.getElementById('primary-nav');
  var navToggle = header ? header.querySelector('.nav-toggle') : null;

  function setMenu(open) {
    if (!header || !navToggle) return;
    header.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setMenu(!header.classList.contains('nav-open'));
    });
  }

  doc.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && header && header.classList.contains('nav-open')) {
      setMenu(false);
      if (navToggle) navToggle.focus();
    }
  });

  doc.addEventListener('click', function (event) {
    if (!header || !header.classList.contains('nav-open')) return;
    if (header.contains(event.target)) return;
    setMenu(false);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 900) setMenu(false);
  });

  /* ---------- 2. Плавная прокрутка по ссылкам-якорям ---------- */
  var sectionIds = ['home', 'about', 'portfolio', 'contacts'];
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav-link'));

  function scrollToSection(hash) {
    var id = hash.replace('#', '');
    var target = doc.getElementById(id);
    if (!target) return;

    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    } else {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      /* переносим фокус на раздел для клавиатурных пользователей и скринридеров */
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }

    if (window.history && window.history.pushState) {
      window.history.pushState(null, '', '#' + id);
    }
  }

  doc.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;

    var hash = link.getAttribute('href');
    if (hash === '#' || hash.length < 2) return;

    event.preventDefault();
    setMenu(false);
    scrollToSection(hash);
  });

  /* ---------- 3. Активный пункт меню при прокрутке ---------- */
  function updateActiveLink() {
    var offset = 120;
    var current = 'home';
    sectionIds.forEach(function (id) {
      var section = doc.getElementById(id);
      if (section && section.getBoundingClientRect().top <= offset) current = id;
    });

    navLinks.forEach(function (link) {
      var isActive = link.getAttribute('href') === '#' + current;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /* ---------- 4. Шапка и кнопка «наверх» ---------- */
  var toTop = doc.getElementById('to-top');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-visible', y > 520);
    updateActiveLink();
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScroll();
      ticking = false;
    });
  }, { passive: true });

  /* ---------- 5. Появление блоков ---------- */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window && !prefersReduced && revealItems.length) {
    doc.documentElement.classList.add('reveal-ready');
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  /* ---------- 6. Год в подвале ---------- */
  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 7. Валидация формы обратной связи ---------- */
  var form = doc.getElementById('contact-form');
  if (!form) return;

  // без JavaScript работают встроенные проверки браузера, с JavaScript — собственные сообщения
  form.noValidate = true;

  var statusEl = doc.getElementById('form-status');
  var emailLink = doc.querySelector('.contact-text a[href^="mailto:"]');
  var ownerEmail = emailLink
    ? emailLink.getAttribute('href').replace('mailto:', '').trim()
    : 'arturiusrx@gmail.com';

  var fields = {
    name: {
      input: doc.getElementById('name'),
      error: doc.getElementById('name-error'),
      validate: function (value) {
        var v = value.trim();
        if (!v) return 'Пожалуйста, укажите имя.';
        if (v.length < 2) return 'Имя должно содержать не менее 2 символов.';
        if (!/[А-Яа-яЁёA-Za-z]/.test(v)) return 'Имя должно содержать буквы.';
        return '';
      }
    },
    email: {
      input: doc.getElementById('email'),
      error: doc.getElementById('email-error'),
      validate: function (value) {
        var v = value.trim();
        if (!v) return 'Укажите e-mail, чтобы я мог ответить.';
        if (v.indexOf('@') === -1) return 'В адресе электронной почты должен быть символ @.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
          return 'Проверьте адрес: он должен выглядеть так — name@mail.ru.';
        }
        return '';
      }
    },
    message: {
      input: doc.getElementById('message'),
      error: doc.getElementById('message-error'),
      validate: function (value) {
        var v = value.trim();
        if (!v) return 'Напишите сообщение — хотя бы пару слов о задаче.';
        if (v.length < 10) return 'Сообщение должно содержать не менее 10 символов.';
        return '';
      }
    }
  };

  function showFieldError(field, message) {
    var wrapper = field.input.closest('.field');
    if (wrapper) wrapper.classList.toggle('has-error', Boolean(message));
    field.error.textContent = message;
    field.input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validateField(field) {
    var message = field.validate(field.input.value);
    showFieldError(field, message);
    return !message;
  }

  function setStatus(text, isError) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.toggle('is-error', Boolean(isError));
  }

  Object.keys(fields).forEach(function (key) {
    var field = fields[key];

    field.input.addEventListener('blur', function () {
      if (field.input.value.trim() !== '' || field.input.closest('.field').classList.contains('has-error')) {
        validateField(field);
      }
    });

    field.input.addEventListener('input', function () {
      if (field.input.closest('.field').classList.contains('has-error')) {
        validateField(field);
      }
      if (statusEl && statusEl.textContent) setStatus('', false);
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var firstInvalid = null;
    var errors = 0;

    Object.keys(fields).forEach(function (key) {
      var field = fields[key];
      var isValid = validateField(field);
      if (!isValid) {
        errors += 1;
        if (!firstInvalid) firstInvalid = field.input;
      }
    });

    if (errors > 0) {
      setStatus('Форма не отправлена: проверьте выделенные поля.', true);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var name = fields.name.input.value.trim();
    var email = fields.email.input.value.trim();
    var message = fields.message.input.value.trim();

    setStatus('Спасибо, ' + name + '! Данные проверены — открываю почтовый клиент для отправки.', false);

    var subject = encodeURIComponent('Сообщение с сайта-портфолио от ' + name);
    var body = encodeURIComponent('Имя: ' + name + '\nE-mail: ' + email + '\n\n' + message);
    window.setTimeout(function () {
      window.location.href = 'mailto:' + ownerEmail + '?subject=' + subject + '&body=' + body;
    }, 350);
  });

  /* ---------- стартовое состояние ---------- */
  onScroll();
})();
