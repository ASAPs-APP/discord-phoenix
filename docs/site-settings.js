// Shared ASAPs Website Settings Modal (synced across Download & Bot pages via localStorage)
(function () {
  const SETTINGS_KEY = 'asaps_site_settings_v1';
  const SESSION_KEY = 'asaps_discord_session_v1';

  const defaults = {
    xmasTheme: true,
    snowfall: true,
    splashScreen: true
  };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
      return Object.assign({}, defaults, saved || {});
    } catch {
      return Object.assign({}, defaults);
    }
  }

  function saveSettings(s) {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch {}
  }

  function applySettings(s) {
    const html = document.documentElement;
    html.classList.toggle('asaps-no-xmas', !s.xmasTheme);
    html.classList.toggle('asaps-no-snow', !s.snowfall || !s.xmasTheme);
    html.classList.toggle('asaps-no-splash', !s.splashScreen);
    if (!s.splashScreen) {
      document.body && document.body.classList.add('splash-done');
      const r1 = document.getElementById('splashRoot');
      const r2 = document.getElementById('botSplashRoot');
      if (r1) r1.style.display = 'none';
      if (r2) r2.style.display = 'none';
    }
  }

  // Inject CSS immediately so toggles apply with zero flash
  const style = document.createElement('style');
  style.textContent = `
    html.asaps-no-snow #snowCanvas { display: none !important; }
    html.asaps-no-xmas #xmasGroundCanvas,
    html.asaps-no-xmas .santa-hat,
    html.asaps-no-xmas .btn-snow,
    html.asaps-no-xmas .modal-snow,
    html.asaps-no-xmas .modal-holly,
    html.asaps-no-xmas .modal-btn-snow { display: none !important; }
    html.asaps-no-splash #splashRoot,
    html.asaps-no-splash #botSplashRoot { display: none !important; }

    .asaps-ws-overlay {
      position: fixed;
      inset: 0;
      z-index: 80;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(6, 8, 14, 0.74);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease;
    }
    .asaps-ws-overlay.open { opacity: 1; pointer-events: auto; }
    .asaps-ws-card {
      width: min(440px, 100%);
      background: linear-gradient(180deg, rgba(20, 24, 38, 0.97) 0%, rgba(13, 16, 26, 0.99) 100%);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      box-shadow: 0 28px 68px -18px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      overflow: hidden;
      transform: translateY(10px) scale(0.98);
      transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
      color: #f3f4f6;
      text-align: left;
    }
    .asaps-ws-overlay.open .asaps-ws-card { transform: translateY(0) scale(1); }
    .asaps-ws-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 18px 20px 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.065);
    }
    .asaps-ws-title { font-size: 15.5px; font-weight: 600; color: #fff; letter-spacing: -0.01em; }
    .asaps-ws-sub { font-size: 11.5px; color: #7e879c; margin-top: 2px; }
    .asaps-ws-body { padding: 14px 20px 18px; display: flex; flex-direction: column; gap: 12px; }
    .asaps-ws-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 12px 14px;
      border-radius: 13px;
      background: rgba(255, 255, 255, 0.032);
      border: 1px solid rgba(255, 255, 255, 0.06);
    }
    .asaps-ws-row-title { font-size: 13.5px; font-weight: 500; color: #eef2f7; }
    .asaps-ws-row-desc { font-size: 11.5px; color: #7e879c; margin-top: 2px; line-height: 1.4; }
    .asaps-ws-switch { position: relative; display: inline-flex; align-items: center; cursor: pointer; flex-shrink: 0; }
    .asaps-ws-switch input { position: absolute; opacity: 0; width: 0; height: 0; }
    .asaps-ws-track {
      width: 40px; height: 22px; border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.1);
      position: relative;
      transition: background 0.18s ease, border-color 0.18s ease;
    }
    .asaps-ws-thumb {
      position: absolute; top: 2px; left: 2px;
      width: 16px; height: 16px; border-radius: 50%;
      background: #e2e8f0;
      box-shadow: 0 2px 6px rgba(0,0,0,0.4);
      transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), background 0.18s ease;
    }
    .asaps-ws-switch input:checked + .asaps-ws-track { background: #5865f2; border-color: #6d78ff; }
    .asaps-ws-switch input:checked + .asaps-ws-track .asaps-ws-thumb { transform: translateX(18px); background: #fff; }
    .asaps-ws-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 13px 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.065);
      background: rgba(0, 0, 0, 0.16);
    }
    .asaps-ws-btn {
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.06);
      color: #e5e7eb;
      border-radius: 10px;
      padding: 8px 14px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .asaps-ws-btn:hover { background: rgba(255, 255, 255, 0.11); color: #fff; }
    .asaps-ws-btn-primary { background: #5865f2; border-color: rgba(255,255,255,0.14); color: #fff; font-weight: 600; }
    .asaps-ws-btn-primary:hover { background: #4752c4; }
    .asaps-ws-acct {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 14px; border-radius: 13px;
      background: rgba(88, 101, 242, 0.08);
      border: 1px solid rgba(88, 101, 242, 0.22);
    }
    .asaps-ws-acct img { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; }
    .asaps-ws-acct-name { font-size: 13px; font-weight: 600; color: #f8fafc; }
    .asaps-ws-acct-sub { font-size: 11px; color: #94a3b8; }
  `;
  document.head.appendChild(style);

  let current = loadSettings();
  applySettings(current);

  function ensureModal() {
    let overlay = document.getElementById('asapsSiteSettingsOverlay');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'asapsSiteSettingsOverlay';
    overlay.className = 'asaps-ws-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="asaps-ws-card">
        <div class="asaps-ws-head">
          <div>
            <div class="asaps-ws-title">Website Settings</div>
            <div class="asaps-ws-sub">Customize your ASAPsAPP experience</div>
          </div>
        </div>
        <div class="asaps-ws-body">
          <div id="asapsWsAcct" class="asaps-ws-acct" style="display:none">
            <img id="asapsWsAcctAv" alt="" />
            <div>
              <div id="asapsWsAcctName" class="asaps-ws-acct-name"></div>
              <div id="asapsWsAcctSub" class="asaps-ws-acct-sub"></div>
            </div>
          </div>
          <div class="asaps-ws-row">
            <div>
              <div class="asaps-ws-row-title">Christmas Theme</div>
              <div class="asaps-ws-row-desc">Show winter village, Santa sleigh &amp; snow caps</div>
            </div>
            <label class="asaps-ws-switch">
              <input id="wsOptXmas" type="checkbox" />
              <span class="asaps-ws-track"><span class="asaps-ws-thumb"></span></span>
            </label>
          </div>
          <div class="asaps-ws-row">
            <div>
              <div class="asaps-ws-row-title">Snowfall Effect</div>
              <div class="asaps-ws-row-desc">Animated falling snow particles in the background</div>
            </div>
            <label class="asaps-ws-switch">
              <input id="wsOptSnow" type="checkbox" />
              <span class="asaps-ws-track"><span class="asaps-ws-thumb"></span></span>
            </label>
          </div>
          <div class="asaps-ws-row">
            <div>
              <div class="asaps-ws-row-title">Loading Screen</div>
              <div class="asaps-ws-row-desc">Play ASAPs logo animation when opening pages</div>
            </div>
            <label class="asaps-ws-switch">
              <input id="wsOptSplash" type="checkbox" />
              <span class="asaps-ws-track"><span class="asaps-ws-thumb"></span></span>
            </label>
          </div>
        </div>
        <div class="asaps-ws-foot">
          <button id="wsResetBtn" class="asaps-ws-btn" type="button">Reset Defaults</button>
          <button id="wsCloseBtn" class="asaps-ws-btn asaps-ws-btn-primary" type="button">Done</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const optXmas = overlay.querySelector('#wsOptXmas');
    const optSnow = overlay.querySelector('#wsOptSnow');
    const optSplash = overlay.querySelector('#wsOptSplash');

    function syncInputs() {
      optXmas.checked = Boolean(current.xmasTheme);
      optSnow.checked = Boolean(current.snowfall);
      optSplash.checked = Boolean(current.splashScreen);
      try {
        const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
        const acct = overlay.querySelector('#asapsWsAcct');
        if (s && s.user) {
          acct.style.display = 'flex';
          overlay.querySelector('#asapsWsAcctAv').src = s.user.avatarUrl;
          overlay.querySelector('#asapsWsAcctName').textContent = s.user.globalName || s.user.username;
          overlay.querySelector('#asapsWsAcctSub').textContent = '@' + s.user.username + ' · Signed in with Discord';
        } else {
          acct.style.display = 'none';
        }
      } catch {}
    }

    function onChange() {
      current = {
        xmasTheme: optXmas.checked,
        snowfall: optSnow.checked,
        splashScreen: optSplash.checked
      };
      saveSettings(current);
      applySettings(current);
    }

    optXmas.addEventListener('change', onChange);
    optSnow.addEventListener('change', onChange);
    optSplash.addEventListener('change', onChange);

    overlay.querySelector('#wsResetBtn').addEventListener('click', () => {
      current = Object.assign({}, defaults);
      saveSettings(current);
      applySettings(current);
      syncInputs();
    });

    function close() { overlay.classList.remove('open'); }
    overlay.querySelector('#wsCloseBtn').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('open')) close(); });

    overlay.__syncInputs = syncInputs;
    return overlay;
  }

  window.openAsapsSiteSettings = function () {
    const overlay = ensureModal();
    if (overlay.__syncInputs) overlay.__syncInputs();
    overlay.classList.add('open');
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => applySettings(current));
  }
})();
