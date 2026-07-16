(() => {
  const MAX_ACCOUNTS = 9;
  const MAX_STOCKS = 10;
  const LANG_KEY = "stock-ledger-lang";

  const I18N = {
    zh: {
      pageTitle: "股票市值小工具",
      totalCash: "总计现金",
      totalEquity: "总计股票市值",
      totalAssets: "总计今日总资产",
      print: "打印",
      printTitle: "账户总览",
      updatePrices: "更新今日单价",
      save: "保存",
      addAccount: "+ 添加账户",
      accountNamePlaceholder: "点击输入账户名称",
      removeAccount: "删除账户",
      colSymbol: "代码",
      colBuyPrice: "买入价",
      colShares: "股数",
      colTodayPrice: "今日价",
      colTodayValue: "总价值",
      addRowTitle: "添加股票（最多10只）",
      rowHint: "最多 10 只股票",
      cash: "现金",
      accountTotal: "账户总资产",
      symbolPlaceholder: "例如 AAPL",
      removeRow: "删除此行",
      defaultAccount: (n) => `账户 ${n}`,
      closeDateNote: (d) => `收盘日期：${d}`,
      pieCash: "现金",
      pieEmpty: "暂无资产",
      confirmDeleteAccount: "确定删除该账户？",
      maxStocks: `每个账户最多 ${MAX_STOCKS} 只股票`,
      maxAccounts: `最多 ${MAX_ACCOUNTS} 个账户`,
      needSymbol: "请先填写股票代码",
      fetching: "正在获取收盘价…",
      saved: "已保存到云端",
      savedLocal: "已保存到本地",
      saveFail: "保存失败",
      updateFail: "更新失败",
      updatedOk: (n) => `已更新 ${n} 只股票的今日单价`,
      updatedPartial: (ok, detail) => `已更新 ${ok} 只；失败：${detail}`,
      todayPrefix: "今天",
      docTitle: "股票市值小工具",
      authHeadline: "登录后打开你的投资组合",
      authSub: "持仓只对你的 Google 账号可见。新用户从空白表格开始。",
      signInGoogle: "使用 Google 登录",
      signOut: "退出",
      authHintSetup: "请在 firebase-config.js 填入 Firebase 网页配置，才能启用 Google 登录。",
      authHintReady: "登录后，数据会私密保存在你的账号下。",
      authSigningIn: "正在打开 Google 登录…",
      authError: "登录失败",
      authUseLocalhost: "请用 http://localhost:5055/ 打开（不要用 127.0.0.1）。或在 Firebase Authentication → Settings → Authorized domains 添加 127.0.0.1",
      notSignedIn: "请先登录",
      loadingPortfolio: "正在加载…",
      importLocal: "导入本地数据",
      importConfirm: "用本地 portfolio.json 覆盖云端当前数据？此操作只影响你自己的账号。",
      importing: "正在导入本地数据…",
      importedOk: "本地数据已导入并保存到云端",
      importEmpty: "本地没有可导入的持仓数据",
      importFail: "导入失败（请确认本机 Flask 正在运行，地址为 localhost:5055）",
    },
    en: {
      pageTitle: "Stock Market Value Tracker",
      totalCash: "Total Cash",
      totalEquity: "Total Equity Value",
      totalAssets: "Total Assets Today",
      print: "Print",
      printTitle: "Account Overview",
      updatePrices: "Update Today's Prices",
      save: "Save",
      addAccount: "+ Add Account",
      accountNamePlaceholder: "Enter account name",
      removeAccount: "Remove",
      colSymbol: "Symbol",
      colBuyPrice: "Buy",
      colShares: "Shares",
      colTodayPrice: "Price",
      colTodayValue: "Value",
      addRowTitle: "Add stock (max 10)",
      rowHint: "Up to 10 stocks",
      cash: "Cash",
      accountTotal: "Account Total",
      symbolPlaceholder: "e.g. AAPL",
      removeRow: "Remove row",
      defaultAccount: (n) => `Account ${n}`,
      closeDateNote: (d) => `Close date: ${d}`,
      pieCash: "Cash",
      pieEmpty: "No assets yet",
      confirmDeleteAccount: "Delete this account?",
      maxStocks: `Max ${MAX_STOCKS} stocks per account`,
      maxAccounts: `Max ${MAX_ACCOUNTS} accounts`,
      needSymbol: "Enter stock symbols first",
      fetching: "Fetching closing prices…",
      saved: "Saved to cloud",
      savedLocal: "Saved locally",
      saveFail: "Save failed",
      updateFail: "Update failed",
      updatedOk: (n) => `Updated ${n} stock price(s)`,
      updatedPartial: (ok, detail) => `Updated ${ok}; failed: ${detail}`,
      todayPrefix: "Today",
      docTitle: "Stock Market Value Tracker",
      authHeadline: "Sign in to open your portfolio",
      authSub: "Your holdings stay private to your Google account. New users start with a blank sheet.",
      signInGoogle: "Sign in with Google",
      signOut: "Sign out",
      authHintSetup: "Add your Firebase web config in firebase-config.js to enable Google Sign-In.",
      authHintReady: "After you sign in, your data is saved privately under your account.",
      authSigningIn: "Opening Google Sign-In…",
      authError: "Sign-in failed",
      authUseLocalhost: "Open http://localhost:5055/ (not 127.0.0.1). Or add 127.0.0.1 in Firebase Authentication → Settings → Authorized domains",
      notSignedIn: "Please sign in first",
      loadingPortfolio: "Loading…",
      importLocal: "Import local data",
      importConfirm: "Replace your cloud portfolio with local portfolio.json? This only affects your account.",
      importing: "Importing local data…",
      importedOk: "Local data imported and saved to the cloud",
      importEmpty: "No local holdings found to import",
      importFail: "Import failed (make sure Flask is running at localhost:5055)",
    },
  };

  let lang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "zh";
  /** @type {firebase.User | null} */
  let currentUser = null;
  /** @type {firebase.firestore.Firestore | null} */
  let db = null;
  let authReady = false;
  let firebaseReady = false;
  /** Local Flask + portfolio.json when Firebase config is missing */
  let localMode = false;

  function t(key, ...args) {
    const val = I18N[lang][key];
    return typeof val === "function" ? val(...args) : val;
  }

  const els = {
    authScreen: document.getElementById("auth-screen"),
    appShell: document.getElementById("app-shell"),
    authStatus: document.getElementById("auth-status"),
    authHint: document.getElementById("auth-hint"),
    btnGoogle: document.getElementById("btn-google-signin"),
    authLangZh: document.getElementById("auth-lang-zh"),
    authLangEn: document.getElementById("auth-lang-en"),
    userChip: document.getElementById("user-chip"),
    userAvatar: document.getElementById("user-avatar"),
    userName: document.getElementById("user-name"),
    btnSignOut: document.getElementById("btn-signout"),
    accounts: document.getElementById("accounts"),
    totalCash: document.getElementById("total-cash"),
    totalEquity: document.getElementById("total-equity"),
    totalAssets: document.getElementById("total-assets"),
    todayDate: document.getElementById("today-date"),
    printDate: document.getElementById("print-date"),
    closeDateNote: document.getElementById("close-date-note"),
    assetPie: document.getElementById("asset-pie"),
    pieLegend: document.getElementById("pie-legend"),
    status: document.getElementById("status"),
    btnUpdate: document.getElementById("btn-update-prices"),
    btnSave: document.getElementById("btn-save"),
    btnImportLocal: document.getElementById("btn-import-local"),
    btnAddAccount: document.getElementById("btn-add-account"),
    btnPrint: document.getElementById("btn-print"),
    btnLangZh: document.getElementById("btn-lang-zh"),
    btnLangEn: document.getElementById("btn-lang-en"),
    tplAccount: document.getElementById("tpl-account"),
    tplRow: document.getElementById("tpl-row"),
  };

  /** @type {{ accounts: Array<{ id: string, name: string, cash: number, holdings: Array<{ symbol: string, buyPrice: number|null, shares: number|null, todayPrice: number|null, asOf: string|null }> }>, updatedAt: string|null, lastCloseDate: string|null }} */
  let state = { accounts: [], updatedAt: null, lastCloseDate: null };
  let saveTimer = null;

  function uid() {
    return crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random()}`;
  }

  function money(n) {
    if (n == null || Number.isNaN(n)) return "—";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  }

  function num(v) {
    if (v === "" || v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  function todayParts() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const iso = `${y}-${m}-${d}`;
    const locale = lang === "zh" ? "zh-CN" : "en-US";
    const long = now.toLocaleDateString(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    });
    return { iso, long };
  }

  function refreshDates() {
    const { iso, long } = todayParts();
    if (els.todayDate) els.todayDate.textContent = `${t("todayPrefix")} · ${long}`;
    if (els.printDate) els.printDate.textContent = `${t("todayPrefix")}: ${long} (${iso})`;
  }

  function applyI18n(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && I18N[lang][key] != null) el.textContent = t(key);
    });
    root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && I18N[lang][key] != null) el.setAttribute("placeholder", t(key));
    });
    root.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (key && I18N[lang][key] != null) {
        el.setAttribute("title", t(key));
        if (el.hasAttribute("aria-label")) el.setAttribute("aria-label", t(key));
      }
    });
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = t("docTitle");
    els.btnLangZh?.classList.toggle("is-active", lang === "zh");
    els.btnLangEn?.classList.toggle("is-active", lang === "en");
    els.authLangZh?.classList.toggle("is-active", lang === "zh");
    els.authLangEn?.classList.toggle("is-active", lang === "en");
    refreshDates();
    refreshCloseDateNote();
    refreshAuthHint();
  }

  function setLang(next) {
    if (next !== "zh" && next !== "en") return;
    lang = next;
    localStorage.setItem(LANG_KEY, lang);
    applyI18n();
    if (currentUser) render();
  }

  function setStatus(msg, kind = "") {
    if (!els.status) return;
    els.status.textContent = msg || "";
    els.status.className = "status" + (kind ? ` is-${kind}` : "");
  }

  function setAuthStatus(msg, kind = "") {
    if (!els.authStatus) return;
    els.authStatus.textContent = msg || "";
    els.authStatus.className = "auth-status" + (kind ? ` is-${kind}` : "");
  }

  function refreshAuthHint() {
    if (!els.authHint) return;
    els.authHint.textContent = firebaseReady ? t("authHintReady") : t("authHintSetup");
    els.authHint.hidden = false;
  }

  function emptyHolding() {
    return {
      symbol: "",
      buyPrice: null,
      shares: null,
      todayPrice: null,
      asOf: null,
    };
  }

  function emptyAccount(index) {
    return {
      id: uid(),
      name: t("defaultAccount", index + 1),
      cash: 0,
      holdings: [emptyHolding()],
    };
  }

  function blankState() {
    return { accounts: [emptyAccount(0)], updatedAt: null, lastCloseDate: null };
  }

  function holdingValue(h) {
    const shares = h.shares;
    const price = h.todayPrice;
    if (shares == null || price == null) return null;
    return shares * price;
  }

  function accountEquity(acc) {
    return acc.holdings.reduce((sum, h) => {
      const v = holdingValue(h);
      return sum + (v == null ? 0 : v);
    }, 0);
  }

  function accountTotal(acc) {
    return (acc.cash || 0) + accountEquity(acc);
  }

  function refreshCloseDateNote() {
    if (!els.closeDateNote) return;
    if (state.lastCloseDate) {
      els.closeDateNote.hidden = false;
      els.closeDateNote.textContent = t("closeDateNote", state.lastCloseDate);
    } else {
      els.closeDateNote.hidden = true;
      els.closeDateNote.textContent = "";
    }
  }

  const PIE_COLORS = [
    "#1f6b4a",
    "#2f7f9e",
    "#c47a2c",
    "#6b5b95",
    "#b85c38",
    "#3d8b6e",
    "#8b5e3c",
    "#4a6fa5",
    "#9a6b4f",
    "#5c7a3a",
    "#a34d6d",
    "#2d6a7e",
  ];

  function buildPortfolioSlices() {
    let cash = 0;
    /** @type {Map<string, number>} */
    const bySymbol = new Map();

    for (const acc of state.accounts) {
      cash += acc.cash || 0;
      for (const h of acc.holdings) {
        const v = holdingValue(h);
        if (v == null || v <= 0 || !h.symbol) continue;
        bySymbol.set(h.symbol, (bySymbol.get(h.symbol) || 0) + v);
      }
    }

    const slices = [];
    if (cash > 0) {
      slices.push({ key: "CASH", label: t("pieCash"), value: cash, color: PIE_COLORS[0] });
    }

    const symbols = [...bySymbol.keys()].sort();
    symbols.forEach((sym, i) => {
      slices.push({
        key: sym,
        label: sym,
        value: bySymbol.get(sym),
        color: PIE_COLORS[(i + 1) % PIE_COLORS.length],
      });
    });

    slices.sort((a, b) => b.value - a.value);
    return slices;
  }

  function drawAssetPie(slices) {
    const canvas = els.assetPie;
    const legend = els.pieLegend;
    if (!canvas || !legend) return;

    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) / 2 - 2;
    const total = slices.reduce((sum, s) => sum + s.value, 0);

    ctx.clearRect(0, 0, w, h);
    legend.innerHTML = "";

    if (total <= 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#d5e0d7";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = "#f7faf7";
      ctx.fill();
      const empty = document.createElement("span");
      empty.className = "pie-legend-empty";
      empty.textContent = t("pieEmpty");
      legend.appendChild(empty);
      return;
    }

    let start = -Math.PI / 2;
    for (const slice of slices) {
      const angle = (slice.value / total) * Math.PI * 2;
      if (angle <= 0) continue;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + angle);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();
      start += angle;
    }

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = "#f7faf7";
    ctx.fill();

    for (const slice of slices) {
      const pct = (slice.value / total) * 100;
      const item = document.createElement("span");
      item.className = "pie-legend-item";
      item.innerHTML = `<i style="background:${slice.color}"></i><span>${slice.label}</span><strong>${pct.toFixed(1)}%</strong>`;
      legend.appendChild(item);
    }
  }

  function recomputeSummary() {
    let cash = 0;
    let equity = 0;
    for (const acc of state.accounts) {
      cash += acc.cash || 0;
      equity += accountEquity(acc);
    }
    els.totalCash.textContent = money(cash);
    els.totalEquity.textContent = money(equity);
    els.totalAssets.textContent = money(cash + equity);
    drawAssetPie(buildPortfolioSlices());

    document.querySelectorAll(".account").forEach((node, i) => {
      const acc = state.accounts[i];
      if (!acc) return;
      const totalEl = node.querySelector(".account-total");
      if (totalEl) totalEl.textContent = money(accountTotal(acc));
    });
  }

  function syncAddAccountButton() {
    els.btnAddAccount.disabled = state.accounts.length >= MAX_ACCOUNTS;
  }

  function readDomIntoState() {
    const nodes = [...els.accounts.querySelectorAll(".account")];
    state.accounts = nodes.map((node, i) => {
      const prev = state.accounts[i] || emptyAccount(i);
      const name = node.querySelector(".account-name")?.value?.trim() || prev.name;
      const cash = num(node.querySelector(".cash-input")?.value) ?? 0;
      const rows = [...node.querySelectorAll("tbody tr")];
      const holdings = rows.map((tr, ri) => {
        const prevH = prev.holdings[ri] || emptyHolding();
        return {
          symbol: (tr.querySelector(".sym")?.value || "").trim().toUpperCase(),
          buyPrice: num(tr.querySelector(".buy-price")?.value),
          shares: num(tr.querySelector(".shares")?.value),
          todayPrice: prevH.todayPrice,
          asOf: prevH.asOf,
        };
      });
      return { id: prev.id, name, cash, holdings };
    });
  }

  function fillRow(tr, holding) {
    const sym = tr.querySelector(".sym");
    const buy = tr.querySelector(".buy-price");
    const shares = tr.querySelector(".shares");
    const priceEl = tr.querySelector(".today-price");
    const valueEl = tr.querySelector(".today-value");

    sym.value = holding.symbol || "";
    buy.value = holding.buyPrice ?? "";
    shares.value = holding.shares ?? "";

    priceEl.textContent = holding.todayPrice != null ? money(holding.todayPrice) : "—";

    const v = holdingValue(holding);
    valueEl.textContent = v == null ? "—" : money(v);
  }

  function bindRowEvents(tr, accountIndex) {
    const onEdit = () => {
      readDomIntoState();
      const acc = state.accounts[accountIndex];
      const rowIndex = [...tr.parentElement.children].indexOf(tr);
      const h = acc.holdings[rowIndex];
      const valueEl = tr.querySelector(".today-value");
      const v = holdingValue(h);
      valueEl.textContent = v == null ? "—" : money(v);
      recomputeSummary();
      scheduleSave();
    };

    tr.querySelector(".sym").addEventListener("change", () => {
      tr.querySelector(".sym").value = tr.querySelector(".sym").value.trim().toUpperCase();
      onEdit();
    });
    tr.querySelector(".buy-price").addEventListener("input", onEdit);
    tr.querySelector(".shares").addEventListener("input", onEdit);

    tr.querySelector(".btn-remove-row").addEventListener("click", () => {
      readDomIntoState();
      const acc = state.accounts[accountIndex];
      if (acc.holdings.length <= 1) {
        acc.holdings = [emptyHolding()];
      } else {
        const rowIndex = [...tr.parentElement.children].indexOf(tr);
        acc.holdings.splice(rowIndex, 1);
      }
      render();
      scheduleSave();
    });
  }

  function bindAccountEvents(section, accountIndex) {
    const nameInput = section.querySelector(".account-name");
    nameInput.addEventListener("input", () => {
      readDomIntoState();
      scheduleSave();
    });
    nameInput.addEventListener("change", () => {
      readDomIntoState();
      scheduleSave();
    });

    section.querySelector(".cash-input").addEventListener("input", () => {
      readDomIntoState();
      recomputeSummary();
      scheduleSave();
    });

    section.querySelector(".btn-remove-account").addEventListener("click", () => {
      if (!confirm(t("confirmDeleteAccount"))) return;
      readDomIntoState();
      state.accounts.splice(accountIndex, 1);
      if (state.accounts.length === 0) {
        state.accounts.push(emptyAccount(0));
      }
      render();
      scheduleSave();
    });

    section.querySelector(".btn-add-row").addEventListener("click", () => {
      readDomIntoState();
      const acc = state.accounts[accountIndex];
      if (acc.holdings.length >= MAX_STOCKS) {
        setStatus(t("maxStocks"), "error");
        return;
      }
      acc.holdings.push(emptyHolding());
      render();
      scheduleSave();
    });
  }

  function applyAccountsLayout() {
    const n = Math.min(Math.max(state.accounts.length, 1), MAX_ACCOUNTS);
    els.accounts.className = `accounts accounts--n${n}`;
  }

  function render() {
    els.accounts.innerHTML = "";
    applyAccountsLayout();
    state.accounts.forEach((acc, ai) => {
      const section = els.tplAccount.content.firstElementChild.cloneNode(true);
      applyI18n(section);
      section.querySelector(".account-name").value = acc.name;
      section.querySelector(".cash-input").value = acc.cash ?? 0;

      const tbody = section.querySelector("tbody");
      const addBtn = section.querySelector(".btn-add-row");
      addBtn.disabled = acc.holdings.length >= MAX_STOCKS;

      acc.holdings.forEach((h) => {
        const tr = els.tplRow.content.firstElementChild.cloneNode(true);
        applyI18n(tr);
        fillRow(tr, h);
        bindRowEvents(tr, ai);
        tbody.appendChild(tr);
      });

      bindAccountEvents(section, ai);
      els.accounts.appendChild(section);
    });

    syncAddAccountButton();
    recomputeSummary();
    refreshCloseDateNote();
  }

  function normalizePortfolio(data) {
    if (Array.isArray(data?.accounts) && data.accounts.length > 0) {
      const accounts = data.accounts
        .map((a, i) => ({
          id: a.id || uid(),
          name: a.name || t("defaultAccount", i + 1),
          cash: Number(a.cash) || 0,
          holdings:
            Array.isArray(a.holdings) && a.holdings.length > 0
              ? a.holdings.slice(0, MAX_STOCKS).map((h) => ({
                  symbol: (h.symbol || "").toUpperCase(),
                  buyPrice: h.buyPrice ?? null,
                  shares: h.shares ?? null,
                  todayPrice: h.todayPrice ?? null,
                  asOf: h.asOf ?? null,
                }))
              : [emptyHolding()],
        }))
        .slice(0, MAX_ACCOUNTS);

      let lastCloseDate = data.lastCloseDate || null;
      if (!lastCloseDate) {
        for (const acc of accounts) {
          for (const h of acc.holdings) {
            if (h.asOf) {
              lastCloseDate = h.asOf;
              break;
            }
          }
          if (lastCloseDate) break;
        }
      }

      return {
        accounts,
        updatedAt: data.updatedAt || null,
        lastCloseDate,
      };
    }
    return blankState();
  }

  function portfolioRef() {
    if (!db || !currentUser) return null;
    return db.collection("portfolios").doc(currentUser.uid);
  }

  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => savePortfolio(true), 800);
  }

  async function savePortfolio(silent = false) {
    readDomIntoState();

    if (localMode) {
      try {
        const res = await fetch("/api/portfolio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(state),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || t("saveFail"));
        state.updatedAt = data.updatedAt;
        if (!silent) setStatus(t("savedLocal"), "ok");
      } catch (e) {
        setStatus(e.message || t("saveFail"), "error");
      }
      return;
    }

    if (!currentUser || !db) {
      if (!silent) setStatus(t("notSignedIn"), "error");
      return;
    }
    const updatedAt = new Date().toISOString();
    const payload = {
      accounts: state.accounts,
      updatedAt,
      lastCloseDate: state.lastCloseDate || null,
    };
    try {
      await portfolioRef().set(payload, { merge: false });
      state.updatedAt = updatedAt;
      if (!silent) setStatus(t("saved"), "ok");
    } catch (e) {
      setStatus(e.message || t("saveFail"), "error");
    }
  }

  async function loadPortfolio() {
    if (localMode) {
      try {
        const res = await fetch("/api/portfolio");
        const data = await res.json();
        state = normalizePortfolio(data);
        setStatus("");
      } catch {
        state = blankState();
      }
      render();
      syncImportButton();
      return;
    }

    if (!currentUser || !db) {
      state = blankState();
      render();
      syncImportButton();
      return;
    }
    setStatus(t("loadingPortfolio"));
    try {
      const snap = await portfolioRef().get();
      if (snap.exists) {
        state = normalizePortfolio(snap.data());
      } else {
        state = blankState();
        await portfolioRef().set({
          accounts: state.accounts,
          updatedAt: new Date().toISOString(),
          lastCloseDate: null,
        });
      }
      setStatus("");
    } catch (e) {
      state = blankState();
      setStatus(e.message || t("saveFail"), "error");
    }
    render();
    syncImportButton();
  }

  function syncImportButton() {
    if (!els.btnImportLocal) return;
    // Show only when signed into Firebase while Flask can still serve portfolio.json
    els.btnImportLocal.hidden = localMode || !currentUser;
  }

  async function importLocalPortfolio() {
    if (localMode || !currentUser || !db) {
      setStatus(t("notSignedIn"), "error");
      return;
    }
    if (!confirm(t("importConfirm"))) return;

    els.btnImportLocal.disabled = true;
    setStatus(t("importing"));
    try {
      const res = await fetch("/api/portfolio");
      if (!res.ok) throw new Error(t("importFail"));
      const data = await res.json();
      const next = normalizePortfolio(data);
      const hasSymbols = next.accounts.some((a) =>
        a.holdings.some((h) => h.symbol && h.symbol.trim())
      );
      if (!hasSymbols && (!data.accounts || data.accounts.length === 0)) {
        setStatus(t("importEmpty"), "error");
        return;
      }
      state = next;
      render();
      await savePortfolio(true);
      setStatus(t("importedOk"), "ok");
    } catch (e) {
      setStatus(e.message || t("importFail"), "error");
    } finally {
      els.btnImportLocal.disabled = false;
      syncImportButton();
    }
  }

  function parseYahooChart(payload, symbol) {
    const chart = payload.chart || {};
    const results = chart.result || [];
    if (!results.length) {
      const error = chart.error;
      const msg = error?.description || "No data";
      throw new Error(msg || `Unknown symbol: ${symbol}`);
    }

    const meta = results[0].meta || {};
    const indicators = results[0].indicators || {};
    const quote = (indicators.quote || [{}])[0];
    const closes = quote.close || [];
    const timestamps = results[0].timestamp || [];

    let price = null;
    let asOf = null;
    for (let i = closes.length - 1; i >= 0; i -= 1) {
      const c = closes[i];
      if (c != null) {
        price = Number(c);
        if (i < timestamps.length) {
          asOf = new Date(timestamps[i] * 1000).toISOString().slice(0, 10);
        }
        break;
      }
    }

    if (price == null) {
      price = meta.regularMarketPrice;
      if (price == null) throw new Error(`No close price for ${symbol}`);
      price = Number(price);
      asOf = new Date().toISOString().slice(0, 10);
    }

    return {
      symbol,
      price: Math.round(price * 10000) / 10000,
      asOf,
      currency: meta.currency || "USD",
    };
  }

  async function fetchClosePriceClient(symbol) {
    const yahooUrl =
      "https://query1.finance.yahoo.com/v8/finance/chart/" +
      `${encodeURIComponent(symbol)}?interval=1d&range=5d`;
    const proxied = [
      `https://api.allorigins.win/raw?url=${encodeURIComponent(yahooUrl)}`,
      `https://corsproxy.io/?${encodeURIComponent(yahooUrl)}`,
    ];

    let lastError = null;
    for (const url of proxied) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = await res.json();
        return parseYahooChart(payload, symbol);
      } catch (e) {
        lastError = e;
      }
    }
    throw lastError || new Error(`Failed to fetch ${symbol}`);
  }

  async function fetchPrices(symbols) {
    try {
      const res = await fetch("/api/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbols }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fall through to browser + CORS proxy (Firebase Hosting has no Flask).
    }

    const prices = {};
    const errors = {};
    await Promise.all(
      symbols.map(async (sym) => {
        try {
          prices[sym] = await fetchClosePriceClient(sym);
        } catch (e) {
          errors[sym] = e.message || String(e);
        }
      })
    );
    return { prices, errors };
  }

  async function updatePrices() {
    readDomIntoState();
    const symbols = [];
    for (const acc of state.accounts) {
      for (const h of acc.holdings) {
        if (h.symbol) symbols.push(h.symbol);
      }
    }
    if (symbols.length === 0) {
      setStatus(t("needSymbol"), "error");
      return;
    }

    els.btnUpdate.disabled = true;
    setStatus(t("fetching"));

    try {
      const data = await fetchPrices(symbols);
      const prices = data.prices || {};
      const errors = data.errors || {};
      let ok = 0;
      let fail = 0;
      const closeDates = new Set();

      for (const acc of state.accounts) {
        for (const h of acc.holdings) {
          if (!h.symbol) continue;
          const p = prices[h.symbol];
          if (p) {
            h.todayPrice = p.price;
            h.asOf = p.asOf;
            if (p.asOf) closeDates.add(p.asOf);
            ok += 1;
          } else if (errors[h.symbol]) {
            fail += 1;
          }
        }
      }

      if (closeDates.size > 0) {
        state.lastCloseDate = [...closeDates].sort().at(-1);
      }

      render();
      await savePortfolio(true);

      const errKeys = Object.keys(errors);
      if (fail > 0 && errKeys.length) {
        setStatus(
          t(
            "updatedPartial",
            ok,
            errKeys.map((k) => `${k}(${errors[k]})`).join(lang === "zh" ? "；" : "; ")
          ),
          "error"
        );
      } else {
        setStatus(t("updatedOk", ok), "ok");
      }
    } catch (e) {
      setStatus(e.message || t("updateFail"), "error");
    } finally {
      els.btnUpdate.disabled = false;
    }
  }

  function printOverview() {
    readDomIntoState();
    refreshDates();
    window.print();
  }

  function showAuthScreen() {
    els.authScreen.hidden = false;
    els.appShell.hidden = true;
    document.body.classList.add("is-auth");
  }

  function showAppShell() {
    els.authScreen.hidden = true;
    els.appShell.hidden = false;
    document.body.classList.remove("is-auth");
  }

  function updateUserChip(user) {
    if (!user) {
      els.userChip.hidden = true;
      return;
    }
    els.userChip.hidden = false;
    els.userName.textContent = user.displayName || user.email || "User";
    if (user.photoURL) {
      els.userAvatar.src = user.photoURL;
      els.userAvatar.hidden = false;
    } else {
      els.userAvatar.removeAttribute("src");
      els.userAvatar.hidden = true;
    }
  }

  async function onAuthStateChanged(user) {
    currentUser = user;
    authReady = true;
    if (!user) {
      updateUserChip(null);
      showAuthScreen();
      return;
    }
    updateUserChip(user);
    showAppShell();
    applyI18n();
    await loadPortfolio();
  }

  async function signInWithGoogle() {
    if (!firebaseReady) {
      setAuthStatus(t("authHintSetup"), "error");
      return;
    }
    setAuthStatus(t("authSigningIn"));
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      // Popup only — redirect breaks in many browsers (sessionStorage / partitioned storage).
      await firebase.auth().signInWithPopup(provider);
      setAuthStatus("");
    } catch (e) {
      const code = e.code || "";
      if (code === "auth/unauthorized-domain") {
        setAuthStatus(t("authUseLocalhost"), "error");
        return;
      }
      if (code === "auth/popup-blocked") {
        setAuthStatus(
          `${t("authError")}: allow popups for this site, then try again`,
          "error"
        );
        return;
      }
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        setAuthStatus("");
        return;
      }
      setAuthStatus(
        `${t("authError")}: ${code} ${e.message || e}`,
        "error"
      );
    }
  }

  async function signOut() {
    clearTimeout(saveTimer);
    try {
      await firebase.auth().signOut();
    } catch (e) {
      setStatus(e.message || t("authError"), "error");
    }
  }

  function initFirebase() {
    firebaseReady = typeof window.firebaseConfigured === "function" && window.firebaseConfigured();
    els.btnGoogle.disabled = !firebaseReady;
    refreshAuthHint();

    if (!firebaseReady) {
      // Dev / pre-Firebase: use local portfolio.json via Flask
      localMode = true;
      updateUserChip(null);
      showAppShell();
      applyI18n();
      loadPortfolio();
      return;
    }

    firebase.initializeApp(window.FIREBASE_CONFIG);
    db = firebase.firestore();
    firebase.auth().onAuthStateChanged((user) => {
      onAuthStateChanged(user);
    });
  }

  els.btnAddAccount.addEventListener("click", () => {
    readDomIntoState();
    if (state.accounts.length >= MAX_ACCOUNTS) {
      setStatus(t("maxAccounts"), "error");
      return;
    }
    state.accounts.push(emptyAccount(state.accounts.length));
    render();
    scheduleSave();
  });

  els.btnSave.addEventListener("click", () => savePortfolio(false));
  els.btnImportLocal.addEventListener("click", importLocalPortfolio);
  els.btnUpdate.addEventListener("click", updatePrices);
  els.btnPrint.addEventListener("click", printOverview);
  els.btnLangZh.addEventListener("click", () => setLang("zh"));
  els.btnLangEn.addEventListener("click", () => setLang("en"));
  els.authLangZh.addEventListener("click", () => setLang("zh"));
  els.authLangEn.addEventListener("click", () => setLang("en"));
  els.btnGoogle.addEventListener("click", signInWithGoogle);
  els.btnSignOut.addEventListener("click", signOut);

  applyI18n();
  showAuthScreen();
  initFirebase();
})();
