(function () {
  if (location.protocol === 'file:') {
    const app = document.getElementById('app') || document.createElement('div');
    app.id = 'app';
    app.replaceChildren();
    const box = document.createElement('div');
    box.className = 'load-error';
    box.textContent =
      'Double-click start-trivia.bat in this folder (browsers block question data when opened as a file).';
    app.appendChild(box);
    if (!app.parentElement) document.body.prepend(app);
    return;
  }

  function repoBase() {
    const link = document.querySelector('link[href*="site/style.css"]');
    if (link) {
      const u = new URL(link.href, location.href);
      return u.pathname.replace(/site\/style\.css(?:\?.*)?$/, '');
    }
    let p = location.pathname;
    if (!p.endsWith('/')) p = p.slice(0, p.lastIndexOf('/') + 1);
    return p;
  }

  function showLoadError(message) {
    const app = document.getElementById('app') || document.createElement('div');
    app.id = 'app';
    app.replaceChildren();
    const box = document.createElement('div');
    box.className = 'load-error';
    box.textContent = message;
    app.appendChild(box);
    if (!app.parentElement) document.body.prepend(app);
  }

  async function fetchJson(url, label) {
    let res;
    try {
      res = await fetch(url);
    } catch (err) {
      throw new Error(`${label}: network error (${err.message})`);
    }
    if (!res.ok) {
      throw new Error(`${label}: HTTP ${res.status}`);
    }
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch (err) {
      throw new Error(`${label}: invalid JSON (${err.message})`);
    }
  }

  async function loadTriviaData() {
    const base = repoBase();
    window.TRIVIA_REPO_BASE = base;
    const manifest = await fetchJson(`${base}data/categories.json`, 'data/categories.json');
    const files = manifest.files;
    if (!Array.isArray(files) || !files.length) {
      throw new Error('data/categories.json: missing or empty "files" list');
    }
    const categories = [];
    for (const file of files) {
      const name = String(file).trim();
      if (!name.endsWith('.json')) {
        throw new Error(`data/categories.json: bad entry "${file}"`);
      }
      categories.push(await fetchJson(`${base}data/categories/${name}`, `data/categories/${file}`));
    }
    if (!window.TriviaCompile?.compileCategories) {
      throw new Error('site/compile-data.js did not load');
    }
    return window.TriviaCompile.compileCategories(categories);
  }

  loadTriviaData()
    .then((data) => {
      window.TRIVIA_DATA = data;
      const kickBoot = (attempts) => {
        if (window.TRIVIA_APP_MODE === 'presenter') {
          if (typeof window.TriviaPresenterBoot === 'function') {
            window.TriviaPresenterBoot();
            return;
          }
        } else if (typeof window.TriviaHostBoot === 'function') {
          window.TriviaHostBoot();
          return;
        }
        if (attempts > 200) {
          showLoadError('Game scripts did not load.');
          return;
        }
        setTimeout(() => kickBoot(attempts + 1), 10);
      };
      kickBoot(0);
    })
    .catch((err) => {
      showLoadError(err.message || String(err));
    });
})();