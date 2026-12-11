(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var KEY = 'somoni_user';

  /* ---------- menu ---------- */
  var menuBtn = $('#menuBtn');
  var menuPanel = $('#menuPanel');

  if (menuBtn && menuPanel) {
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = menuPanel.hidden;
      menuPanel.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.menu-wrap')) {
        menuPanel.hidden = true;
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- auth ---------- */
  var modal = $('#authModal');
  var title = $('#modalTitle');
  var nameField = $('#nameField');
  var submitBtn = $('#submitBtn');
  var formMsg = $('#formMsg');
  var form = $('#authForm');
  var mode = 'register';

  function fail(text) {
    if (!formMsg) return;
    formMsg.textContent = text;
    formMsg.classList.add('error');
  }

  function setMode(next) {
    mode = next;
    document.querySelectorAll('.tabs button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === next);
    });
    if (title) title.textContent = next === 'login' ? 'Воридшавӣ' : 'Бақайдгирӣ';
    if (nameField) nameField.hidden = next === 'login';
    if (submitBtn) submitBtn.textContent = next === 'login' ? 'Воридшавӣ' : 'Бақайдгирӣ';
    if (formMsg) {
      formMsg.textContent = '';
      formMsg.classList.remove('error');
    }
  }

  function openModal(next) {
    if (!modal) return;
    setMode(next || 'register');
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var email = $('#email');
    if (email) email.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  var startBtn = $('#startBtn');
  if (startBtn) startBtn.addEventListener('click', function () { openModal('register'); });

  var accountBtn = $('#accountBtn');
  if (accountBtn) {
    accountBtn.addEventListener('click', function () {
      openModal(localStorage.getItem(KEY) ? 'login' : 'register');
    });
  }

  var closeBtn = $('#closeModal');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  document.querySelectorAll('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.dataset.tab); });
  });

  document.querySelectorAll('[data-auth]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (localStorage.getItem(KEY)) return;
      e.preventDefault();
      openModal('login');
      if (formMsg) formMsg.textContent = 'Барои чат кардан аввал бақайд гиред.';
    });
  });

  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var email = $('#email').value.trim();
      var password = $('#password').value;
      var name = $('#name') ? $('#name').value.trim() : '';

      if (mode === 'register' && name.length < 2) return fail('Номро нависед.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Email нодуруст аст.');
      if (password.length < 8) return fail('Парол бояд камаш 8 аломат дошта бошад.');

      submitBtn.disabled = true;
      if (formMsg) {
        formMsg.textContent = 'Интизор шавед…';
        formMsg.classList.remove('error');
      }

      try {
        var res = await fetch('/api/' + mode, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ name: name, email: email, password: password })
        });
        var data = await res.json().catch(function () { return {}; });
        if (!res.ok) throw new Error(data.error || 'Хатои сервер.');

        var user = data.user || {};
        localStorage.setItem(KEY, JSON.stringify({ name: user.name || name || email, email: user.email || email }));
        if (formMsg) formMsg.textContent = 'Тайёр. Ба чат мегузарем…';
        setTimeout(function () { location.href = 'chat.html'; }, 600);
      } catch (err) {
        fail('Сервер ҷавоб надод. Барои бақайдгирӣ сервери Node-ро оғоз кунед: node server.js');
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  /* ---------- open from query ---------- */
  var params = new URLSearchParams(location.search);
  if (params.get('auth')) openModal(params.get('auth') === 'register' ? 'register' : 'login');

  /* ---------- reveal on scroll ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    items.forEach(function (item) { io.observe(item); });
  } else {
    items.forEach(function (item) { item.classList.add('in'); });
  }
})();
