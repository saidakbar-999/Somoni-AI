(function () {
  'use strict';

  var KEY = 'somoni_user';
  var raw = localStorage.getItem(KEY);
  var user = null;
  try { user = raw ? JSON.parse(raw) : null; } catch (e) { user = null; }

  if (!user) {
    location.replace('index.html?auth=login');
    return;
  }

  var who = document.getElementById('who');
  if (who) who.textContent = 'Хуш омадед, ' + (user.name || user.email || 'корбар');

  var log = document.getElementById('log');
  var form = document.getElementById('chatForm');
  var input = document.getElementById('chatInput');
  var sendBtn = document.getElementById('sendBtn');

  function add(text, kind) {
    var el = document.createElement('div');
    el.className = 'msg ' + kind;
    el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  async function send(message) {
    add(message, 'me');
    sendBtn.disabled = true;

    var bubble = add('…', 'bot');
    try {
      var res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ message: message })
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.error || 'Хато');
      bubble.textContent = data.reply || data.content || 'Ҷавоб холӣ аст.';
    } catch (err) {
      bubble.textContent = 'Сервер дастрас нест. Барои чат сервери Node-ро оғоз кунед: node server.js';
    } finally {
      sendBtn.disabled = false;
      input.focus();
      log.scrollTop = log.scrollHeight;
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var value = input.value.trim();
    if (!value) return;
    input.value = '';
    send(value);
  });

  document.querySelectorAll('[data-prompt]').forEach(function (b) {
    b.addEventListener('click', function () { send(b.dataset.prompt); });
  });
})();
