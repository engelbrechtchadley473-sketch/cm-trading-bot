const app = document.getElementById("app");
const WHATSAPP = "27671755250";

const state = {
  screen: "login",
  role: "customer",
  activeTab: "bot",
  botRunning: false,
  accounts: JSON.parse(localStorage.getItem("cmAccounts") || "[]"),
  owner: JSON.parse(localStorage.getItem("cmOwner") || "null") || {
    username: "CHADLEY",
    password: "1234"
  },
  strategy: JSON.parse(localStorage.getItem("cmStrategy") || "null") || {
    name: "CM Balanced",
    pairs: "EURUSD, GBPUSD, XAUUSD",
    timeframe: "H1",
    stopLoss: 20,
    takeProfit: 40,
    entryMode: "Trend",
    newsFilter: true,
    signalThreshold: 70
  },
  settings: JSON.parse(localStorage.getItem("cmSettings") || "null") || {
    risk: 1.5,
    maxTrades: 3,
    dailyLoss: 2,
    spikePause: true
  }
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function addTradingDays(start, count) {
  let date = new Date(start);
  let added = 0;
  while (added < count) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) added++;
  }
  return date;
}

function tradingDaysLeft(startDate) {
  const today = new Date();
  const end = addTradingDays(startDate, 7);
  let days = 0;
  const cursor = new Date(today);
  while (cursor <= end) {
    if (cursor.getDay() !== 0 && cursor.getDay() !== 6) days++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return Math.max(0, days);
}

function brand() {
  return `<div class="brand-mark"><div class="brand-icon"><span>CM</span></div><span>TRADING BOT</span></div>`;
}

function loginScreen(owner = false) {
  app.innerHTML = `
    <main class="login-shell">
      <section class="login-brand">
        ${brand()}
        <div class="hero-copy">
          <div class="eyebrow">Precision automated trading</div>
          <h1>Trade with <em>discipline.</em></h1>
          <p>CM Trading Bot is built to execute with control, consistency and 24-hour market awareness.</p>
        </div>
        <div></div>
      </section>
      <section class="login-panel">
        <form class="login-card" id="loginForm">
          <h2>${owner ? "Owner access" : "Welcome back"}</h2>
          <p>${owner ? "Enter your secure owner PIN" : "Sign in to manage your trading bot"}</p>
          ${owner ? `
            <div class="field"><label>Owner username</label><input id="ownerUsername" autocomplete="username" value="CHADLEY" required /></div>
            <div class="field"><label>Owner password</label><input id="ownerPassword" type="password" autocomplete="current-password" placeholder="Enter password" required /></div>
          ` : `
            <div class="field"><label>Username</label><input id="username" autocomplete="username" placeholder="Enter username" required /></div>
            <div class="field"><label>Password</label><input id="password" type="password" autocomplete="current-password" placeholder="Enter password" required /></div>
          `}
          <div class="error" id="loginError"></div>
          <button class="primary-btn" type="submit">${owner ? "Unlock owner panel" : "Sign in"}</button>
          ${owner ? `<button class="owner-login" type="button" id="customerLogin">← Back to <span>Customer login</span></button>` : `<button class="owner-login" type="button" id="ownerLogin">Owner <span>login</span></button>`}
        </form>
      </section>
    </main>`;

  document.getElementById(owner ? "customerLogin" : "ownerLogin")?.addEventListener("click", () => loginScreen(!owner));
  document.getElementById("loginForm").addEventListener("submit", event => {
    event.preventDefault();
    if (owner) {
      const username = document.getElementById("ownerUsername").value.trim();
      const password = document.getElementById("ownerPassword").value;
      if (username === state.owner.username && password === state.owner.password) {
        state.screen = "app";
        state.role = "owner";
        state.activeTab = "owner";
        renderApp();
      } else {
        document.getElementById("loginError").textContent = "Incorrect owner login or password.";
      }
      return;
    }
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const account = state.accounts.find(item =>
      item.username === username && item.password === password
    );
    if (account) {
      state.screen = "app";
      state.role = "customer";
      state.activeTab = "bot";
      renderApp();
    } else {
      document.getElementById("loginError").textContent =
        "Invalid username or password.";
    }
  });
}

function navItem(id, icon, label) {
  return `<button class="nav-btn ${state.activeTab === id ? "active" : ""}" data-tab="${id}"><span class="nav-icon">${icon}</span><span>${label}</span></button>`;
}

function renderApp() {
  const roleName = state.role === "owner" ? "Owner Account" : "Chadley Customer";
  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-brand"><div class="brand-icon"><span>CM</span></div><span>CM BOT</span></div>
        <nav class="sidebar-nav">
          ${navItem("bot", "◈", "Bot")}
          ${navItem("settings", "⚙", "Settings")}
          ${navItem("founder", "◉", "About Founder")}
          ${state.role === "owner" ? navItem("owner", "▣", "Owner") : ""}
        </nav>
        <div class="sidebar-bottom">
          <div class="user-chip"><div class="avatar">${state.role === "owner" ? "O" : "C"}</div><div><strong>${roleName}</strong><small>${state.role === "owner" ? "Administrator" : "Premium plan"}</small></div></div>
        </div>
      </aside>
      <main class="main" id="mainView"></main>
    </div>`;

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
      state.activeTab = button.dataset.tab;
      renderApp();
    });
  });

  const view = document.getElementById("mainView");
  if (state.activeTab === "bot") renderBot(view);
  if (state.activeTab === "settings") renderSettings(view);
  if (state.activeTab === "founder") renderFounder(view);
  if (state.activeTab === "owner") renderOwner(view);
}

function renderBot(view) {
  view.innerHTML = `
    <header class="topbar">
      <div><div class="eyebrow">Trading dashboard</div><h1>Bot Control</h1></div>
      <div class="status-pill"><span class="status-dot"></span> MT5 Connected</div>
    </header>
    <div class="grid grid-4" style="margin-bottom:16px">
      <div class="card metric"><div class="metric-label">Account balance</div><div class="metric-value">$12,840.52</div><div class="metric-change">↑ 2.84% today</div></div>
      <div class="card metric"><div class="metric-label">Today's profit</div><div class="metric-value gold">+$186.40</div><div class="metric-change">4 winning trades</div></div>
      <div class="card metric"><div class="metric-label">Active trades</div><div class="metric-value">3 / ${state.settings.maxTrades}</div><div class="metric-change">Within limit</div></div>
      <div class="card metric"><div class="metric-label">Check period</div><div class="metric-value">${tradingDaysLeft(new Date())} days</div><div class="metric-change">Weekends excluded</div></div>
    </div>
    <div class="grid grid-2">
      <div class="card">
        <div class="card-header"><h3>MT5 Connection</h3><button class="secondary-btn" id="connectBtn" style="min-height:34px">Reconnect</button></div>
        <div class="card-body">
          <div class="field"><label>MT5 Login</label><input id="mt5Login" placeholder="Account number" /></div>
          <div class="field"><label>MT5 Password</label><input id="mt5Password" type="password" placeholder="Trading password" /></div>
          <div class="field"><label>Broker server</label><input id="mt5Server" placeholder="Example: MetaQuotes-Demo" /></div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Bot status</h3><span class="eyebrow">Live</span></div>
        <div class="card-body" style="height:calc(100% - 58px);display:flex;align-items:center">
          <div class="bot-status" style="width:100%">
            <div class="bot-status-main"><div class="bot-ring">◈</div><div><h2 id="botState">${state.botRunning ? "Bot running" : "Bot stopped"}</h2><p id="botSub">${escapeHtml(state.strategy.name)} · ${escapeHtml(state.strategy.entryMode)} · ${escapeHtml(state.strategy.timeframe)}</p></div></div>
            <button class="trade-toggle ${state.botRunning ? "" : "off"}" id="toggleBot" aria-label="Toggle bot"><span></span></button>
          </div>
        </div>
      </div>
      <div class="card" style="grid-column:span 1">
        <div class="card-header"><h3>Balance overview</h3><small class="eyebrow">7D</small></div>
        <div class="chart" id="chart"></div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Recent logs</h3><button class="secondary-btn" style="min-height:34px">View all</button></div>
        <div class="card-body">
          ${[
            ["09:42", "EURUSD buy order opened", "SUCCESS"],
            ["09:31", "Volatility filter passed", "INFO"],
            ["09:18", "Risk check completed", "SUCCESS"],
            ["08:55", "Session scan started", "INFO"]
          ].map(row => `<div class="log-row"><span class="log-time">${row[0]}</span><span>${row[1]}</span><span class="log-tag">${row[2]}</span></div>`).join("")}
        </div>
      </div>
    </div>`;

  const bars = [36, 48, 42, 70, 62, 88, 78, 96, 84, 112, 104, 128];
  document.getElementById("chart").innerHTML = bars.map(height => `<div class="chart-bar" style="height:${height}px"></div>`).join("");
  document.getElementById("toggleBot").addEventListener("click", event => {
    state.botRunning = !state.botRunning;
    event.currentTarget.classList.toggle("off", !state.botRunning);
    document.getElementById("botState").textContent = state.botRunning ? "Bot running" : "Bot stopped";
    document.getElementById("botSub").textContent = state.botRunning ? "Monitoring markets" : "Ready to start";
  });
  document.getElementById("connectBtn").addEventListener("click", event => {
    event.currentTarget.textContent = "Connected";
  });
}

function renderSettings(view) {
  view.innerHTML = `
    <header class="topbar"><div><div class="eyebrow">Configuration</div><h1>Settings</h1></div></header>
    <div class="grid settings-grid">
      <div class="card">
        <div class="card-header"><h3>Trading risk</h3></div>
        <div class="card-body">
          <div class="field range-row"><label>Risk per trade</label><input id="risk" type="number" min="0.1" max="100" step="0.1" value="${state.settings.risk}" /></div>
          <div class="field range-row"><label>Maximum trades</label><input id="maxTrades" type="number" min="1" max="50" value="${state.settings.maxTrades}" /></div>
          <div class="field range-row"><label>Daily loss limit (%)</label><input id="dailyLoss" type="number" min="0.1" max="100" step="0.1" value="${state.settings.dailyLoss}" /></div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Protection</h3></div>
        <div class="card-body">
          <div class="switch-row"><div><strong>Spike pause</strong><div style="color:var(--muted);font-size:12px;margin-top:4px">Pause trading during abnormal volatility</div></div><button class="toggle ${state.settings.spikePause ? "on" : ""}" id="spikeToggle"><span></span></button></div>
        </div>
      </div>
    </div>
    <button class="primary-btn" id="saveSettings" style="width:160px;margin-top:16px">Save settings</button>`;

  document.getElementById("spikeToggle").addEventListener("click", event => event.currentTarget.classList.toggle("on"));
  document.getElementById("saveSettings").addEventListener("click", event => {
    state.settings = {
      risk: Number(document.getElementById("risk").value),
      maxTrades: Number(document.getElementById("maxTrades").value),
      dailyLoss: Number(document.getElementById("dailyLoss").value),
      spikePause: document.getElementById("spikeToggle").classList.contains("on")
    };
    localStorage.setItem("cmSettings", JSON.stringify(state.settings));
    event.currentTarget.textContent = "Saved";
  });
}

function renderFounder(view) {
  view.innerHTML = `
    <header class="topbar"><div><div class="eyebrow">Leadership</div><h1>About Founder</h1></div></header>
    <div class="founder-layout">
      <div class="founder-photo"><div><div class="avatar" style="margin:auto">CE</div><p style="margin-top:14px;color:var(--muted)">Founder Photo</p></div></div>
      <div class="card founder-content">
        <div class="eyebrow">Founder & CEO</div>
        <h2>Chadley Deano Engelbrecht</h2>
        <h3>Owner, Founder & CEO of CM Trading Bot</h3>
        <p>Chadley Deano Engelbrecht is the owner, founder and CEO of CM Trading Bot and its creator. With a focused vision for disciplined automation, modern risk management and accessible trading technology, Chadley leads the development of a platform designed to serve traders with clarity and control.</p>
        <p>CM Trading Bot reflects a commitment to performance, transparency and professional trading standards.</p>
        <a class="primary-btn" style="display:inline-grid;place-items:center;width:190px;text-decoration:none" href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener">Contact on WhatsApp</a>
        <div class="copyright">© ${new Date().getFullYear()} CM Trading Bot. Founded and created by Chadley Deano Engelbrecht. All rights reserved.</div>
      </div>
    </div>`;
}

function renderOwner(view) {
  view.innerHTML = `
    <header class="topbar"><div><div class="eyebrow">Administrator</div><h1>Owner Panel</h1></div><button class="secondary-btn" id="logoutOwner">Log out</button></header>
    <div class="grid grid-2" style="margin-bottom:16px">
      <div class="card">
        <div class="card-header"><h3>Bot strategy</h3><span class="eyebrow">Owner control</span></div>
        <div class="card-body">
          <div class="grid grid-2">
            <div class="field"><label>Strategy name</label><input id="strategyName" value="${escapeHtml(state.strategy.name)}" /></div>
            <div class="field"><label>Entry mode</label><select id="entryMode">
              ${["Trend", "Breakout", "Scalping", "Mean Reversion"].map(mode => `<option ${state.strategy.entryMode === mode ? "selected" : ""}>${mode}</option>`).join("")}
            </select></div>
            <div class="field"><label>Trading pairs</label><input id="strategyPairs" value="${escapeHtml(state.strategy.pairs)}" /></div>
            <div class="field"><label>Timeframe</label><select id="strategyTimeframe">
              ${["M5", "M15", "M30", "H1", "H4", "D1"].map(timeframe => `<option ${state.strategy.timeframe === timeframe ? "selected" : ""}>${timeframe}</option>`).join("")}
            </select></div>
            <div class="field"><label>Stop loss (pips)</label><input id="stopLoss" type="number" min="1" value="${state.strategy.stopLoss}" /></div>
            <div class="field"><label>Take profit (pips)</label><input id="takeProfit" type="number" min="1" value="${state.strategy.takeProfit}" /></div>
            <div class="field"><label>Signal threshold (%)</label><input id="signalThreshold" type="number" min="1" max="100" value="${state.strategy.signalThreshold}" /></div>
          </div>
          <div class="switch-row"><div><strong>News filter</strong><div style="color:var(--muted);font-size:12px;margin-top:4px">Pause entries around high-impact news</div></div><button class="toggle ${state.strategy.newsFilter ? "on" : ""}" id="newsFilter"><span></span></button></div>
          <button class="primary-btn" id="saveStrategy" style="margin-top:14px">Save strategy</button>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Owner login</h3></div>
        <div class="card-body">
          <div class="field"><label>Owner username</label><input id="ownerNewUsername" value="${escapeHtml(state.owner.username)}" autocomplete="username" /></div>
          <div class="field"><label>Owner password</label><input id="ownerNewPassword" type="password" value="${escapeHtml(state.owner.password)}" autocomplete="new-password" /></div>
          <button class="primary-btn" id="saveOwnerLogin">Update owner login</button>
        </div>
      </div>
    </div>
    <div class="grid grid-2" style="margin-bottom:16px">
      <div class="card payment-box">
        <div class="card-header"><h3>Customer payment details</h3></div>
        <div class="card-body">
          <div class="payment-grid">
            <div class="payment-detail"><small>Payment method</small><strong>EFT / Capitec</strong></div>
            <div class="payment-detail"><small>Proof of payment</small><strong>Send on WhatsApp</strong></div>
          </div>
          <a class="secondary-btn" style="display:grid;place-items:center;width:100%;text-decoration:none;margin-top:12px" href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener">Open WhatsApp</a>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Create customer account</h3></div>
        <div class="card-body">
          <div class="grid grid-2">
            <div class="field"><label>Username</label><input id="newUsername" placeholder="Customer username" /></div>
            <div class="field"><label>Password</label><input id="newPassword" type="text" placeholder="Temporary password" /></div>
          </div>
          <button class="primary-btn" id="createAccount">Create account</button>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><h3>Customer accounts</h3><span class="eyebrow">${state.accounts.length} accounts</span></div>
      <div class="card-body" style="padding:0 12px">
        <table class="owner-table">
          <thead><tr><th>Username</th><th>Password</th><th>Created</th><th>Status</th><th></th></tr></thead>
          <tbody id="accountRows">${state.accounts.length ? state.accounts.map((account, index) => `
            <tr><td>${escapeHtml(account.username)}</td><td>${escapeHtml(account.password)}</td><td>${escapeHtml(account.created)}</td><td><span class="log-tag">ACTIVE</span></td><td><button class="danger-btn remove-account" data-index="${index}" style="min-height:34px">Remove</button></td></tr>`).join("") : `<tr><td colspan="5" style="color:var(--muted);text-align:center;padding:30px">No customer accounts created yet</td></tr>`}</tbody>
        </table>
      </div>
    </div>`;

  document.getElementById("logoutOwner").addEventListener("click", () => loginScreen(true));
  document.getElementById("newsFilter").addEventListener("click", event =>
    event.currentTarget.classList.toggle("on")
  );
  document.getElementById("saveStrategy").addEventListener("click", event => {
    state.strategy = {
      name: document.getElementById("strategyName").value.trim() || "CM Balanced",
      pairs: document.getElementById("strategyPairs").value.trim(),
      timeframe: document.getElementById("strategyTimeframe").value,
      stopLoss: Number(document.getElementById("stopLoss").value),
      takeProfit: Number(document.getElementById("takeProfit").value),
      entryMode: document.getElementById("entryMode").value,
      newsFilter: document.getElementById("newsFilter").classList.contains("on"),
      signalThreshold: Number(document.getElementById("signalThreshold").value)
    };
    localStorage.setItem("cmStrategy", JSON.stringify(state.strategy));
    event.currentTarget.textContent = "Strategy saved";
  });
  document.getElementById("saveOwnerLogin").addEventListener("click", event => {
    const username = document.getElementById("ownerNewUsername").value.trim();
    const password = document.getElementById("ownerNewPassword").value;
    if (!username || !password) return;
    state.owner = { username, password };
    localStorage.setItem("cmOwner", JSON.stringify(state.owner));
    event.currentTarget.textContent = "Owner login updated";
  });
  document.getElementById("createAccount").addEventListener("click", event => {
    const username = document.getElementById("newUsername").value.trim();
    const password = document.getElementById("newPassword").value.trim();
    if (!username || !password) return;
    state.accounts.push({
      username,
      password,
      created: new Date().toLocaleDateString("en-ZA", { day:"2-digit", month:"short", year:"numeric" })
    });
    localStorage.setItem("cmAccounts", JSON.stringify(state.accounts));
    renderApp();
  });
  document.querySelectorAll(".remove-account").forEach(button => {
    button.addEventListener("click", () => {
      state.accounts.splice(Number(button.dataset.index), 1);
      localStorage.setItem("cmAccounts", JSON.stringify(state.accounts));
      renderApp();
    });
  });
}

loginScreen();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
