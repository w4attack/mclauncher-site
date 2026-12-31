(() => {
  const $ = (selector) => document.querySelector(selector);

  const boot = $('#boot');
  const loginView = $('#login-view');
  const editorView = $('#editor-view');
  const loginForm = $('#login-form');
  const loginError = $('#login-error');
  const loginButton = loginForm.querySelector('button[type="submit"]');
  const editorForm = $('#editor-form');
  const editorMessage = $('#editor-message');
  const saveButton = editorForm.querySelector('button[type="submit"]');
  const logoutButton = $('#logout-btn');
  const who = $('#who');

  const FIELDS = [
    'title',
    'lead',
    'note',
    'downloadLabel',
    'downloadUrl',
    'releasesUrl',
    'repoUrl',
  ];

  async function api(path, { method = 'GET', body } = {}) {
    const init = {
      method,
      credentials: 'same-origin',
      headers: { accept: 'application/json' },
    };
    if (body !== undefined) {
      init.headers['content-type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
    const response = await fetch(path, init);
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    return { ok: response.ok, status: response.status, data };
  }

  function setMessage(element, text, kind) {
    element.textContent = text;
    element.classList.remove('admin-message--error', 'admin-message--ok');
    if (kind) element.classList.add(`admin-message--${kind}`);
    element.hidden = text.length === 0;
  }

  function showLogin(message) {
    editorView.hidden = true;
    loginView.hidden = false;
    boot.hidden = true;
    if (message) setMessage(loginError, message, 'error');
    else setMessage(loginError, '', null);
    loginForm.elements.namedItem('password').value = '';
    loginForm.elements.namedItem('user').focus();
  }

  function fillForm(content) {
    for (const key of FIELDS) {
      const field = editorForm.elements.namedItem(key);
      if (field) field.value = content[key] ?? '';
    }
    const advantages = Array.isArray(content.advantages) ? content.advantages : [];
    for (let i = 0; i < 3; i += 1) {
      const advantage = advantages[i] ?? { title: '', text: '' };
      editorForm.elements.namedItem(`adv${i + 1}Title`).value = advantage.title ?? '';
      editorForm.elements.namedItem(`adv${i + 1}Text`).value = advantage.text ?? '';
    }
  }

  function collectForm() {
    const read = (name) => editorForm.elements.namedItem(name).value.trim();
    return {
      title: read('title'),
      lead: read('lead'),
      note: read('note'),
      downloadLabel: read('downloadLabel'),
      downloadUrl: read('downloadUrl'),
      releasesUrl: read('releasesUrl'),
      repoUrl: read('repoUrl'),
      advantages: [1, 2, 3].map((n) => ({
        title: read(`adv${n}Title`),
        text: read(`adv${n}Text`),
      })),
    };
  }

  async function loadContent() {
    try {
      const result = await api('/api/content');
      if (result.ok && result.data) {
        fillForm(result.data);
        return;
      }
      setMessage(editorMessage, 'Не удалось загрузить текущие тексты. Обновите страницу.', 'error');
    } catch {
      setMessage(editorMessage, 'Нет связи с сервером админки. Проверьте интернет и обновите страницу.', 'error');
    }
  }

  async function openEditor(user) {
    loginView.hidden = true;
    editorView.hidden = false;
    boot.hidden = true;
    who.textContent = user;
    setMessage(editorMessage, '', null);
    await loadContent();
  }

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const user = loginForm.elements.namedItem('user').value.trim();
    const password = loginForm.elements.namedItem('password').value;
    if (!user || !password) {
      setMessage(loginError, 'Введите логин и пароль.', 'error');
      return;
    }
    loginButton.disabled = true;
    setMessage(loginError, '', null);
    try {
      const result = await api('/api/login', { method: 'POST', body: { user, password } });
      if (result.ok && result.data && result.data.user) {
        await openEditor(result.data.user);
      } else {
        setMessage(
          loginError,
          (result.data && result.data.error) || 'Не удалось войти. Попробуйте ещё раз.',
          'error',
        );
      }
    } catch {
      setMessage(loginError, 'Нет связи с сервером админки. Попробуйте ещё раз.', 'error');
    } finally {
      loginButton.disabled = false;
    }
  });

  editorForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    saveButton.disabled = true;
    setMessage(editorMessage, 'Сохраняю…', null);
    try {
      const result = await api('/api/content', { method: 'PUT', body: collectForm() });
      if (result.ok && result.data) {
        if (result.data.content) fillForm(result.data.content);
        const suffix = result.data.rebuilt ? ' Сайт пересобран.' : '';
        setMessage(editorMessage, `Сохранено.${suffix}`, 'ok');
      } else if (result.status === 401) {
        showLogin('Сессия истекла. Войдите снова.');
      } else {
        const errors =
          result.data && Array.isArray(result.data.errors) ? result.data.errors.join(' ') : '';
        const text =
          errors ||
          (result.data && result.data.error) ||
          'Не удалось сохранить. Попробуйте ещё раз.';
        setMessage(editorMessage, text, 'error');
      }
    } catch {
      setMessage(editorMessage, 'Нет связи с сервером админки. Попробуйте ещё раз.', 'error');
    } finally {
      saveButton.disabled = false;
    }
  });

  logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;
    try {
      await api('/api/logout', { method: 'POST' });
    } catch {
      /* show login anyway */
    } finally {
      logoutButton.disabled = false;
      showLogin();
    }
  });

  async function start() {
    try {
      const result = await api('/api/me');
      if (result.ok && result.data && result.data.authenticated) {
        await openEditor(result.data.user || 'admin');
      } else if (result.ok) {
        showLogin();
      } else {
        setMessage(
          boot,
          (result.data && result.data.error) || 'Сервер админки ответил ошибкой. Обновите страницу.',
          'error',
        );
      }
    } catch {
      setMessage(boot, 'Не удалось связаться с сервером админки. Он запущен?', 'error');
    }
  }

  void start();
})();
