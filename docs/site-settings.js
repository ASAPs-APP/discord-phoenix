// Shared ASAPs Website Settings: Theme (Dark / Light / System) + Language (EN / TH)
(function () {
  const SETTINGS_KEY = 'asaps_site_settings_v2';
  const SESSION_KEY = 'asaps_discord_session_v1';

  const defaults = {
    theme: 'dark', // 'dark' | 'light' | 'system'
    lang: 'en'     // 'en' | 'th'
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

  const mqLight = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  function resolveEffectiveTheme(mode) {
    if (mode === 'light') return 'light';
    if (mode === 'system') return (mqLight && mqLight.matches) ? 'light' : 'dark';
    return 'dark';
  }

  function applyTheme(mode) {
    const eff = resolveEffectiveTheme(mode);
    document.documentElement.setAttribute('data-theme', eff);
  }

  const I18N = {
    en: {
      wsTitle: 'Website Settings',
      wsSub: 'Customize appearance and language',
      themeLabel: 'Appearance',
      themeDesc: 'Choose Light, Dark, or follow your device',
      themeDark: 'Dark',
      themeLight: 'Light',
      themeSystem: 'System',
      langLabel: 'Language',
      langDesc: 'Switch interface language across the site',
      done: 'Done',
      signedIn: 'Signed in with Discord',
      navHome: 'Home',
      navDownload: 'Download',
      navApps: 'Apps',
      navBot: 'Bot',
      navTerms: 'Terms',
      navLogin: 'Login',
      ddSettings: 'Settings',
      ddSignOut: 'Sign Out',
      termsTitle: 'Terms & Disclaimer',
      termsCancel: 'Cancel',
      termsUnderstand: 'I Understand',
      termsAccept: 'Accept & Download',
      botSubtitle: 'Automatic Discord Phoenix release alerts, slash commands, welcome banners, button roles, and private support tickets — all managed from one lightweight bot.',
      inviteBot: 'Invite Bot',
      controlPanel: 'Control Panel',
      slashCmds: 'Slash Commands',
      card1Title: 'Auto-Update Alerts',
      card1Desc: 'Automatically posts a rich release card whenever a new Discord Phoenix or ASAPs Launcher build drops.',
      card2Title: 'Instant Slash Commands',
      card2Desc: 'Share official links, check live version & SHA-256 hashes, or inspect bot status and latency in one command.',
      card3Title: 'Welcome & Button Roles',
      card3Desc: 'Greet new members with a clean ASAPs welcome embed and let them toggle roles with a single click.',
      card4Title: 'Private Support Tickets',
      card4Desc: 'Create private support channels per user with staff permissions and a one-click Close Ticket button.',
      appsBadge: '100% Free · Built by ASAPs',
      appsHeroTitle: 'ASAPs Free Apps & Tools',
      appsHeroSub: 'Explore all free Windows builds, integrity tools, and our 24/7 Discord Bot — crafted for speed, clean design, and automatic updates.',
      fAll: 'All', fWin: 'Windows Apps', fBot: 'Discord Bot', fSec: 'Security',
      tagFree: 'Free', tagDual: 'Dual App', tagOnline: '24/7 Online', tagIncluded: 'Included',
      p1Cat: 'Windows 10 / 11 (x64)',
      p1Desc: 'A fast, clean Windows 10 / 11 (x64) Discord build powered by ASAPs Launcher — designed for smooth performance, automatic updates, and verified security.',
      p1F1: 'Fast & lightweight — quick launch with low RAM usage',
      p1F2: 'Auto-Update — ASAPs Launcher updates automatically on launch',
      p1F3: 'Dual Account — supports running Discord Phoenix 2 side-by-side',
      p1F4: 'ASAPs Shield — verified SHA-256 checksums & auto-repair',
      p1F5: 'HTTPS GitHub-only downloads — blocks tampered packages',
      p1F6: '100% Free & Private — zero ads, zero telemetry',
      btnGoDownload: 'Download',
      p2Cat: 'Dual-Account Build (x64)',
      p2Desc: 'Run a second Discord account at the exact same time — completely isolated data folder, separate tray icon, and independent updates.',
      p2F1: '100% isolated profile & login session',
      p2F2: 'Runs side-by-side with main Discord Phoenix',
      p2F3: 'Own taskbar icon & dynamic tray GUID',
      btnGoDownload2: 'Download 2',
      p3Cat: '24/7 Cloud Bot + Web Panel',
      p3Desc: 'All-in-one Discord server companion managed completely from the web — login with Discord, edit settings, and sync live panels in one click.',
      p3F1: 'Welcome & Goodbye cards with HD animated GIF banners',
      p3F2: 'Button Roles, Verify / Login & Private Support Tickets',
      p3F3: 'Auto-Update version alerts & in-place panel editing',
      btnOpenBot: 'Open Bot Page',
      p4Cat: 'Integrity & Auto-Repair',
      p4Desc: 'Built-in file integrity guardian bundled with Discord Phoenix. Verifies every file against its SHA-256 manifest and repairs tampering automatically.',
      p4F1: 'Real-time integrity.sha256 manifest verification',
      p4F2: 'Strict HTTPS GitHub-only download whitelist',
      p4F3: 'Zero background telemetry or data collection',
      p4Meta: 'Bundled with Installer',
      btnGetBundle: 'Get Installer'
    },
    th: {
      wsTitle: 'ตั้งค่าเว็บไซต์',
      wsSub: 'ปรับแต่งธีมและภาษาของหน้าเว็บ',
      themeLabel: 'โหมดสีหน้าเว็บ',
      themeDesc: 'เลือกโหมดมืด สว่าง หรือปรับตามระบบเครื่อง',
      themeDark: 'มืด',
      themeLight: 'สว่าง',
      themeSystem: 'ตามระบบ',
      langLabel: 'ภาษา',
      langDesc: 'เปลี่ยนภาษาการแสดงผลทั้งเว็บไซต์',
      done: 'เสร็จสิ้น',
      signedIn: 'เข้าสู่ระบบด้วย Discord แล้ว',
      navHome: 'หน้าหลัก',
      navDownload: 'ดาวน์โหลด',
      navApps: 'แอปทั้งหมด',
      navBot: 'บอท',
      navTerms: 'ข้อตกลง',
      navLogin: 'เข้าสู่ระบบ',
      ddSettings: 'ตั้งค่า',
      ddSignOut: 'ออกจากระบบ',
      termsTitle: 'ข้อตกลงและเงื่อนไขการใช้งาน',
      termsCancel: 'ยกเลิก',
      termsUnderstand: 'เข้าใจแล้ว',
      termsAccept: 'ยอมรับและดาวน์โหลด',
      botSubtitle: 'แจ้งเตือนอัปเดต Discord Phoenix อัตโนมัติ คำสั่ง Slash การ์ดต้อนรับ ปุ่มรับยศ และระบบห้อง Ticket ส่วนตัว ครบจบในบอทเดียว',
      inviteBot: 'เชิญบอทเข้าเซิร์ฟเวอร์',
      controlPanel: 'แผงควบคุมบอท',
      slashCmds: 'คำสั่ง Slash Commands',
      card1Title: 'แจ้งเตือนอัปเดตอัตโนมัติ',
      card1Desc: 'โพสต์การ์ดแจ้งเตือนอัตโนมัติทันทีที่มี Discord Phoenix หรือ ASAPs Launcher เวอร์ชันใหม่ออก',
      card2Title: 'คำสั่ง Slash ทันใจ',
      card2Desc: 'เช็กเวอร์ชันล่าสุด ค่า SHA-256 สถานะบอท และส่งลิงก์เว็บทางการได้ในคำสั่งเดียว',
      card3Title: 'ต้อนรับและปุ่มรับยศ',
      card3Desc: 'ส่งการ์ดต้อนรับคนเข้า-ออกอัตโนมัติ พร้อมระบบปุ่มกดรับยศและยืนยันตัวตนในคลิกเดียว',
      card4Title: 'ระบบ Ticket ส่วนตัว',
      card4Desc: 'เปิดห้องสอบถามส่วนตัวสำหรับสมาชิกแต่ละคน พร้อมสิทธิ์ทีมงานและปุ่มปิดห้องในคลิกเดียว',
      appsBadge: 'แจกฟรี 100% · พัฒนาโดย ASAPs',
      appsHeroTitle: 'รวมแอปและเครื่องมือแจกฟรีจาก ASAPs',
      appsHeroSub: 'รวมทุกโปรแกรม Windows ระบบป้องกันไฟล์ และบอท Discord 24 ชม. ที่เราพัฒนาและแจกฟรี พร้อมอัปเดตอัตโนมัติ',
      fAll: 'ทั้งหมด', fWin: 'แอป Windows', fBot: 'บอท Discord', fSec: 'ความปลอดภัย',
      tagFree: 'แจกฟรี', tagDual: 'เปิด 2 จอ', tagOnline: 'ออนไลน์ 24 ชม.', tagIncluded: 'ติดมากับแอป',
      p1Cat: 'สำหรับ Windows 10 / 11 (x64)',
      p1Desc: 'Discord Phoenix สำหรับ Windows 10 / 11 (64-bit) ที่ออกแบบมาให้เบา เปิดไว ใช้งานลื่น อัปเดตอัตโนมัติ และปลอดภัยสูงสุดด้วย ASAPs Shield',
      p1F1: 'เบาและลื่นกว่าเดิม — เปิดใช้งานไว ไม่กินแรมและทรัพยากรเครื่อง',
      p1F2: 'อัปเดตอัตโนมัติ — ASAPs Launcher เช็กและอัปเดตเวอร์ชันใหม่ให้เองทุกครั้งที่เปิด',
      p1F3: 'เปิด 2 บัญชีพร้อมกันได้ — รองรับตัวเสริม Discord Phoenix 2 แยกข้อมูลอิสระ',
      p1F4: 'ปลอดภัยด้วย ASAPs Shield — ตรวจลายเซ็น SHA-256 ทุกไฟล์พร้อมซ่อมไฟล์อัตโนมัติ',
      p1F5: 'โหลดตรงผ่าน HTTPS จาก GitHub เท่านั้น — กันไฟล์ถูกดัดแปลงระหว่างทาง',
      p1F6: 'ฟรี 100% และเป็นส่วนตัว — ไม่มีโฆษณา ไม่มีค่าใช้จ่าย และไม่เก็บข้อมูลส่วนตัว',
      btnGoDownload: 'ไปหน้าดาวน์โหลด',
      p2Cat: 'เปิดบัญชีที่ 2 พร้อมกัน (x64)',
      p2Desc: 'เปิดใช้งาน Discord บัญชีที่ 2 พร้อมกันได้ทันที แยกโฟลเดอร์ข้อมูลและไอคอนทาสก์บาร์อิสระไม่ชนกับตัวหลัก',
      p2F1: 'แยกโปรไฟล์และเซสชันล็อกอินอิสระ 100%',
      p2F2: 'เปิดคู่กับ Discord Phoenix ตัวหลักได้เลย',
      p2F3: 'มีไอคอนทาสก์บาร์และระบบแจ้งเตือนแยกเฉพาะตัว',
      btnGoDownload2: 'ดาวน์โหลดตัวที่ 2',
      p3Cat: 'บอท 24 ชม. + เว็บควบคุม',
      p3Desc: 'บอทจัดการเซิร์ฟเวอร์ครบวงจร คุมทุกอย่างผ่านหน้าเว็บด้วยการล็อกอิน Discord แก้ไขแล้วอัปเดตสดในห้องทันที',
      p3F1: 'การ์ดต้อนรับ / คนออก พร้อมแบนเนอร์ GIF HD ขยับได้',
      p3F2: 'ปุ่มรับยศ, ระบบยืนยันตัวตน Verify และห้อง Ticket ส่วนตัว',
      p3F3: 'แจ้งเตือนอัปเดตอัตโนมัติและแก้การ์ดเดิมในห้องได้ทันที',
      btnOpenBot: 'เปิดหน้าบอท',
      p4Cat: 'ตรวจจับและซ่อมไฟล์อัตโนมัติ',
      p4Desc: 'ระบบเกราะป้องกันไฟล์ที่ติดมาพร้อมตัวติดตั้ง ตรวจความถูกต้องของไฟล์ด้วย SHA-256 และซ่อมแซมอัตโนมัติหากไฟล์เสียหาย',
      p4F1: 'ตรวจไฟล์เทียบกับ integrity.sha256 แบบเรียลไทม์',
      p4F2: 'ล็อกการดาวน์โหลดเฉพาะ HTTPS จาก GitHub เท่านั้น',
      p4F3: 'ไม่มีการเก็บข้อมูลหรือส่ง Telemetry ออกนอกเครื่อง',
      p4Meta: 'รวมอยู่ในตัวติดตั้งฟรี',
      btnGetBundle: 'รับตัวติดตั้งฟรี'
    },
    zh: {
      wsTitle: '网站设置',
      wsSub: '自定义外观主题与界面语言',
      themeLabel: '外观主题',
      themeDesc: '选择浅色、深色或跟随系统',
      themeDark: '深色',
      themeLight: '浅色',
      themeSystem: '跟随系统',
      langLabel: '语言',
      langDesc: '切换全站界面显示语言',
      done: '完成',
      signedIn: '已使用 Discord 登录',
      navHome: '首页',
      navDownload: '下载',
      navApps: '应用',
      navBot: '机器人',
      navTerms: '条款',
      navLogin: '登录',
      ddSettings: '设置',
      ddSignOut: '退出登录',
      termsTitle: '使用条款与免责声明',
      termsCancel: '取消',
      termsUnderstand: '我知道了',
      termsAccept: '同意并下载',
      botSubtitle: 'Discord Phoenix 自动更新通知、斜杠命令、欢迎横幅、按钮身份组和私密工单系统 — 尽在一个轻量级机器人中。',
      inviteBot: '邀请机器人',
      controlPanel: '控制面板',
      slashCmds: '斜杠命令',
      card1Title: '自动更新通知',
      card1Desc: '当 Discord Phoenix 或 ASAPs Launcher 发布新版本时，自动发送精美更新卡片。',
      card2Title: '即时斜杠命令',
      card2Desc: '一键分享官方链接、查询最新版本与 SHA-256 校验值，或查看机器人状态与延迟。',
      card3Title: '欢迎卡片与按钮身份组',
      card3Desc: '使用精美横幅自动欢迎新成员，并支持一键自助领取或移除身份组。',
      card4Title: '私密支持工单',
      card4Desc: '为每位成员创建专属私密支持频道，配备管理员权限和一键关闭工单按钮。',
      btnGoDownload: '前往下载',
      btnOpenBot: '打开机器人页面'
    }
  };

  function setText(selector, text) {
    const el = document.querySelector(selector);
    if (el) el.textContent = text;
  }

  function applyLanguage(lang) {
    const t = I18N[lang] || I18N.en;
    document.documentElement.lang = lang;

    // Navbar (works on both Download & Bot pages)
    setText('#navDownload', t.navDownload);
    setText('#navTerms', t.navTerms);
    document.querySelectorAll('.nav-links a.nav-link').forEach(a => {
      const href = a.getAttribute('href') || '';
      const p = window.location.pathname;
      if (href === 'bot/' || href === '../bot/' || (href === './' && p.includes('/bot'))) a.textContent = t.navBot;
      else if (href === 'download/' || href === '../download/' || (href === './' && p.includes('/download'))) a.textContent = t.navDownload;
      else if (href.includes('#terms')) a.textContent = t.navTerms;
      else if (href === '../' || (href === './' && !p.includes('/bot') && !p.includes('/download'))) a.textContent = t.navHome;
    });
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (k && t[k]) el.textContent = t[k];
    });
    const loginSpan = document.querySelector('#navLoginBtn span');
    if (loginSpan) loginSpan.textContent = t.navLogin;

    // User dropdown items
    const ddSetSpan = document.querySelector('#ddSettingsBtn span:last-child');
    if (ddSetSpan) ddSetSpan.textContent = t.ddSettings;
    const ddOutSpan = document.querySelector('#ddLogoutBtn span:last-child');
    if (ddOutSpan) ddOutSpan.textContent = t.ddSignOut;

    // Main page Terms modal
    setText('#termsTitle', t.termsTitle);
    const termsCancelSpan = document.querySelector('#termsCancel span');
    if (termsCancelSpan) termsCancelSpan.textContent = t.termsCancel;
    const okLabel = document.getElementById('termsOkLabel');
    if (okLabel) {
      const cancelBtn = document.getElementById('termsCancel');
      okLabel.textContent = (cancelBtn && !cancelBtn.hidden) ? t.termsAccept : t.termsUnderstand;
    }

    // Bot page showcase
    setText('.hero .subtitle', t.botSubtitle);
    setText('#inviteBtn span', t.inviteBot);
    setText('#openAdminBtn span', t.controlPanel);
    setText('.cmd-head', t.slashCmds);
    const cards = document.querySelectorAll('.grid .card');
    if (cards.length >= 4) {
      const pairs = [
        [t.card1Title, t.card1Desc],
        [t.card2Title, t.card2Desc],
        [t.card3Title, t.card3Desc],
        [t.card4Title, t.card4Desc]
      ];
      pairs.forEach(([h, p], i) => {
        const h2 = cards[i].querySelector('h2');
        const pe = cards[i].querySelector('p');
        if (h2) h2.textContent = h;
        if (pe) pe.textContent = p;
      });
    }

    // Website Settings modal text if open/mounted
    const ov = document.getElementById('asapsSiteSettingsOverlay');
    if (ov) {
      ov.querySelector('.asaps-ws-title').textContent = t.wsTitle;
      ov.querySelector('.asaps-ws-sub').textContent = t.wsSub;
      ov.querySelector('#wsLblTheme').textContent = t.themeLabel;
      ov.querySelector('#wsDescTheme').textContent = t.themeDesc;
      ov.querySelector('[data-ws-theme="dark"]').textContent = t.themeDark;
      ov.querySelector('[data-ws-theme="light"]').textContent = t.themeLight;
      ov.querySelector('[data-ws-theme="system"]').textContent = t.themeSystem;
      ov.querySelector('#wsLblLang').textContent = t.langLabel;
      ov.querySelector('#wsDescLang').textContent = t.langDesc;
      ov.querySelector('#wsCloseBtn').textContent = t.done;
      const acctSub = ov.querySelector('#asapsWsAcctSub');
      if (acctSub && acctSub.dataset.handle) {
        acctSub.textContent = acctSub.dataset.handle + ' · ' + t.signedIn;
      }
    }
  }

  // Prevent accidental link/button/image dragging & text highlight across all pages (keep inputs selectable)
  document.addEventListener('dragstart', e => {
    const t = e.target;
    if (t && t.closest && !t.closest('input, textarea')) e.preventDefault();
  });

  // Inject Light Theme overrides + Website Settings Modal CSS
  const style = document.createElement('style');
  style.textContent = `
    body { user-select: none; -webkit-user-select: none; }
    input, textarea, [contenteditable] { user-select: text; -webkit-user-select: text; }
    a, img, button, svg { -webkit-user-drag: none; }
    /* Crisp Light Mode across Download & Bot pages */
    html[data-theme="light"] {
      color-scheme: light;
      --bg: #f3f6fc;
      --text: #0f172a;
      --muted: #475569;
      --surface: rgba(15, 23, 42, 0.055);
      --surface-hover: rgba(15, 23, 42, 0.1);
      --card: rgba(255, 255, 255, 0.86);
      --border: rgba(15, 23, 42, 0.1);
    }
    html[data-theme="light"] body {
      background-color: #f3f6fc !important;
      background-image:
        radial-gradient(640px circle at 50% 18%, rgba(88, 101, 242, 0.13), transparent 70%),
        radial-gradient(900px circle at 50% 100%, rgba(56, 189, 248, 0.12), transparent 62%) !important;
      color: #0f172a !important;
    }
    html[data-theme="light"] .floating-nav,
    html[data-theme="light"] .floating-auth {
      background: rgba(255, 255, 255, 0.82) !important;
      border-color: rgba(15, 23, 42, 0.1) !important;
      box-shadow: 0 12px 32px -12px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.9) !important;
    }
    html[data-theme="light"] .nav-brand,
    html[data-theme="light"] h1,
    html[data-theme="light"] .card h2,
    html[data-theme="light"] .cmd-head,
    html[data-theme="light"] .panel-title,
    html[data-theme="light"] .section h3,
    html[data-theme="light"] .modal-title,
    html[data-theme="light"] .terms-item h3 {
      color: #0f172a !important;
    }
    html[data-theme="light"] .nav-link { color: #475569 !important; }
    html[data-theme="light"] .nav-link:hover,
    html[data-theme="light"] .nav-link.active { color: #0f172a !important; background: rgba(15, 23, 42, 0.07) !important; }
    html[data-theme="light"] .nav-user {
      background: rgba(88, 101, 242, 0.1) !important;
      border-color: rgba(88, 101, 242, 0.28) !important;
      color: #1e293b !important;
    }
    html[data-theme="light"] .nav-user:hover { background: rgba(88, 101, 242, 0.18) !important; }
    html[data-theme="light"] .pill,
    html[data-theme="light"] .card,
    html[data-theme="light"] .cmd-panel,
    html[data-theme="light"] .panel,
    html[data-theme="light"] .section,
    html[data-theme="light"] .modal-card,
    html[data-theme="light"] .user-dropdown-card {
      background: rgba(255, 255, 255, 0.92) !important;
      border-color: rgba(15, 23, 42, 0.1) !important;
      box-shadow: 0 16px 38px -14px rgba(15, 23, 42, 0.14) !important;
      color: #0f172a !important;
    }
    html[data-theme="light"] .pill { color: #334155 !important; }
    html[data-theme="light"] .subtitle,
    html[data-theme="light"] .card p,
    html[data-theme="light"] .cmd-desc,
    html[data-theme="light"] .hint,
    html[data-theme="light"] .terms-item p,
    html[data-theme="light"] .site-desc,
    html[data-theme="light"] .desc,
    html[data-theme="light"] .asaps-brand { color: #475569 !important; }
    html[data-theme="light"] .btn-secondary {
      background: rgba(15, 23, 42, 0.06) !important;
      color: #0f172a !important;
      border-color: rgba(15, 23, 42, 0.12) !important;
    }
    html[data-theme="light"] .btn-secondary:hover { background: rgba(15, 23, 42, 0.11) !important; color: #020617 !important; }
    html[data-theme="light"] .user-dd-head { border-bottom-color: rgba(15, 23, 42, 0.08) !important; }
    html[data-theme="light"] .user-dd-head-name { color: #0f172a !important; }
    html[data-theme="light"] .user-dd-head-handle { color: #64748b !important; }
    html[data-theme="light"] .user-dd-head-av::after { border-color: #ffffff !important; }
    html[data-theme="light"] .user-dd-item { color: #334155 !important; }
    html[data-theme="light"] .user-dd-item:hover { background: rgba(15, 23, 42, 0.06) !important; color: #0f172a !important; }
    html[data-theme="light"] .user-dd-ic { background: rgba(15, 23, 42, 0.05) !important; border-color: rgba(15, 23, 42, 0.08) !important; color: #475569 !important; }
    html[data-theme="light"] .user-dd-divider { background: rgba(15, 23, 42, 0.08) !important; }
    html[data-theme="light"] .user-dd-item.danger { color: #dc2626 !important; }
    html[data-theme="light"] .user-dd-item.danger .user-dd-ic { background: rgba(239, 68, 68, 0.1) !important; color: #dc2626 !important; }
    html[data-theme="light"] .field input,
    html[data-theme="light"] .field textarea,
    html[data-theme="light"] .field select,
    html[data-theme="light"] .custom-select-btn {
      background: #f8fafc !important;
      color: #0f172a !important;
      border-color: rgba(15, 23, 42, 0.14) !important;
    }
    html[data-theme="light"] .custom-select-menu {
      background: #ffffff !important;
      border-color: rgba(15, 23, 42, 0.14) !important;
    }
    html[data-theme="light"] .custom-select-opt { color: #1e293b !important; }
    html[data-theme="light"] .custom-select-opt:hover { background: rgba(88, 101, 242, 0.1) !important; }
    html[data-theme="light"] .tab { color: #475569 !important; }
    html[data-theme="light"] .tab.active { color: #0f172a !important; background: rgba(88, 101, 242, 0.14) !important; }
    html[data-theme="light"] .cmd-row { border-top-color: rgba(15, 23, 42, 0.08) !important; }
    html[data-theme="light"] .bot-avatar { background: linear-gradient(145deg, #ffffff 0%, #e8eef9 100%) !important; border-color: rgba(15, 23, 42, 0.1) !important; }
    html[data-theme="light"] .modal-cancel { background: rgba(15, 23, 42, 0.07) !important; color: #0f172a !important; }

    /* Quick Theme & Language Icon Buttons inside .floating-auth */
    .asaps-quick-btn {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      border: 1px solid transparent;
      background: transparent;
      color: #9aa4bc;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.02em;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .asaps-quick-btn.lang { width: auto; padding: 0 8px; }
    .asaps-quick-btn:hover { background: rgba(255, 255, 255, 0.09); color: #ffffff; }
    html[data-theme="light"] .asaps-quick-btn { color: #475569; }
    html[data-theme="light"] .asaps-quick-btn:hover { background: rgba(15, 23, 42, 0.08); color: #0f172a; }
    .asaps-quick-sep {
      width: 1px;
      height: 16px;
      background: rgba(255, 255, 255, 0.1);
      margin: 0 4px;
      flex-shrink: 0;
    }
    html[data-theme="light"] .asaps-quick-sep { background: rgba(15, 23, 42, 0.12); }

    /* Sleek Glass Language Dropdown Menu (matches Profile hover menu) */
    .asaps-lang-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
    }
    .asaps-lang-menu {
      position: absolute;
      top: 100%;
      right: 0;
      padding-top: 10px;
      min-width: 162px;
      opacity: 0;
      visibility: hidden;
      transform: translateY(6px) scale(0.96);
      transform-origin: top right;
      transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.2s ease;
      pointer-events: none;
      z-index: 70;
    }
    .asaps-lang-wrap:hover .asaps-lang-menu,
    .asaps-lang-wrap.open .asaps-lang-menu {
      opacity: 1;
      visibility: visible;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }
    .asaps-lang-card {
      background: linear-gradient(180deg, rgba(20, 24, 38, 0.97) 0%, rgba(13, 16, 26, 0.99) 100%);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 14px;
      padding: 5px;
      box-shadow: 0 22px 48px -12px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    html[data-theme="light"] .asaps-lang-card {
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(244, 247, 252, 0.99) 100%);
      border-color: rgba(15, 23, 42, 0.11);
      box-shadow: 0 18px 42px -12px rgba(15, 23, 42, 0.22);
    }
    .asaps-lang-opt {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 10px;
      border: none;
      border-radius: 9px;
      background: transparent;
      color: #d6dbe6;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      text-align: left;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .asaps-lang-opt:hover { background: rgba(255, 255, 255, 0.07); color: #ffffff; }
    .asaps-lang-opt.active { background: rgba(88, 101, 242, 0.2); color: #ffffff; font-weight: 600; }
    html[data-theme="light"] .asaps-lang-opt { color: #334155; }
    html[data-theme="light"] .asaps-lang-opt:hover { background: rgba(15, 23, 42, 0.06); color: #0f172a; }
    html[data-theme="light"] .asaps-lang-opt.active { background: rgba(88, 101, 242, 0.14); color: #4338ca; }
    .asaps-lang-left { display: inline-flex; align-items: center; gap: 8px; }
    .asaps-lang-code {
      font-size: 10px;
      font-weight: 700;
      padding: 2px 5px;
      border-radius: 5px;
      background: rgba(255, 255, 255, 0.07);
      color: #a5b4fc;
      letter-spacing: 0.03em;
    }
    html[data-theme="light"] .asaps-lang-code { background: rgba(99, 102, 241, 0.1); color: #4338ca; }
    .asaps-lang-check { opacity: 0; color: #818cf8; flex-shrink: 0; }
    .asaps-lang-opt.active .asaps-lang-check { opacity: 1; }

    /* Draggable iOS 26 Liquid Glass Magnifying Lens Bubble on Top Floating Navbar (all pages) */
    .floating-nav { overflow: visible !important; }
    .floating-nav .nav-links {
      position: relative;
      overflow: visible !important;
      touch-action: none;
    }
    .floating-nav .nav-links .nav-link {
      position: relative;
      z-index: 1;
    }
    .floating-nav .nav-links.has-liquid .nav-link.active {
      background: transparent !important;
      box-shadow: none !important;
    }
    .nav-liquid-pill {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      border-radius: 999px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(129, 140, 248, 0.18) 60%, rgba(56, 189, 248, 0.12) 100%);
      border: 1px solid rgba(255, 255, 255, 0.22);
      box-shadow:
        0 4px 16px -4px rgba(88, 101, 242, 0.45),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.36),
        inset 0 -1.5px 3px rgba(88, 101, 242, 0.25);
      pointer-events: none;
      z-index: 0;
      transform-origin: center center;
      transition:
        transform 0.52s cubic-bezier(0.34, 1.48, 0.64, 1),
        width 0.46s cubic-bezier(0.34, 1.38, 0.64, 1),
        background 0.2s ease,
        border-color 0.2s ease,
        box-shadow 0.24s ease;
      will-change: transform, width;
    }
    html[data-theme="light"] .nav-liquid-pill {
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(224, 231, 255, 0.72) 100%);
      border-color: rgba(99, 102, 241, 0.28);
      box-shadow: 0 4px 14px -4px rgba(99, 102, 241, 0.26), inset 0 1.5px 1px rgba(255, 255, 255, 0.95);
    }
    .floating-nav .nav-links.is-dragging { cursor: grabbing; }
    .floating-nav .nav-links.is-dragging .nav-liquid-pill {
      z-index: 12;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.03) 48%, rgba(125, 211, 252, 0.09) 100%);
      border: 1.5px solid rgba(255, 255, 255, 0.68);
      backdrop-filter: brightness(1.12) contrast(1.05);
      -webkit-backdrop-filter: brightness(1.12) contrast(1.05);
      transition: background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease !important;
      box-shadow:
        0 12px 28px -6px rgba(0, 0, 0, 0.48),
        0 0 0 1px rgba(125, 211, 252, 0.28),
        inset 0 2px 2px rgba(255, 255, 255, 0.72),
        inset 0 -2.5px 4px rgba(125, 211, 252, 0.35);
    }
    html[data-theme="light"] .floating-nav .nav-links.is-dragging .nav-liquid-pill {
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.06) 50%, rgba(191, 219, 254, 0.18) 100%);
      border-color: rgba(255, 255, 255, 0.95);
      backdrop-filter: brightness(1.06) contrast(1.04);
      -webkit-backdrop-filter: brightness(1.06) contrast(1.04);
      box-shadow:
        0 10px 24px -6px rgba(15, 23, 42, 0.18),
        0 0 0 1px rgba(99, 102, 241, 0.2),
        inset 0 2px 2px rgba(255, 255, 255, 0.96),
        inset 0 -2.5px 4px rgba(147, 197, 253, 0.45);
    }

    /* Website Settings Modal */
    .asaps-ws-overlay {
      position: fixed;
      inset: 0;
      z-index: 80;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(6, 8, 14, 0.68);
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
      box-shadow: 0 28px 68px -18px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      overflow: hidden;
      transform: translateY(10px) scale(0.98);
      transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
      color: #f3f4f6;
      text-align: left;
    }
    html[data-theme="light"] .asaps-ws-card {
      background: #ffffff;
      border-color: rgba(15, 23, 42, 0.12);
      color: #0f172a;
      box-shadow: 0 28px 68px -18px rgba(15, 23, 42, 0.25);
    }
    .asaps-ws-overlay.open .asaps-ws-card { transform: translateY(0) scale(1); }
    .asaps-ws-head {
      padding: 18px 20px 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.07);
    }
    html[data-theme="light"] .asaps-ws-head { border-bottom-color: rgba(15, 23, 42, 0.08); }
    .asaps-ws-title { font-size: 16px; font-weight: 600; color: inherit; letter-spacing: -0.01em; }
    .asaps-ws-sub { font-size: 12px; color: #7e879c; margin-top: 2px; }
    .asaps-ws-body { padding: 16px 20px 18px; display: flex; flex-direction: column; gap: 14px; }
    .asaps-ws-acct {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 13px; border-radius: 13px;
      background: rgba(88, 101, 242, 0.09);
      border: 1px solid rgba(88, 101, 242, 0.22);
    }
    .asaps-ws-acct img { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; }
    .asaps-ws-acct-name { font-size: 13px; font-weight: 600; color: inherit; }
    .asaps-ws-acct-sub { font-size: 11px; color: #94a3b8; }
    .asaps-ws-group {
      padding: 13px 14px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.032);
      border: 1px solid rgba(255, 255, 255, 0.065);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    html[data-theme="light"] .asaps-ws-group {
      background: #f8fafc;
      border-color: rgba(15, 23, 42, 0.08);
    }
    .asaps-ws-row-title { font-size: 13.5px; font-weight: 600; color: inherit; }
    .asaps-ws-row-desc { font-size: 11.5px; color: #7e879c; margin-top: 2px; }
    .asaps-ws-seg {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      padding: 4px;
      border-radius: 11px;
      background: rgba(0, 0, 0, 0.28);
      border: 1px solid rgba(255, 255, 255, 0.06);
    }
    .asaps-ws-seg.two { grid-template-columns: repeat(2, 1fr); }
    html[data-theme="light"] .asaps-ws-seg {
      background: rgba(15, 23, 42, 0.06);
      border-color: rgba(15, 23, 42, 0.08);
    }
    .asaps-ws-seg-btn {
      border: none;
      border-radius: 8px;
      padding: 8px 10px;
      background: transparent;
      color: #94a3b8;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
    }
    .asaps-ws-seg-btn:hover { color: #e2e8f0; }
    html[data-theme="light"] .asaps-ws-seg-btn { color: #475569; }
    html[data-theme="light"] .asaps-ws-seg-btn:hover { color: #0f172a; }
    .asaps-ws-seg-btn.active {
      background: #5865f2;
      color: #ffffff !important;
      font-weight: 600;
      box-shadow: 0 4px 12px -4px rgba(88, 101, 242, 0.65);
    }
    .asaps-ws-foot {
      display: flex;
      justify-content: flex-end;
      padding: 13px 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.065);
      background: rgba(0, 0, 0, 0.14);
    }
    html[data-theme="light"] .asaps-ws-foot {
      border-top-color: rgba(15, 23, 42, 0.08);
      background: #f8fafc;
    }
    .asaps-ws-btn-primary {
      border: 1px solid rgba(255,255,255,0.14);
      background: #5865f2;
      color: #fff;
      border-radius: 10px;
      padding: 8px 18px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .asaps-ws-btn-primary:hover { background: #4752c4; }

    /* Ultra-Clean Borderless UI Mode across Home, Download & Bot pages */
    .floating-nav, .floating-auth, .nav-user, .user-dropdown-card, .user-dd-ic,
    .asaps-lang-card, .asaps-ws-card, .asaps-ws-acct, .asaps-ws-seg, .asaps-ws-btn-primary,
    .stage-dock, .dock-indicator, .stage-screen, .stage-bar, .stage-nav-arrow, .stage-share-btn,
    .stage-pill, .chip, .sponsor-link, .nav-liquid-pill,
    .card, .cmd-box, .status-pill, .btn, .pill, .panel-card, .panel-section, .modal-card, .profile-card,
    .unsaved-bar, .toast, .cselect-btn, .cselect-menu, .tab {
      border-color: transparent !important;
    }
    .stage-dock.is-dragging .dock-indicator,
    .floating-nav .nav-links.is-dragging .nav-liquid-pill {
      border-color: rgba(255, 255, 255, 0.45) !important;
    }

    /* Global Smooth Motion System across Home, Download & Bot pages */
    html { scroll-behavior: smooth; }
    body {
      transition: background-color 0.38s ease, color 0.32s ease;
    }
    @keyframes asapsSmoothEnter {
      from { opacity: 0; transform: translateY(14px) scale(0.99); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    .cinema-wrap, .page, .site-footer {
      animation: asapsSmoothEnter 0.62s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .site-footer { animation-delay: 0.1s; }
    .btn, .stage-btn, .stage-share-btn, .stage-nav-arrow, .nav-link, .tab, .dock-btn, .asaps-quick-btn, .sponsor-link, .user-dd-item {
      transition:
        transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
        background 0.24s ease,
        background-color 0.24s ease,
        border-color 0.24s ease,
        box-shadow 0.26s ease,
        color 0.22s ease,
        opacity 0.22s ease;
    }
    .btn:active, .stage-btn:active, .stage-share-btn:active, .dock-btn:active, .tab:active, .asaps-quick-btn:active, .sponsor-link:active {
      transform: scale(0.965) !important;
    }
    .card, .stage-bar, .stage-dock, .cmd-box, .panel-card, .modal-card, .profile-card, .asaps-ws-card {
      transition:
        transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
        opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1),
        background 0.32s ease,
        background-color 0.32s ease,
        border-color 0.28s ease,
        box-shadow 0.32s ease;
    }
    .card:hover { transform: translateY(-3px); }
    .panel-overlay, .modal-overlay, .profile-overlay, .asaps-ws-overlay {
      transition: opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }
    .panel-overlay:not(.open) .panel-card,
    .profile-overlay:not(.open) .profile-card,
    .asaps-ws-overlay:not(.open) .asaps-ws-card {
      transform: translateY(10px) scale(0.97);
    }
    .panel-overlay.open .panel-card,
    .profile-overlay.open .profile-card,
    .asaps-ws-overlay.open .asaps-ws-card {
      transform: translateY(0) scale(1);
    }
    @media (prefers-reduced-motion: reduce) {
      .cinema-wrap, .page, .site-footer { animation: none !important; }
    }

    /* Fluid Responsive Layout: Smoothly animate navbar & profile pill collapse on resize */
    .floating-nav, .floating-auth, .nav-user, .nav-link, .asaps-quick-btn {
      transition:
        width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
        padding 0.34s cubic-bezier(0.22, 1, 0.36, 1),
        gap 0.34s cubic-bezier(0.22, 1, 0.36, 1),
        top 0.36s cubic-bezier(0.22, 1, 0.36, 1),
        right 0.36s cubic-bezier(0.22, 1, 0.36, 1),
        background 0.18s ease,
        border-color 0.18s ease,
        color 0.18s ease;
    }
    .nav-user span, .nav-brand span, .asaps-quick-btn[data-asaps-lang] span {
      display: inline-block !important;
      max-width: 180px;
      opacity: 1;
      overflow: hidden;
      white-space: nowrap;
      vertical-align: middle;
      transition:
        max-width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
        opacity 0.24s ease,
        margin 0.36s cubic-bezier(0.22, 1, 0.36, 1);
    }
    @media (max-width: 1160px) {
      .nav-user span { max-width: 0 !important; opacity: 0 !important; margin: 0 !important; }
      .nav-user { gap: 0 !important; padding: 6px !important; }
      .nav-user.logged { gap: 0 !important; padding: 3px !important; }
      .nav-user img { width: 24px !important; height: 24px !important; }
      .asaps-quick-btn[data-asaps-lang] span { max-width: 0 !important; opacity: 0 !important; margin: 0 !important; }
      .asaps-quick-btn[data-asaps-lang] { gap: 0 !important; }
    }
    @media (max-width: 820px) {
      .floating-nav {
        padding: 0 6px 0 12px !important;
        gap: 6px !important;
      }
      .nav-link { padding: 0 9px !important; font-size: 12px !important; }
      .floating-auth { right: 12px !important; padding: 4px !important; gap: 3px !important; }
      .asaps-quick-btn { width: 28px !important; height: 28px !important; padding: 0 !important; justify-content: center !important; }
    }
    @media (max-width: 640px) {
      html, body { overflow-x: hidden; }
      .nav-brand span { max-width: 0 !important; opacity: 0 !important; margin: 0 !important; }
      .nav-brand { gap: 0 !important; }
      .floating-nav {
        top: 12px !important;
        height: 44px !important;
        padding: 0 6px 0 10px !important;
      }
      .nav-link { height: 29px !important; padding: 0 8px !important; font-size: 11.5px !important; }
    }
    @media (max-width: 520px) {
      body { padding-top: 112px !important; padding-left: 14px !important; padding-right: 14px !important; }
      .floating-nav {
        top: 10px !important;
        left: 50% !important;
        width: calc(100vw - 20px) !important;
        justify-content: space-between !important;
      }
      .floating-auth {
        top: 60px !important;
        right: 10px !important;
      }
      .user-dropdown { right: 0 !important; min-width: 210px !important; }
    }
  `;
  document.head.appendChild(style);

  let current = loadSettings();
  applyTheme(current.theme);
  if (mqLight && typeof mqLight.addEventListener === 'function') {
    mqLight.addEventListener('change', () => {
      if (current.theme === 'system') applyTheme('system');
    });
  }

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
          <div class="asaps-ws-title">Website Settings</div>
          <div class="asaps-ws-sub">Customize appearance and language</div>
        </div>
        <div class="asaps-ws-body">
          <div id="asapsWsAcct" class="asaps-ws-acct" style="display:none">
            <img id="asapsWsAcctAv" alt="" />
            <div>
              <div id="asapsWsAcctName" class="asaps-ws-acct-name"></div>
              <div id="asapsWsAcctSub" class="asaps-ws-acct-sub"></div>
            </div>
          </div>
          <div class="asaps-ws-group">
            <div>
              <div id="wsLblTheme" class="asaps-ws-row-title">Appearance</div>
              <div id="wsDescTheme" class="asaps-ws-row-desc">Choose Light, Dark, or follow your device</div>
            </div>
            <div class="asaps-ws-seg" role="radiogroup">
              <button type="button" class="asaps-ws-seg-btn" data-ws-theme="dark">Dark</button>
              <button type="button" class="asaps-ws-seg-btn" data-ws-theme="light">Light</button>
              <button type="button" class="asaps-ws-seg-btn" data-ws-theme="system">System</button>
            </div>
          </div>
          <div class="asaps-ws-group">
            <div>
              <div id="wsLblLang" class="asaps-ws-row-title">Language</div>
              <div id="wsDescLang" class="asaps-ws-row-desc">Switch interface language across the site</div>
            </div>
            <div class="asaps-ws-seg" role="radiogroup">
              <button type="button" class="asaps-ws-seg-btn" data-ws-lang="en">English</button>
              <button type="button" class="asaps-ws-seg-btn" data-ws-lang="th">ภาษาไทย</button>
              <button type="button" class="asaps-ws-seg-btn" data-ws-lang="zh">中文</button>
            </div>
          </div>
        </div>
        <div class="asaps-ws-foot">
          <button id="wsCloseBtn" class="asaps-ws-btn-primary" type="button">Done</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    function syncUI() {
      overlay.querySelectorAll('[data-ws-theme]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.wsTheme === current.theme);
      });
      overlay.querySelectorAll('[data-ws-lang]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.wsLang === current.lang);
      });
      try {
        const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
        const acct = overlay.querySelector('#asapsWsAcct');
        if (s && s.user) {
          acct.style.display = 'flex';
          overlay.querySelector('#asapsWsAcctAv').src = s.user.avatarUrl;
          overlay.querySelector('#asapsWsAcctName').textContent = s.user.globalName || s.user.username;
          const sub = overlay.querySelector('#asapsWsAcctSub');
          sub.dataset.handle = '@' + s.user.username;
        } else {
          acct.style.display = 'none';
        }
      } catch {}
      applyLanguage(current.lang);
      syncQuickButtons();
    }

    overlay.querySelectorAll('[data-ws-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        current.theme = btn.dataset.wsTheme;
        saveSettings(current);
        applyTheme(current.theme);
        syncUI();
      });
    });

    overlay.querySelectorAll('[data-ws-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        current.lang = btn.dataset.wsLang;
        saveSettings(current);
        applyLanguage(current.lang);
        syncUI();
      });
    });

    function close() { overlay.classList.remove('open'); }
    overlay.querySelector('#wsCloseBtn').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('open')) close(); });

    overlay.__syncUI = syncUI;
    return overlay;
  }

  window.openAsapsSiteSettings = function () {
    const overlay = ensureModal();
    if (overlay.__syncUI) overlay.__syncUI();
    overlay.classList.add('open');
  };

  const ICON_SUN = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
  const ICON_MOON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  const ICON_GLOBE = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>';

  function syncQuickButtons() {
    const tBtn = document.getElementById('asapsQuickThemeBtn');
    const lBtn = document.getElementById('asapsQuickLangBtn');
    if (tBtn) {
      const eff = resolveEffectiveTheme(current.theme);
      tBtn.innerHTML = eff === 'light' ? ICON_MOON : ICON_SUN;
      tBtn.title = eff === 'light' ? 'Switch to Dark mode' : 'Switch to Light mode';
    }
    if (lBtn) {
      const code = current.lang === 'th' ? 'TH' : (current.lang === 'zh' ? '中文' : 'EN');
      lBtn.innerHTML = ICON_GLOBE + '<span>' + code + '</span>';
      lBtn.title = 'Language';
    }
    document.querySelectorAll('.asaps-lang-opt').forEach(opt => {
      opt.classList.toggle('active', opt.dataset.langOpt === current.lang);
    });
  }

  function mountQuickControls() {
    const authBox = document.querySelector('.floating-auth');
    if (!authBox || document.getElementById('asapsQuickThemeBtn')) return;

    const themeBtn = document.createElement('button');
    themeBtn.id = 'asapsQuickThemeBtn';
    themeBtn.type = 'button';
    themeBtn.className = 'asaps-quick-btn';

    const langWrap = document.createElement('div');
    langWrap.className = 'asaps-lang-wrap';

    const langBtn = document.createElement('button');
    langBtn.id = 'asapsQuickLangBtn';
    langBtn.type = 'button';
    langBtn.className = 'asaps-quick-btn lang';
    langBtn.setAttribute('data-asaps-lang', '1');
    langBtn.setAttribute('aria-haspopup', 'menu');

    const langMenu = document.createElement('div');
    langMenu.className = 'asaps-lang-menu';
    langMenu.setAttribute('role', 'menu');
    const checkSvg = '<svg class="asaps-lang-check" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
    langMenu.innerHTML = `
      <div class="asaps-lang-card">
        <button type="button" class="asaps-lang-opt" data-lang-opt="en" role="menuitem"><span class="asaps-lang-left"><span class="asaps-lang-code">EN</span><span>English</span></span>${checkSvg}</button>
        <button type="button" class="asaps-lang-opt" data-lang-opt="th" role="menuitem"><span class="asaps-lang-left"><span class="asaps-lang-code">TH</span><span>ภาษาไทย</span></span>${checkSvg}</button>
        <button type="button" class="asaps-lang-opt" data-lang-opt="zh" role="menuitem"><span class="asaps-lang-left"><span class="asaps-lang-code">ZH</span><span>中文</span></span>${checkSvg}</button>
      </div>
    `;
    langWrap.appendChild(langBtn);
    langWrap.appendChild(langMenu);

    const sep = document.createElement('span');
    sep.className = 'asaps-quick-sep';
    sep.setAttribute('aria-hidden', 'true');

    authBox.insertBefore(sep, authBox.firstChild);
    authBox.insertBefore(langWrap, sep);
    authBox.insertBefore(themeBtn, langWrap);

    themeBtn.addEventListener('click', () => {
      const eff = resolveEffectiveTheme(current.theme);
      current.theme = eff === 'light' ? 'dark' : 'light';
      saveSettings(current);
      applyTheme(current.theme);
      syncQuickButtons();
      const ov = document.getElementById('asapsSiteSettingsOverlay');
      if (ov && ov.__syncUI) ov.__syncUI();
    });

    langBtn.addEventListener('click', e => {
      e.stopPropagation();
      langWrap.classList.toggle('open');
    });
    document.addEventListener('click', e => {
      if (!langWrap.contains(e.target)) langWrap.classList.remove('open');
    });
    langMenu.querySelectorAll('.asaps-lang-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        current.lang = opt.dataset.langOpt;
        saveSettings(current);
        applyLanguage(current.lang);
        syncQuickButtons();
        langWrap.classList.remove('open');
        const ov = document.getElementById('asapsSiteSettingsOverlay');
        if (ov && ov.__syncUI) ov.__syncUI();
      });
    });

    syncQuickButtons();
  }

  function mountLiquidNavbar() {
    const navLinks = document.querySelector('.floating-nav .nav-links');
    if (!navLinks || navLinks.querySelector('.nav-liquid-pill')) return;
    const items = Array.from(navLinks.querySelectorAll('.nav-link'));
    if (items.length < 2) return;

    const pill = document.createElement('div');
    pill.className = 'nav-liquid-pill';
    pill.setAttribute('aria-hidden', 'true');
    navLinks.insertBefore(pill, navLinks.firstChild);
    navLinks.classList.add('has-liquid');

    function getActiveItem() {
      return navLinks.querySelector('.nav-link.active') || items[0];
    }

    function snapTo(el) {
      if (!el) return;
      pill.style.width = el.offsetWidth + 'px';
      pill.style.transform = `translate3d(${el.offsetLeft}px, 0, 0) scale(1, 1)`;
    }

    let dragging = false;
    let moved = false;
    let startX = 0;
    let curX = 0, tgtX = 0;
    let curW = 64, tgtW = 64;
    let curSx = 1, curSy = 1;
    let rafId = 0;

    function closestItem(relX) {
      let best = items[0];
      let bestD = Infinity;
      for (const it of items) {
        const c = it.offsetLeft + it.offsetWidth / 2;
        const d = Math.abs(relX - c);
        if (d < bestD) { bestD = d; best = it; }
      }
      return best;
    }

    function tickNav() {
      if (!dragging || !moved) { rafId = 0; return; }
      const dx = tgtX - curX;
      curX += dx * 0.28;
      curW += (tgtW - curW) * 0.22;
      const velStretch = Math.min(0.22, Math.abs(dx) * 0.006);
      curSx += ((1.18 + velStretch) - curSx) * 0.24;
      curSy += ((1.48 - velStretch * 0.35) - curSy) * 0.24;
      pill.style.width = curW.toFixed(1) + 'px';
      pill.style.transform = `translate3d(${curX.toFixed(2)}px, 0, 0) scale(${curSx.toFixed(3)}, ${curSy.toFixed(3)})`;
      rafId = requestAnimationFrame(tickNav);
    }

    navLinks.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      const active = getActiveItem();
      curX = active ? active.offsetLeft : 0;
      curW = active ? active.offsetWidth : 64;
      tgtX = curX; tgtW = curW;
      curSx = 1; curSy = 1;
    });

    navLinks.addEventListener('pointermove', e => {
      if (!dragging) return;
      if (!moved && Math.abs(e.clientX - startX) > 6) {
        moved = true;
        navLinks.classList.add('is-dragging');
        try { navLinks.setPointerCapture(e.pointerId); } catch {}
        if (!rafId) rafId = requestAnimationFrame(tickNav);
      }
      if (!moved) return;

      const rect = navLinks.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const hovered = closestItem(relX);
      tgtW = hovered.offsetWidth;
      const rawLeft = relX - tgtW / 2;
      const maxL = rect.width - tgtW;
      if (rawLeft < 0) tgtX = -Math.min(24, -rawLeft * 0.32);
      else if (rawLeft > maxL) tgtX = maxL + Math.min(24, (rawLeft - maxL) * 0.32);
      else tgtX = rawLeft;
    });

    function finishDrag(e) {
      if (!dragging) return;
      const wasDrag = moved;
      dragging = false;
      moved = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      navLinks.classList.remove('is-dragging');
      if (wasDrag) {
        try { navLinks.releasePointerCapture(e.pointerId); } catch {}
        const rect = navLinks.getBoundingClientRect();
        const target = closestItem(e.clientX - rect.left);
        snapTo(target);
        if (target && !target.classList.contains('active')) {
          setTimeout(() => target.click(), 160);
        }
      }
    }

    navLinks.addEventListener('pointerup', finishDrag);
    navLinks.addEventListener('pointercancel', () => {
      dragging = false;
      navLinks.classList.remove('is-dragging');
      snapTo(getActiveItem());
    });

    // Keep liquid pill synced on language switch, resize, or active class change
    window.addEventListener('resize', () => snapTo(getActiveItem()));
    new MutationObserver(() => requestAnimationFrame(() => snapTo(getActiveItem())))
      .observe(navLinks, { subtree: true, attributes: true, attributeFilter: ['class'], characterData: true, childList: true });
    requestAnimationFrame(() => snapTo(getActiveItem()));
    setTimeout(() => snapTo(getActiveItem()), 260);
  }

  function initOnReady() {
    mountQuickControls();
    applyLanguage(current.lang);
    syncQuickButtons();
    mountLiquidNavbar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initOnReady);
  } else {
    initOnReady();
  }
})();
