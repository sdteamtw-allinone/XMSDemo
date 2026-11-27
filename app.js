(function () {
  "use strict";

  const loginScreen = document.getElementById("login-screen");
  const appShell = document.getElementById("app-shell");
  const toast = document.getElementById("toast");
  const entryLabel = document.getElementById("entry-label");
  const sidebar = document.getElementById("sidebar");
  const pages = [...document.querySelectorAll("[data-page]")];
  const navItems = [...document.querySelectorAll(".nav-item[data-route]")];

  const questionBank = [
    { id: 1, type: "single", text: "收到看似主管寄來、要求立即提供帳號密碼的 Email 時，最適當的處理方式是？", options: ["直接回覆以免延誤", "透過其他管道確認並向資安窗口通報", "轉寄給所有同事詢問", "只要有公司 Logo 就可以信任"], answer: [1], explanation: "公司不會以一般 Email 要求提供密碼。應停止互動，透過既有聯絡管道確認寄件者，並向資安窗口通報。" },
    { id: 2, type: "multiple", text: "收到疑似釣魚郵件時，哪些處理方式符合公司資安原則？（全對才給分）", options: ["不要點擊郵件內連結", "使用通報管道回報", "把附件轉寄到私人信箱", "透過其他管道確認寄件者"], answer: [0, 1, 3], explanation: "先避免點擊與下載，再透過正式管道通報並確認寄件者。轉寄到私人信箱會擴大資料暴露風險。" },
    { id: 3, type: "tf", text: "為了方便記憶，員工可以把公司密碼寫在便利貼並貼在螢幕旁。", options: ["正確", "錯誤"], answer: [1], explanation: "密碼不得以他人可直接看見的方式保存。應使用公司核准的密碼管理方式並啟用多因素驗證。" },
    { id: 4, type: "single", text: "發現公司電腦可能感染惡意程式時，第一個動作應該是？", options: ["中斷網路並聯絡 IT／資安窗口", "自行下載清理工具", "繼續工作直到下班", "在社群網站詢問處理方式"], answer: [0], explanation: "先降低擴散風險並通知專責窗口。自行安裝工具可能破壞證據或帶入新的風險。" },
    { id: 5, type: "multiple", text: "將客服對話紀錄用於 AI 模型訓練前，哪些處理屬於必要的個資保護措施？（全對才給分）", options: ["確認使用目的與授權", "移除可直接識別個人的資料", "直接上傳到個人雲端工具", "依公司規範限制存取權限"], answer: [0, 1, 3], explanation: "使用前須確認合法目的與授權，完成去識別化並限制存取。不得將公司資料上傳到未核准的個人工具。" },
    { id: 6, type: "tf", text: "從外部網路連線公司內部系統時，必須使用公司核准的 VPN 與多因素驗證。", options: ["正確", "錯誤"], answer: [0], explanation: "外部連線應透過公司核准的安全通道與多因素驗證，以降低帳號遭盜用及資料外洩風險。" }
  ];

  let drawCount = 4;
  let activeQuestions = [];
  let answers = [];
  let currentQuestion = 0;
  let timerSeconds = 30 * 60;
  let timerHandle = null;
  let lastScore = 100;
  let attemptCount = 0;
  let videoSeconds = 310;
  let videoHandle = null;
  let watchCycle = 1;
  let watchedSeconds = new Set(Array.from({ length: 310 }, (_, index) => index));
  let watchThreshold = 90;
  let timeLimitMode = "limited";
  let timeLimitMinutes = 30;
  let scoreMode = "equal";
  const typeWeights = { tf: 1, single: 2, multiple: 3 };
  const typeLabels = { single: "單選題", multiple: "複選題（全對給分）", tf: "是非題" };
  const unitContent = {
    hr: {
      label: "HR",
      spaceName: "人力資源 HR",
      spaceCount: "18",
      courseTitle: "人資資料保護與招募公平訓練",
      courseDescription: "履歷、面試紀錄及員工資料的蒐集、使用與保存規範。",
      courseCode: "DEMO-HR-003",
      courseOwner: "HR Unit Head 指派",
      knowledge: [
        { type: "SOP", className: "sop", title: "員工招募與履歷個資保存規範", meta: "#招募　#個資・版本 3.2", owner: "HR", date: "今天" },
        { type: "FAQ", className: "faq", title: "請假與差勤作業常見問題", meta: "#差勤　#請假・版本 2.1", owner: "HR", date: "2 天前" },
        { type: "DOC", className: "doc", title: "新人報到與文件簽署清單", meta: "#到職　#文件・版本 4.0", owner: "HR", date: "11/08" }
      ]
    },
    customer: {
      label: "客服部",
      spaceName: "客服營運知識庫",
      spaceCount: "23",
      courseTitle: "客服個資、錄音與客訴處理訓練",
      courseDescription: "客戶身分驗證、通話錄音、個資遮罩及重大客訴升級程序。",
      courseCode: "CS-2026-04",
      courseOwner: "客服部 Unit Head 指派",
      knowledge: [
        { type: "SOP", className: "sop", title: "重大客訴升級與緊急應變流程", meta: "#客訴　#升級・版本 5.1", owner: "客服", date: "今天" },
        { type: "DOC", className: "doc", title: "客戶身分驗證與個資遮罩規範", meta: "#個資　#身分驗證・版本 3.4", owner: "客服", date: "昨天" },
        { type: "FAQ", className: "faq", title: "通話錄音調閱與保存常見問題", meta: "#錄音　#保存・版本 2.6", owner: "客服", date: "11/07" }
      ]
    },
    global: {
      label: "全公司",
      spaceName: "跨單位知識總覽",
      spaceCount: "83",
      courseTitle: "全公司課程治理與稽核操作",
      courseDescription: "跨單位檢視課程、題庫、通知、白名單與稽核紀錄的管理規範。",
      courseCode: "GLOBAL-2026-01",
      courseOwner: "Super Admin 指派",
      knowledge: [
        { type: "SOP", className: "sop", title: "全公司資訊安全事件通報程序", meta: "#全公司　#資安・版本 4.2", owner: "資安", date: "今天" },
        { type: "DOC", className: "doc", title: "HR 招募資料保存規範", meta: "#HR　#個資・版本 3.2", owner: "HR", date: "2 天前" },
        { type: "SOP", className: "sop", title: "客服身分驗證與客訴升級流程", meta: "#客服　#客訴・版本 5.1", owner: "客服", date: "3 天前" }
      ]
    }
  };
  const personas = {
    hr_employee: { name: "示範員工甲", account: "demo.hr.user", avatar: "甲", unit: "hr", role: "一般使用者", admin: false },
    cs_employee: { name: "示範員工乙", account: "demo.cs.user", avatar: "乙", unit: "customer", role: "一般使用者", admin: false },
    super_admin: { name: "示範管理員", account: "demo.admin", avatar: "管", unit: "global", role: "Super Admin", admin: true },
    hr_head: { name: "HR 主管甲", account: "demo.hr.head", avatar: "H", unit: "hr", role: "HR Unit Head", admin: true },
    cs_head: { name: "客服主管甲", account: "demo.cs.head", avatar: "客", unit: "customer", role: "客服部 Unit Head", admin: true }
  };
  const adminScopeData = {
    global: {
      rate: 82, count: "410 / 500 人", published: 18, pending: 6, title: "2026 全公司課程進度",
      rows: [["資訊部", "48 / 50 人", 96], ["財務部", "72 / 80 人", 90], ["營運單位 A", "126 / 160 人", 79], ["營運單位 B", "84 / 120 人", 70]]
    },
    hr: {
      rate: 90, count: "38 / 42 人", published: 5, pending: 2, title: "2026 HR 課程進度",
      rows: [["HR 全部", "38 / 42 人", 90], ["招募組", "12 / 14 人", 86], ["薪酬組", "16 / 17 人", 94], ["員工關係組", "10 / 11 人", 91]]
    },
    customer: {
      rate: 70, count: "84 / 120 人", published: 8, pending: 3, title: "2026 客服部課程進度",
      rows: [["客服部全部", "84 / 120 人", 70], ["客服一組", "32 / 40 人", 80], ["客服二組", "28 / 42 人", 67], ["品質管理組", "24 / 38 人", 63]]
    }
  };
  const adminRoutes = ["admin", "course-admin", "audit-admin", "notifications-admin", "whitelist-admin", "access-admin"];
  let currentPersonaKey = "hr_employee";
  let currentEntryChannel = "ad";

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character]));
  }

  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(notify.timeout);
    notify.timeout = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function shuffle(items) {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
    }
    return copy;
  }

  function renderKnowledgeRows(items, compact = false) {
    return items.map(item => compact
      ? `<button data-route="article"><span class="file-icon ${item.className}">${item.type}</span><span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.meta)}</small></span><b>→</b></button>`
      : `<button data-route="article"><span class="file-icon ${item.className}">${item.type}</span><span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.meta)}</small></span><span class="owner"><i>${escapeHtml(item.owner.slice(0, 1))}</i>${escapeHtml(item.owner)}</span><time>${escapeHtml(item.date)}</time><b>⋯</b></button>`
    ).join("");
  }

  function renderDepartmentProgress(rows) {
    return rows.map(([name, count, rate]) => `<div><span><strong>${escapeHtml(name)}</strong><small>${escapeHtml(count)}</small></span><div><i style="width:${rate}%"></i></div><b>${rate}%</b></div>`).join("");
  }

  function applyPersona(personaKey, redirect = false) {
    const persona = personas[personaKey] || personas.hr_employee;
    const unit = unitContent[persona.unit];
    const adminData = adminScopeData[persona.unit];
    currentPersonaKey = personaKey in personas ? personaKey : "hr_employee";
    document.getElementById("demo-persona").value = currentPersonaKey;
    document.getElementById("active-persona-select").value = currentPersonaKey;
    document.getElementById("ad-account").value = persona.account;
    document.getElementById("profile-avatar").textContent = persona.name.slice(0, 1);
    document.getElementById("profile-name").textContent = persona.name;
    document.getElementById("entry-label").textContent = `${unit.label}・${persona.role}`;
    document.getElementById("admin-navigation").hidden = !persona.admin;
    document.getElementById("quick-admin-button").hidden = !persona.admin;
    document.getElementById("course-admin-entry").hidden = !persona.admin;
    document.getElementById("unit-head-mapping-card").hidden = currentPersonaKey !== "super_admin";
    document.getElementById("email-system-settings-card").hidden = currentPersonaKey !== "super_admin";
    document.getElementById("department-whitelist-option").hidden = currentPersonaKey !== "super_admin";
    if (currentPersonaKey !== "super_admin") setWhitelistScope("person");
    document.getElementById("scope-badge").textContent = unit.label === "全公司" ? "ALL" : unit.label;
    document.getElementById("scope-title").textContent = persona.admin
      ? `目前管理範圍：${unit.label}`
      : `目前內容範圍：全公司共用＋${unit.label}`;
    document.getElementById("scope-description").textContent = persona.admin
      ? (persona.unit === "global" ? "Super Admin 可查看與管理所有單位。" : `${persona.role} 僅能管理 ${unit.label} 及授權下層資料。`)
      : `依 AD 單位顯示 ${unit.label} 專屬課程與知識內容。`;
    document.getElementById("home-greeting").textContent = `早安，${persona.name}`;
    document.getElementById("home-task-summary").textContent = persona.admin
      ? `目前以 ${persona.role} 身分檢視管理範圍。`
      : `今天有 1 項 ${unit.label} 必修任務等待完成。`;
    document.getElementById("help-current-role").textContent = persona.role;
    document.getElementById("help-admin-section").hidden = !persona.admin;
    const helpAction = document.getElementById("help-primary-action");
    if (persona.admin) {
      document.getElementById("help-role-title").textContent = `${persona.role} 管理操作重點`;
      document.getElementById("help-role-description").textContent = persona.unit === "global"
        ? "您可以管理全公司課程、稽核、通知、白名單及權限設定；所有操作都會留下稽核紀錄。"
        : `您使用與 Super Admin 相同的主要功能，但資料與操作只限於 ${unit.label} 及授權下層單位。`;
      helpAction.dataset.route = "admin";
      helpAction.textContent = "前往管理總覽";
    } else {
      document.getElementById("help-role-title").textContent = "完成課程、考試與證書";
      document.getElementById("help-role-description").textContent = `首頁會依您的 AD 單位顯示全公司共用及 ${unit.label} 的學習內容。`;
      helpAction.dataset.route = "learning";
      helpAction.textContent = "前往我的課程";
    }
    document.getElementById("hero-course-scope").textContent = persona.unit === "global" ? "跨單位管理示範" : `${unit.label} 部門必修`;
    document.getElementById("hero-course-title").textContent = unit.courseTitle;
    document.getElementById("hero-course-description").textContent = unit.courseDescription;
    document.getElementById("home-knowledge-list").innerHTML = renderKnowledgeRows(unit.knowledge, true);
    document.getElementById("unit-space-name").textContent = unit.spaceName;
    document.getElementById("unit-space-count").textContent = unit.spaceCount;
    document.getElementById("knowledge-crumb").textContent = persona.unit === "global" ? "所有單位知識總覽" : `全公司共用＋${unit.spaceName}`;
    document.getElementById("knowledge-featured").innerHTML = `
      <button class="featured-card blue" data-route="article"><span>${escapeHtml(unit.label)} 精選</span><h3>${escapeHtml(unit.knowledge[0].title)}</h3><p>${escapeHtml(unit.courseDescription)}</p><b>閱讀內容 →</b></button>
      <button class="featured-card mint" data-route="article"><span>全公司共用</span><h3>資訊安全快速入門</h3><p>所有單位皆可閱讀的公司資安基本規範。</p><b>開始閱讀 →</b></button>`;
    document.getElementById("knowledge-document-table").innerHTML = renderKnowledgeRows(unit.knowledge);
    document.getElementById("unit-course-tag").textContent = persona.unit === "global" ? "跨單位管理" : `${unit.label} 部門必修`;
    document.getElementById("unit-course-title").textContent = unit.courseTitle;
    document.getElementById("unit-course-description").textContent = unit.courseDescription;
    document.getElementById("unit-course-owner").textContent = unit.courseOwner;
    document.getElementById("admin-role-eyebrow").textContent = `Administration・${persona.role}`;
    document.getElementById("admin-page-title").textContent = persona.unit === "global" ? "全公司管理總覽" : `${unit.label} 管理總覽`;
    document.getElementById("admin-page-description").textContent = persona.unit === "global"
      ? "目前可查看與管理所有單位；可再由左側選單進入各管理功能。"
      : `功能與 Super Admin 相同，但資料與操作範圍限於 ${unit.label}。`;
    document.getElementById("course-admin-title").textContent = persona.unit === "global" ? "全公司課程與題庫" : `${unit.label} 課程與題庫`;
    document.getElementById("course-admin-description").textContent = persona.unit === "global"
      ? "建立全公司或指定單位課程，並維護題庫與考試規則。"
      : `建立及維護 ${unit.label} 的課程、串流門檻、題庫與考試規則。`;
    document.getElementById("admin-course-title").value = unit.courseTitle;
    document.getElementById("admin-course-code").value = unit.courseCode;
    document.getElementById("admin-course-description").value = unit.courseDescription;
    document.getElementById("admin-completion-label").textContent = persona.unit === "global" ? "全公司課程完成率" : `${unit.label} 課程完成率`;
    document.getElementById("admin-completion-value").textContent = `${adminData.rate}%`;
    document.getElementById("admin-completion-count").textContent = adminData.count;
    document.getElementById("admin-published-count").textContent = String(adminData.published);
    document.getElementById("admin-pending-review-count").textContent = String(adminData.pending);
    document.getElementById("admin-progress-title").textContent = adminData.title;
    document.getElementById("admin-progress-fill").style.width = `${adminData.rate}%`;
    document.getElementById("admin-progress-value").textContent = `${adminData.rate}%`;
    document.getElementById("admin-department-list").innerHTML = renderDepartmentProgress(adminData.rows);
    const watermark = document.querySelector(".document-watermark");
    watermark.textContent = `${persona.name} · ${persona.account} · 公開展示資料・非真實帳號 · ${persona.name} · ${persona.account} · 公開展示資料・非真實帳號`;
    sessionStorage.setItem("xms-persona", currentPersonaKey);
    if (redirect) route(persona.admin ? "admin" : "home");
  }

  function questionWeights(input) {
    const questions = Array.isArray(input) ? input : Array.from({ length: input }, () => ({ type: "single" }));
    const raw = questions.map(question => scoreMode === "weighted" ? typeWeights[question.type] : 1);
    const total = raw.reduce((sum, value) => sum + value, 0);
    const exact = raw.map(value => value * 100 / total);
    const points = exact.map(value => Math.floor(value));
    let remainder = 100 - points.reduce((sum, value) => sum + value, 0);
    const order = exact.map((value, index) => ({ index, fraction: value - points[index] })).sort((a, b) => b.fraction - a.fraction || a.index - b.index);
    for (let index = 0; index < remainder; index += 1) points[order[index].index] += 1;
    return points;
  }

  function enterApp(channel) {
    currentEntryChannel = channel;
    loginScreen.hidden = true;
    appShell.hidden = false;
    sessionStorage.setItem("xms-entry-channel", channel);
    applyPersona(document.getElementById("demo-persona").value);
    route(personas[currentPersonaKey].admin ? "admin" : "home");
    notify(channel === "portal" ? "已接收入口網站登入資訊，歡迎進入 Example Corp XMS" : "AD 驗證成功，歡迎進入 Example Corp XMS");
  }

  function logout() {
    stopTimer();
    stopVideo();
    appShell.hidden = true;
    loginScreen.hidden = false;
    sidebar.classList.remove("open");
    sessionStorage.removeItem("xms-entry-channel");
    window.scrollTo(0, 0);
  }

  function route(name) {
    let resolvedName = name === "exam-admin" ? "course-admin" : name;
    if (adminRoutes.includes(resolvedName) && !personas[currentPersonaKey].admin) {
      notify("目前身分沒有管理後台權限；已返回首頁");
      resolvedName = "home";
    }
    pages.forEach(page => page.classList.toggle("active", page.dataset.page === resolvedName));
    const mainRoute = ["article"].includes(resolvedName) ? "knowledge" : ["course", "exam-intro", "exam", "result"].includes(resolvedName) ? "learning" : resolvedName;
    navItems.forEach(item => item.classList.toggle("active", item.dataset.route === mainRoute));
    sidebar.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.location.hash = resolvedName;
  }

  function organizeAdminPages() {
    const auditTarget = document.getElementById("audit-admin-target");
    const notificationsTarget = document.getElementById("notifications-admin-target");
    const whitelistTarget = document.getElementById("whitelist-admin-target");
    const accessTarget = document.getElementById("access-admin-target");
    const auditCard = document.querySelector('[data-admin-section="audit"]');
    const coverageCard = document.querySelector('[data-admin-section="coverage"]');
    const notificationCard = document.querySelector('[data-admin-section="notifications"]');
    const whitelistCard = document.querySelector('[data-admin-section="whitelist"]');
    const accessCard = document.querySelector('[data-admin-section="access"]');
    auditTarget.append(auditCard, coverageCard);
    notificationsTarget.append(notificationCard);
    whitelistTarget.append(whitelistCard);
    accessTarget.append(accessCard);
    document.getElementById("admin-governance-source").remove();
  }

  function isAnswered(answer, type) {
    return type === "multiple" ? Array.isArray(answer) && answer.length > 0 : answer !== null && answer !== undefined;
  }

  function isCorrect(question, answer) {
    const selected = question.type === "multiple" ? [...(answer || [])].sort((a, b) => a - b) : [answer];
    const expected = [...question.answer].sort((a, b) => a - b);
    return selected.length === expected.length && selected.every((value, index) => value === expected[index]);
  }

  function renderQuestion() {
    const question = activeQuestions[currentQuestion];
    const weights = questionWeights(activeQuestions);
    document.getElementById("question-number").textContent = `第 ${currentQuestion + 1} 題`;
    document.getElementById("question-meta").textContent = `${typeLabels[question.type]}・${weights[currentQuestion]} 分`;
    document.getElementById("question-text").textContent = question.text;
    document.getElementById("answer-options").innerHTML = question.options.map((option, index) => {
      const selected = question.type === "multiple" ? (answers[currentQuestion] || []).includes(index) : answers[currentQuestion] === index;
      return `<label class="${selected ? "selected" : ""}"><input type="${question.type === "multiple" ? "checkbox" : "radio"}" name="answer" value="${index}" ${selected ? "checked" : ""}><b>${question.type === "tf" ? (index === 0 ? "O" : "X") : String.fromCharCode(65 + index)}</b><span>${escapeHtml(option)}</span></label>`;
    }).join("");
    document.getElementById("prev-question").disabled = currentQuestion === 0;
    document.getElementById("next-question").hidden = currentQuestion === activeQuestions.length - 1;
    document.getElementById("submit-exam").hidden = currentQuestion !== activeQuestions.length - 1;
    renderQuestionDots();
  }

  function renderQuestionDots() {
    document.getElementById("question-dots").innerHTML = activeQuestions.map((question, index) => `<button type="button" data-question="${index}" class="${index === currentQuestion ? "current" : ""} ${isAnswered(answers[index], question.type) ? "answered" : ""}">${index + 1}</button>`).join("");
  }

  function saveAnswer(index, checked) {
    const question = activeQuestions[currentQuestion];
    if (question.type === "multiple") {
      const selected = new Set(answers[currentQuestion] || []);
      if (checked) selected.add(index); else selected.delete(index);
      answers[currentQuestion] = [...selected].sort((a, b) => a - b);
    } else answers[currentQuestion] = index;
    localStorage.setItem("xms-prototype-answers", JSON.stringify(answers));
    const saveText = document.getElementById("save-text");
    const saveDot = document.getElementById("save-dot");
    saveText.textContent = "儲存中…";
    saveDot.style.background = "#e89424";
    window.setTimeout(() => { saveText.textContent = "答案已自動儲存"; saveDot.style.background = "#18815f"; }, 350);
    renderQuestion();
  }

  function startTimer() {
    stopTimer();
    const timerPanel = document.querySelector(".exam-top .timer");
    timerPanel.hidden = timeLimitMode === "unlimited";
    if (timeLimitMode === "unlimited") return;
    timerSeconds = timeLimitMinutes * 60;
    updateTimer();
    timerHandle = window.setInterval(() => { timerSeconds -= 1; updateTimer(); if (timerSeconds <= 0) submitExam(); }, 1000);
  }
  function updateTimer() {
    const minutes = Math.floor(timerSeconds / 60).toString().padStart(2, "0");
    const seconds = (timerSeconds % 60).toString().padStart(2, "0");
    document.getElementById("timer").textContent = `${minutes}:${seconds}`;
  }
  function stopTimer() { if (timerHandle) window.clearInterval(timerHandle); timerHandle = null; }

  function beginExam() {
    drawCount = Math.min(Math.max(1, drawCount), questionBank.length);
    activeQuestions = shuffle(questionBank).slice(0, drawCount);
    answers = activeQuestions.map(question => question.type === "multiple" ? [] : null);
    currentQuestion = 0;
    attemptCount += 1;
    localStorage.removeItem("xms-prototype-answers");
    renderQuestion();
    route("exam");
    startTimer();
    notify(`已從 ${questionBank.length} 題題庫隨機抽出 ${drawCount} 題`);
  }

  function answerLabels(question, answer) {
    if (!isAnswered(answer, question.type)) return "未作答";
    const indexes = question.type === "multiple" ? answer : [answer];
    return indexes.map(index => `${question.type === "tf" ? (index === 0 ? "O" : "X") : String.fromCharCode(65 + index)}. ${question.options[index]}`).join("、");
  }

  function renderReview() {
    document.getElementById("review-list").innerHTML = activeQuestions.map((question, index) => {
      const correct = isCorrect(question, answers[index]);
      return `<article class="review-item ${correct ? "" : "incorrect"}"><header><strong>第 ${index + 1} 題・${typeLabels[question.type]}</strong><span>${correct ? "答對" : "答錯"}</span></header><h3>${escapeHtml(question.text)}</h3><p><strong>你的答案：</strong>${escapeHtml(answerLabels(question, answers[index]))}</p><p><strong>標準答案：</strong>${escapeHtml(answerLabels(question, question.type === "multiple" ? question.answer : question.answer[0]))}</p><p><strong>詳解：</strong>${escapeHtml(question.explanation)}</p></article>`;
    }).join("");
  }

  function submitExam() {
    const unanswered = answers.filter((answer, index) => !isAnswered(answer, activeQuestions[index].type)).length;
    if (unanswered && !window.confirm(`尚有 ${unanswered} 題未作答，仍要交卷嗎？`)) return;
    stopTimer();
    const weights = questionWeights(activeQuestions);
    const correct = activeQuestions.reduce((count, question, index) => count + (isCorrect(question, answers[index]) ? 1 : 0), 0);
    lastScore = activeQuestions.reduce((score, question, index) => score + (isCorrect(question, answers[index]) ? weights[index] : 0), 0);
    const passed = lastScore >= 80;
    document.getElementById("score-value").textContent = String(lastScore);
    document.getElementById("correct-count").textContent = `${correct} / ${activeQuestions.length}`;
    document.getElementById("certificate-score").textContent = `${lastScore} 分`;
    document.getElementById("record-score").textContent = `${lastScore} 分`;
    document.getElementById("record-attempts").textContent = `${attemptCount} / 2`;
    document.getElementById("result-icon").textContent = passed ? "✓" : "×";
    document.getElementById("result-icon").classList.toggle("fail", !passed);
    document.getElementById("result-title").textContent = passed ? "恭喜通過測驗" : "這次尚未通過";
    document.getElementById("result-message").textContent = passed ? "成績、完訓紀錄與電子證書已同步歸檔。" : "請查看錯題詳解，再重新隨機抽題補考。";
    document.getElementById("pass-actions").hidden = !passed;
    document.getElementById("fail-actions").hidden = passed || attemptCount >= 2;
    document.getElementById("email-notice").hidden = !passed;
    if (passed) {
      document.getElementById("learning-completion-rate").textContent = "67%";
      document.getElementById("learning-completion-text").textContent = "已完成 2 / 3 門";
      document.getElementById("learning-pending-count").textContent = "1";
      document.getElementById("audit-current-score").textContent = `${lastScore} 分`;
      document.getElementById("audit-current-status").textContent = "已完訓";
    }
    renderReview();
    route("result");
  }

  function updatePoolMetrics() {
    drawCount = Math.min(drawCount, questionBank.length);
    ["admin-pool-count", "learning-pool-count", "intro-pool-size"].forEach(id => { const element = document.getElementById(id); if (element) element.textContent = String(questionBank.length); });
    ["learning-draw-count", "intro-draw-count"].forEach(id => { const element = document.getElementById(id); if (element) element.textContent = String(drawCount); });
    const drawInput = document.getElementById("admin-draw-count");
    drawInput.max = String(questionBank.length);
    drawInput.value = String(drawCount);
    const previewQuestions = questionBank.slice(0, drawCount);
    const previewPoints = questionWeights(previewQuestions);
    const uniqueWeights = [...new Set(previewPoints)];
    document.getElementById("admin-points-summary").textContent = scoreMode === "weighted" ? `題型權重配分：${previewPoints.join("／")} 分（合計 100）` : uniqueWeights.length === 1 ? `${drawCount} 題，每題 ${uniqueWeights[0]} 分` : `${drawCount} 題，配分 ${uniqueWeights.join("／")} 分`;
  }

  function renderAdminOptionEditor() {
    const type = document.getElementById("admin-question-type").value;
    const options = type === "tf" ? ["正確", "錯誤"] : ["透過正式管道通報", "直接回覆寄件者", "轉寄到私人信箱", "忽略所有警示"];
    document.getElementById("admin-option-editor").innerHTML = options.map((option, index) => `<label class="admin-option-row"><input type="${type === "multiple" ? "checkbox" : "radio"}" name="admin-correct" value="${index}" ${index === 0 ? "checked" : ""}><input type="text" value="${escapeHtml(option)}" ${type === "tf" ? "readonly" : ""} aria-label="選項 ${index + 1}"></label>`).join("");
  }

  function addQuestion(event) {
    event.preventDefault();
    const type = document.getElementById("admin-question-type").value;
    const rows = [...document.querySelectorAll("#admin-option-editor .admin-option-row")];
    const options = rows.map(row => row.querySelector('input[type="text"]').value.trim());
    const answer = rows.map((row, index) => row.querySelector('input[type="radio"],input[type="checkbox"]').checked ? index : -1).filter(index => index >= 0);
    const text = document.getElementById("admin-question-text").value.trim();
    const explanation = document.getElementById("admin-question-explanation").value.trim();
    if (!text || !explanation || answer.length === 0 || options.some(option => !option)) { notify("請完整填寫題幹、選項、正確答案與詳解"); return; }
    questionBank.push({ id: questionBank.length + 1, type, text, options, answer, explanation });
    updatePoolMetrics();
    notify(`新${typeLabels[type]}已加入題庫，目前共 ${questionBank.length} 題`);
  }

  function publishCourse(event) {
    event.preventDefault();
    const title = document.getElementById("admin-course-title").value.trim();
    const code = document.getElementById("admin-course-code").value.trim();
    const audience = document.getElementById("admin-course-audience").value;
    const passScore = document.getElementById("admin-course-pass").value;
    const minimumWatch = Number(document.getElementById("admin-watch-ratio").value);
    const seekPolicy = document.getElementById("admin-seek-policy").value;
    const description = document.getElementById("admin-course-description").value.trim();
    if (!title || !code || !description || Number.isNaN(minimumWatch)) { notify("請完整填寫課程資料"); return; }
    const card = document.createElement("article");
    card.className = "course-card priority";
    card.innerHTML = `<div class="course-cover security"><span>${escapeHtml(audience)}</span><b>▶</b></div><div class="course-info"><div class="course-tags"><span>新發布</span><em>尚未設定截止日</em></div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p><div class="course-feature-line"><span>${escapeHtml(code)}</span><span>觀看需超過 ${minimumWatch}%・${seekPolicy === "allow" ? "允許快轉" : "禁止快轉"}</span><span>${escapeHtml(passScore)} 分及格</span></div><button class="button secondary full" type="button">查看課程</button></div>`;
    document.getElementById("course-grid").prepend(card);
    notify(`課程「${title}」已發布：內部串流、觀看需超過 ${minimumWatch}%`);
  }

  function updateVideoDisplay() {
    const minutes = Math.floor(videoSeconds / 60).toString().padStart(2, "0");
    const seconds = (videoSeconds % 60).toString().padStart(2, "0");
    document.getElementById("video-time").textContent = `${minutes}:${seconds} / 10:00`;
    document.getElementById("video-progress").value = String(videoSeconds);
    localStorage.setItem("xms-video-last-position", String(videoSeconds));
    const ratio = watchedSeconds.size / 600 * 100;
    const unlocked = ratio > watchThreshold;
    document.getElementById("watch-ratio").textContent = `有效觀看 ${ratio.toFixed(2)}%`;
    document.getElementById("watch-meter-fill").style.width = `${ratio}%`;
    document.getElementById("watch-ring").style.setProperty("--percent", Math.round(ratio));
    document.getElementById("watch-ring-value").textContent = `${Math.round(ratio)}%`;
    document.getElementById("watch-policy-title").textContent = unlocked ? "已達應試門檻" : "尚未達應試門檻";
    const gate = document.getElementById("exam-gate-button");
    gate.classList.toggle("locked", !unlocked);
    document.getElementById("exam-gate-title").textContent = unlocked ? (watchCycle > 1 ? "已取得補考資格" : "已取得考試資格") : `觀看比例超過 ${watchThreshold}% 後開放測驗`;
    document.getElementById("exam-gate-meta").textContent = unlocked ? `${ratio.toFixed(2)}% 已通過・${timeLimitMode === "unlimited" ? "不限制時間" : `限時 ${timeLimitMinutes} 分鐘`}` : `尚差 ${Math.max(0, watchThreshold - ratio + 0.01).toFixed(2)}%・${timeLimitMode === "unlimited" ? "不限制時間" : `限時 ${timeLimitMinutes} 分鐘`}`;
    document.getElementById("exam-gate-action").textContent = unlocked ? "查看規則 →" : "尚未開放";
    document.getElementById("watch-cycle-label").textContent = `${watchCycle > 1 ? "補考" : "初考"}觀看週期 #${watchCycle}`;
  }
  function stopVideo() { if (videoHandle) window.clearInterval(videoHandle); videoHandle = null; const toggle = document.getElementById("video-toggle"); if (toggle) toggle.textContent = "▶"; }
  function toggleVideo() {
    if (videoHandle) { stopVideo(); return; }
    document.getElementById("video-toggle").textContent = "Ⅱ";
    videoHandle = window.setInterval(() => { watchedSeconds.add(Math.floor(videoSeconds)); videoSeconds = Math.min(600, videoSeconds + 1); updateVideoDisplay(); if (videoSeconds >= 600) stopVideo(); }, 1000);
  }

  function resetForRetry() {
    stopVideo();
    watchCycle += 1;
    watchedSeconds = new Set();
    videoSeconds = 0;
    updateVideoDisplay();
    document.getElementById("exam-agreement").checked = false;
    document.getElementById("start-exam").disabled = true;
    route("course");
    notify("已建立新的補考觀看週期；重新超過觀看門檻後才可補考");
  }

  function updateExamRuleControls() {
    timeLimitMode = document.getElementById("admin-time-mode").value;
    timeLimitMinutes = Math.max(1, Number(document.getElementById("admin-time-minutes").value) || 30);
    scoreMode = document.getElementById("admin-score-mode").value;
    typeWeights.tf = Math.max(1, Number(document.getElementById("weight-tf").value) || 1);
    typeWeights.single = Math.max(1, Number(document.getElementById("weight-single").value) || 1);
    typeWeights.multiple = Math.max(1, Number(document.getElementById("weight-multiple").value) || 1);
    document.getElementById("admin-time-minutes-field").hidden = timeLimitMode === "unlimited";
    document.getElementById("type-weight-settings").hidden = scoreMode !== "weighted";
    document.getElementById("intro-time-limit").textContent = timeLimitMode === "unlimited" ? "不限時" : `${timeLimitMinutes} 分`;
    updatePoolMetrics();
    updateVideoDisplay();
  }

  function exportExcelDetail(kind) {
    if (kind === "dashboard") {
      const link = document.createElement("a");
      link.href = "downloads/XMS_公開版_考試歷程明細_範例.xlsx";
      link.download = "XMS_公開版_考試歷程明細_範例.xlsx";
      link.click();
      notify("已下載 Dashboard 明細範例，包含個人初考、補考、觀看週期與 Email 通知紀錄");
      return;
    }
    if (kind === "notifications") {
      const notificationRows = [
        ["通知紀錄 ID", "AD 不可變識別碼", "AD 帳號", "姓名快照", "收件者 Email 快照", "Email 來源", "發送原因", "課程代碼", "關聯紀錄", "排程時間", "實際發送時間", "投遞結果", "重試次數", "供應商訊息 ID", "錯誤碼", "建立來源", "保存政策"],
        ["DEMO-MAIL-0003", "DEMO-USER-ID-002", "demo.cs.user", "示範員工乙", "demo.cs.user@example.com", "AD mail", "補考資格開放", "DEMO-SEC-001", "DEMO-ATTEMPT-0001", "2026-11-10 09:05:00", "2026-11-10 09:05:12", "已送達", "0", "DEMO-MSG-0003", "", "補考規則引擎", "永久"],
        ["DEMO-MAIL-0002", "DEMO-USER-ID-003", "demo.user02", "示範員工丙", "demo.user02@example.com", "AD mail", "未完訓提醒", "DEMO-SEC-001", "DEMO-ENROLL-0002", "2026-11-10 08:30:00", "2026-11-10 08:34:26", "重試後送達", "1", "DEMO-MSG-0002", "DEMO-SMTP-RETRY", "排程通知", "永久"],
        ["DEMO-MAIL-0001", "DEMO-USER-ID-001", "demo.admin", "示範管理員", "demo.admin@example.com", "AD mail", "考試截止前 3 天", "DEMO-SEC-001", "DEMO-ENROLL-0001", "2026-11-09 17:40:00", "2026-11-09 17:40:08", "已送達", "0", "DEMO-MSG-0001", "", "排程通知", "永久"]
      ];
      const xmlRows = notificationRows.map(row => `<Row>${row.map(cell => `<Cell><Data ss:Type="String">${escapeHtml(cell)}</Data></Cell>`).join("")}</Row>`).join("");
      const xml = `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Email通知歷程"><Table>${xmlRows}</Table></Worksheet></Workbook>`;
      const link = document.createElement("a");
      link.download = "XMS-email-notification-history-20261110.xls";
      link.href = URL.createObjectURL(new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8" }));
      link.click();
      URL.revokeObjectURL(link.href);
      notify("已匯出逐封 Email 通知歷程，包含發送時間、原因、AD 與 Email 快照、投遞結果及訊息 ID");
      return;
    }
    if (kind === "unit-head-mappings") {
      const mappingRows = [
        ["映射紀錄 ID", "AD 安全群組", "XMS 角色", "管理單位範圍", "授權來源", "狀態", "成員數", "最後同步時間", "建立者", "生效時間", "撤銷時間", "保存政策"],
        ["DEMO-MAP-001", "DEMO-XMS-UNITHEAD-HR", "Unit Head", "HR 及下層", "AD_GROUP", "有效", "2", "2026-11-11 09:50:00", "Super Admin", "2026-11-01 10:00:00", "", "永久"],
        ["DEMO-MAP-002", "DEMO-XMS-UNITHEAD-CS", "Unit Head", "客服部及下層", "AD_GROUP", "有效", "3", "2026-11-11 09:50:00", "Super Admin", "2026-11-01 10:05:00", "", "永久"]
      ];
      const xmlRows = mappingRows.map(row => `<Row>${row.map(cell => `<Cell><Data ss:Type="String">${escapeHtml(cell)}</Data></Cell>`).join("")}</Row>`).join("");
      const xml = `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Unit Head群組映射"><Table>${xmlRows}</Table></Worksheet></Workbook>`;
      const link = document.createElement("a");
      link.download = "XMS-unit-head-ad-group-mappings-20261111.xls";
      link.href = URL.createObjectURL(new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8" }));
      link.click();
      URL.revokeObjectURL(link.href);
      notify("已匯出 Unit Head AD 群組映射歷程，包含單位範圍、同步狀態與生效資訊");
      return;
    }
    if (kind === "whitelist") {
      const exemptionRows = [
        ["白名單 ID", "對象類型", "對象", "部門代碼", "包含下層", "免除範圍", "課程／考試代碼", "免除教材", "免除考試", "原因", "建立角色", "建立者", "建立時間", "狀態", "保存政策"],
        ["DEMO-EXEMPT-001", "個人", "demo.executive", "", "否", "全部課程與考試", "ALL", "是", "是", "職務核准", "Super Admin", "demo.admin", "2026-11-11 09:00:00", "有效", "永久"],
        ["DEMO-EXEMPT-002", "個人", "demo.user03", "", "否", "指定課程與考試", "DEMO-SEC-001", "是", "是", "出差外派", "Unit Head", "demo.hr.head", "2026-11-11 09:20:00", "有效", "永久"],
        ["DEMO-EXEMPT-003", "部門", "HR", "HR", "是", "指定課程與考試", "DEMO-HR-003", "是", "是", "年度教育訓練專案豁免", "Super Admin", "demo.admin", "2026-11-11 10:45:00", "有效", "永久"]
      ];
      const xmlRows = exemptionRows.map(row => `<Row>${row.map(cell => `<Cell><Data ss:Type="String">${escapeHtml(cell)}</Data></Cell>`).join("")}</Row>`).join("");
      const xml = `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="免修免考白名單"><Table>${xmlRows}</Table></Worksheet></Workbook>`;
      const link = document.createElement("a");
      link.download = "XMS-training-exemption-whitelist-20261111.xls";
      link.href = URL.createObjectURL(new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8" }));
      link.click();
      URL.revokeObjectURL(link.href);
      notify("已匯出個人與部門免修／免考白名單明細");
      return;
    }
    const rows = [
      ["員工帳號", "姓名", "單位快照", "課程版本", "觀看週期", "有效觀看率", "應試次數", "成績", "白名單範圍", "狀態", "保存政策", "事件時間"],
      ["demo.cs.user", "示範員工乙", "營運單位 A", "DEMO-SEC-001-v3", "1", "93.50%", "1", "65", "", "待重新觀看", "永久", "2026-11-09 14:32:10"],
      ["demo.user02", "示範員工丙", "營運單位 B", "DEMO-SEC-001-v3", "1", "46.20%", "0", "", "", "未完訓", "永久", "2026-11-09 16:08:22"],
      ["demo.admin", "示範管理員", "資訊部", "DEMO-SEC-001-v3", String(watchCycle), `${(watchedSeconds.size / 6).toFixed(2)}%`, String(attemptCount), String(lastScore), "", "進行中", "永久", "2026-11-10 09:15:00"]
    ];
    const xmlRows = rows.map(row => `<Row>${row.map(cell => `<Cell><Data ss:Type="String">${escapeHtml(cell)}</Data></Cell>`).join("")}</Row>`).join("");
    const xml = `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="${escapeHtml(kind)}明細"><Table>${xmlRows}</Table></Worksheet></Workbook>`;
    const link = document.createElement("a");
    link.download = `XMS-${kind}-detail-20261110.xls`;
    link.href = URL.createObjectURL(new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8" }));
    link.click();
    URL.revokeObjectURL(link.href);
    notify(`已匯出「${kind}」底層明細，包含人員、單位快照、觀看週期與每次成績`);
  }

  function setWhitelistScope(scope) {
    const effectiveScope = scope === "department" && currentPersonaKey === "super_admin" ? "department" : "person";
    document.querySelectorAll("[data-whitelist-scope]").forEach(button => button.classList.toggle("active", button.dataset.whitelistScope === effectiveScope));
    document.getElementById("whitelist-person-field").hidden = effectiveScope !== "person";
    document.getElementById("whitelist-department-field").hidden = effectiveScope !== "department";
  }

  function updateWhitelistRuleScope() {
    document.getElementById("whitelist-exam-field").hidden = document.getElementById("whitelist-rule-scope").value !== "specific";
  }

  function addWhitelistEntry() {
    const scope = document.querySelector("[data-whitelist-scope].active").dataset.whitelistScope;
    const ruleScope = document.getElementById("whitelist-rule-scope").value;
    const exemptionTarget = ruleScope === "all" ? "全部課程與考試" : document.getElementById("whitelist-exam").value;
    const user = document.getElementById("whitelist-user").value.trim();
    const reason = document.getElementById("whitelist-reason").value.trim();
    if (!reason) { notify("請填寫免修／免考原因"); return; }
    if (scope === "person" && !user) { notify("請輸入 AD 帳號或姓名"); return; }
    if (scope === "department" && currentPersonaKey !== "super_admin") { notify("只有 Super Admin 可以設定部門白名單"); return; }
    const row = document.createElement("div");
    if (scope === "department") {
      const department = document.getElementById("whitelist-department").value;
      const includeChildren = document.getElementById("whitelist-include-children").checked;
      row.innerHTML = `<span><strong>${escapeHtml(department)}（部門）</strong><small>${escapeHtml(exemptionTarget)}・全部成員${includeChildren ? "及下層單位" : ""}・教材＋考試免除・${escapeHtml(reason)}・Super Admin 建立</small></span><em class="audit-status pass">${ruleScope === "all" ? "全域免修" : "指定免修"}</em>`;
      notify(`已建立 ${department} 部門白名單，免除範圍：${exemptionTarget}`);
    } else {
      row.innerHTML = `<span><strong>${escapeHtml(user)}</strong><small>${escapeHtml(exemptionTarget)}・教材＋考試免除・${escapeHtml(reason)}・${currentPersonaKey === "super_admin" ? "Super Admin" : "Unit Head"} 建立</small></span><em class="audit-status pass">${ruleScope === "all" ? "全域免修" : "指定免修"}</em>`;
      notify(`已加入白名單，免除範圍：${exemptionTarget}`);
    }
    document.getElementById("whitelist-list").prepend(row);
    document.getElementById("whitelist-user").value = "";
    document.getElementById("whitelist-reason").value = "";
  }

  function addUnitHeadMapping() {
    if (currentPersonaKey !== "super_admin") { notify("只有 Super Admin 可以設定 Unit Head"); return; }
    const groupInput = document.getElementById("mapping-group-name");
    const groupName = groupInput.value.trim();
    const unitName = document.getElementById("mapping-unit").value;
    if (!groupName) { notify("請先選擇 AD 群組"); return; }
    const row = document.createElement("div");
    row.innerHTML = `<span><strong>${escapeHtml(unitName)} Unit Head</strong><small>AD 群組：${escapeHtml(groupName)}</small></span><em class="audit-status late">等待同步</em>`;
    document.getElementById("unit-head-mapping-list").prepend(row);
    const count = document.getElementById("mapping-active-count");
    count.textContent = String(Number(count.textContent) + 1);
    groupInput.value = "";
    notify("設定已儲存；同步後群組成員會自動取得 Unit Head 權限");
  }

  function sendTestEmail() {
    const recipient = document.getElementById("email-test-recipient").value.trim();
    if (!recipient || !recipient.includes("@")) { notify("請輸入有效的測試收件信箱"); return; }
    const row = document.createElement("div");
    row.innerHTML = `<span><strong>2026/11/11 11:20・系統測試郵件</strong><small>Super Admin・${escapeHtml(recipient)}・SYSTEM-EMAIL-TEST・DEMO-MSG-TEST</small></span><em class="audit-status pass">已送達</em>`;
    document.getElementById("notification-history").prepend(row);
    notify(`測試信已送達 ${recipient}，投遞紀錄已保存`);
  }

  function downloadCertificate() {
    const canvas = document.createElement("canvas");
    canvas.width = 1600; canvas.height = 1030;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fffefa"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#17305a"; ctx.lineWidth = 12; ctx.strokeRect(35, 35, 1530, 960);
    ctx.strokeStyle = "#8da4c5"; ctx.lineWidth = 2; ctx.strokeRect(58, 58, 1484, 914);
    ctx.fillStyle = "#14213d"; ctx.fillRect(0, 0, 120, 120); ctx.fillRect(1480, 910, 120, 120);
    ctx.textAlign = "center"; ctx.fillStyle = "#17305a"; ctx.font = "700 26px Microsoft JhengHei, sans-serif"; ctx.fillText("EXAMPLE CORP", 800, 125);
    ctx.fillStyle = "#7d899b"; ctx.font = "18px Georgia, serif"; ctx.fillText("CERTIFICATE OF COMPLETION", 800, 205);
    ctx.fillStyle = "#17305a"; ctx.font = "700 76px Microsoft JhengHei, sans-serif"; ctx.fillText("合 格 證 明", 800, 315);
    ctx.fillStyle = "#7d899b"; ctx.font = "24px Microsoft JhengHei, sans-serif"; ctx.fillText("茲證明", 800, 390);
    ctx.fillStyle = "#172033"; ctx.font = "700 62px Microsoft JhengHei, sans-serif"; ctx.fillText("王 小 明", 800, 485);
    ctx.fillStyle = "#7d899b"; ctx.font = "24px Microsoft JhengHei, sans-serif"; ctx.fillText("已完成年度必修課程並通過測驗", 800, 550);
    ctx.fillStyle = "#1e63d6"; ctx.font = "700 40px Microsoft JhengHei, sans-serif"; ctx.fillText("2026 資訊安全認知課程", 800, 625);
    ctx.strokeStyle = "#c8d2e0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(270, 685); ctx.lineTo(1330, 685); ctx.stroke();
    ctx.fillStyle = "#7d899b"; ctx.font = "18px Microsoft JhengHei, sans-serif"; ctx.fillText("合格日期", 430, 740); ctx.fillText("測驗成績", 800, 740); ctx.fillText("證明編號", 1170, 740);
    ctx.fillStyle = "#172033"; ctx.font = "700 22px Microsoft JhengHei, sans-serif"; ctx.fillText("2026 年 10 月 28 日", 430, 780); ctx.fillText(`${lastScore} 分`, 800, 780); ctx.fillText("DEMO-CERT-0001", 1170, 780);
    ctx.fillStyle = "#50617a"; ctx.font = "20px Microsoft JhengHei, sans-serif"; ctx.fillText("資訊安全主管", 430, 900); ctx.fillText("內網驗證 QR", 1170, 900);
    const link = document.createElement("a"); link.download = "Example-Corp-XMS-2026-資訊安全合格證明.png"; link.href = canvas.toDataURL("image/png"); link.click();
    notify("PNG 證明已產生並開始下載");
  }

  document.getElementById("ad-login-form").addEventListener("submit", event => { event.preventDefault(); enterApp("ad"); });
  document.getElementById("portal-login").addEventListener("click", () => enterApp("portal"));
  document.getElementById("demo-persona").addEventListener("change", event => applyPersona(event.target.value));
  document.getElementById("active-persona-select").addEventListener("change", event => {
    applyPersona(event.target.value, true);
    notify(`已切換為 ${personas[currentPersonaKey].role}，內容與管理範圍已重新套用`);
  });
  document.getElementById("logout-button").addEventListener("click", logout);
  document.getElementById("mobile-menu").addEventListener("click", () => sidebar.classList.toggle("open"));
  document.getElementById("exam-agreement").addEventListener("change", event => { document.getElementById("start-exam").disabled = !event.target.checked; });
  document.getElementById("start-exam").addEventListener("click", beginExam);
  document.getElementById("prev-question").addEventListener("click", () => { if (currentQuestion > 0) { currentQuestion -= 1; renderQuestion(); } });
  document.getElementById("next-question").addEventListener("click", () => { if (currentQuestion < activeQuestions.length - 1) { currentQuestion += 1; renderQuestion(); } });
  document.getElementById("submit-exam").addEventListener("click", submitExam);
  document.getElementById("retry-exam").addEventListener("click", resetForRetry);
  document.getElementById("demo-answers").addEventListener("click", () => { answers = activeQuestions.map(question => question.type === "multiple" ? [...question.answer] : question.answer[0]); renderQuestion(); notify("已填入本卷示範答案，可前往最後一題交卷"); });
  document.getElementById("download-png").addEventListener("click", downloadCertificate);
  document.getElementById("print-certificate").addEventListener("click", () => window.print());
  document.getElementById("admin-question-type").addEventListener("change", renderAdminOptionEditor);
  document.getElementById("admin-question-form").addEventListener("submit", addQuestion);
  document.getElementById("admin-course-form").addEventListener("submit", publishCourse);
  document.getElementById("admin-draw-count").addEventListener("input", event => { drawCount = Math.min(Math.max(1, Number(event.target.value) || 1), questionBank.length); updatePoolMetrics(); });
  document.getElementById("admin-time-mode").addEventListener("change", updateExamRuleControls);
  document.getElementById("admin-time-minutes").addEventListener("input", updateExamRuleControls);
  document.getElementById("admin-score-mode").addEventListener("change", updateExamRuleControls);
  ["weight-tf", "weight-single", "weight-multiple"].forEach(id => document.getElementById(id).addEventListener("input", updateExamRuleControls));
  document.getElementById("save-random-rule").addEventListener("click", () => notify(`已儲存規則：${timeLimitMode === "unlimited" ? "不限時" : `${timeLimitMinutes} 分鐘`}、${scoreMode === "weighted" ? "題型權重配分" : "平均配分"}、補考前重新觀看`));
  document.getElementById("preview-random-exam").addEventListener("click", () => route("exam-intro"));
  document.getElementById("send-audit-reminder").addEventListener("click", () => {
    const row = document.createElement("div");
    row.innerHTML = '<span><strong>2026/11/10 10:20・未完訓提醒</strong><small>示範員工乙・demo.cs.user・demo.cs.user@example.com・DEMO-SEC-001・DEMO-MSG-0004</small></span><em class="audit-status late">等待投遞</em>';
    document.getElementById("notification-history").prepend(row);
    notify("已建立 Email 未完訓提醒；發送原因、AD／Email 快照與投遞結果將逐人永久留存");
  });
  document.getElementById("exam-gate-button").addEventListener("click", () => { if (watchedSeconds.size / 600 * 100 > watchThreshold) route("exam-intro"); else notify(`目前有效觀看 ${(watchedSeconds.size / 600 * 100).toFixed(2)}%，需超過 ${watchThreshold}% 才可應試`); });
  document.getElementById("add-whitelist").addEventListener("click", addWhitelistEntry);
  document.querySelectorAll("[data-whitelist-scope]").forEach(button => button.addEventListener("click", () => setWhitelistScope(button.dataset.whitelistScope)));
  document.getElementById("whitelist-rule-scope").addEventListener("change", updateWhitelistRuleScope);
  document.getElementById("add-unit-head-mapping").addEventListener("click", addUnitHeadMapping);
  document.getElementById("email-system-settings-form").addEventListener("submit", event => { event.preventDefault(); notify("Email 系統設定已儲存，變更內容已寫入稽核紀錄"); });
  document.getElementById("send-test-email").addEventListener("click", sendTestEmail);
  document.getElementById("show-email-exceptions").addEventListener("click", () => notify("3 筆員工 Email 缺漏或格式錯誤，請回 AD 修正後重新同步"));
  document.getElementById("locale-select").addEventListener("change", event => { document.documentElement.lang = event.target.value; localStorage.setItem("xms-locale", event.target.value); notify(event.target.value === "en" ? "Language preference saved. Content falls back to Traditional Chinese when needed." : event.target.value === "zh-Hans" ? "语言偏好已保存；缺少译文时回退至繁体中文。" : "語系偏好已儲存；缺少譯文時回退至繁中。"); });
  document.getElementById("video-toggle").addEventListener("click", toggleVideo);
  document.getElementById("video-back").addEventListener("click", () => { videoSeconds = Math.max(0, videoSeconds - 10); updateVideoDisplay(); });
  document.getElementById("video-forward").addEventListener("click", () => { if (document.getElementById("admin-seek-policy").value === "deny_forward") { notify("本課程禁止向前快轉；仍可回看已觀看內容"); return; } videoSeconds = Math.min(600, videoSeconds + 10); updateVideoDisplay(); });
  document.getElementById("video-progress").addEventListener("input", event => { const target = Number(event.target.value); if (document.getElementById("admin-seek-policy").value === "deny_forward" && target > videoSeconds) { event.target.value = String(videoSeconds); notify("本課程禁止向前快轉；仍可回看已觀看內容"); return; } videoSeconds = target; updateVideoDisplay(); });

  document.addEventListener("click", event => {
    const routeTarget = event.target.closest("[data-route]");
    if (routeTarget) { event.preventDefault(); route(routeTarget.dataset.route); }
    const questionTarget = event.target.closest("[data-question]");
    if (questionTarget) { currentQuestion = Number(questionTarget.dataset.question); renderQuestion(); }
    const exportTarget = event.target.closest("[data-export]");
    if (exportTarget) exportExcelDetail(exportTarget.dataset.export);
  });
  document.getElementById("answer-options").addEventListener("change", event => { if (event.target.matches('input[name="answer"]')) saveAnswer(Number(event.target.value), event.target.checked); });
  document.getElementById("global-search").addEventListener("keydown", event => { if (event.key === "Enter") { route("knowledge"); notify(`顯示「${event.target.value || "全部內容"}」的搜尋結果`); } });
  document.addEventListener("keydown", event => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); document.getElementById("global-search").focus(); } });

  organizeAdminPages();
  const savedPersona = sessionStorage.getItem("xms-persona") || "hr_employee";
  applyPersona(savedPersona);
  renderAdminOptionEditor();
  updatePoolMetrics();
  updateExamRuleControls();
  document.getElementById("locale-select").value = localStorage.getItem("xms-locale") || "zh-Hant";
  updateVideoDisplay();

  const requestedEntry = new URLSearchParams(window.location.search).get("entry");
  const savedChannel = sessionStorage.getItem("xms-entry-channel");
  if (requestedEntry === "portal") enterApp("portal");
  else if (savedChannel) enterApp(savedChannel);
})();
