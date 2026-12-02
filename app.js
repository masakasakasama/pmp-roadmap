"use strict";

const phases = [
  ["受験資格の確認", "01-eligibility", [
    ["degree", 1, "学士号と証明書類を確認"],
    ["experience", 1, "重複を除き、対象期間内のプロジェクトマネジメント経験を36か月確認", "マツダでの組込み・AAOS・HMIと別OEMのIVI案件から、自分がリードした範囲を月単位で整理。"],
    ["elig-training", 1, "35時間のPM教育要件と受講予定コースを確認"]
  ]],
  ["35時間の研修", "02-training", [
    ...Array.from({ length: 7 }, (_, i) => [
      "training-" + i, 5, `研修を累計 ${(i + 1) * 5} 時間まで受講`
    ]),
    ["certificate", 0, "修了証と受講時間を保存"]
  ]],
  ["受験申請の準備", "03-application", [
    ["inventory", 2, "案件ごとの目的・期間・役割・成果を整理", "マツダのHMIとベイカレントでの別OEMのIVI案件について、自分が管理した意思決定と成果を特定する。"],
    ["english", 4, "経験記述を英語で作成", "例：I coordinated stakeholder decisions on IVI scope and tracked the resulting delivery risks."],
    ["audit", 1, "監査に備えて学位・研修の証明と経験の確認者を準備"],
    ["submit", 1, "PMIに申請を提出し、承認状況を確認"]
  ]],
  ["試験ドメイン別学習", "04-learning-overview", [
    ["known", 0, "既知分野を確認して先へ進む", "アジャイル／Scrum、ソフトウェア開発、車載組込み、ITコンサルの案件推進。"],
    ["eco", 3, "ECOのタスクを読み、PMBOKの用語と自分の実務用語を対応づける", "予測型は約40%。残りはアジャイル／ハイブリッド。設問ごとに前提のアプローチを特定する。"],
    ["people", 8, "People（人）33%：関係者の参画、対立への対応、チーム支援", "ベイカレントのIVI案件でOEMと開発側の優先順位が対立した場面を想定。まず当事者の懸念を把握し、ファシリテーションで合意を図る。", "07-people"],
    ["process", 11, "Process（プロセス）41%：統合変更管理、リスク対応、進捗の測定", "マツダのAAOS／HMI仕様変更を、予測型なら影響評価から変更承認へ、アジャイルならプロダクトオーナーとバックログ再優先化へ。ハイブリッドでは承認済み基準線と反復内の判断範囲を確認する。", "08-process"],
    ["business", 8, "Business Environment（ビジネス環境）26%：価値、順守、組織変化", "別OEMのIVIで法規・安全要件への影響を評価し、ベイカレントでの進捗報告を納期だけでなく便益指標とリスク対応に結びつける。", "09-business-environment"]
  ]],
  ["模試・弱点補強", "05-mock", [
    ["mock-mid", 4, "中盤の模試を受け、日付と得点を記録"],
    ["review-mid", 5, "誤答を分類し、ECOとPMIの判断順序を復習", "IVIの進捗遅延で即時エスカレーションしたくなる場合も、設問の権限と状況を読み、原因と対応選択肢を確認する。"],
    ["mock-late", 4, "終盤の模試を受け、日付と得点を記録"],
    ["review-late", 5, "弱点を再演習し、目標得点を確認"]
  ]],
  ["受験手続き・当日・更新", "06-exam-renewal", [
    ["book", 1, "申請承認後に受験料を支払い、試験を予約"],
    ["logistics", 1, "本人確認書類・氏名・会場経路またはオンライン環境を確認"],
    ["exam-prep", 2, "当日の時間配分と休憩を確認し、持ち物・受験環境を最終確認"],
    ["exam-done", 0, "試験を受ける"],
    ["renew", 0, "合格後の更新を管理（3年間で60 PDU）", "車載ソフトウェアやITコンサルでの学びを記録し、PMIのCCRに沿って申請する。", null, true]
  ]]
];
const tasks = phases.flatMap(([phase, , items]) => items.map(
  ([id, hours, title, note, diagram, renewal]) => ({ id, hours, title, note, diagram, renewal, phase })
));
const totalHours = tasks.reduce((sum, task) => sum + task.hours, 0);
const examTasks = tasks.filter(task => !task.renewal);
const defaults = { exam: "", hours: 9, target: 75 };
const byId = id => document.getElementById(id);
const settingsForm = byId("settings-form");
const mockForm = byId("mock-form");
const prefix = "pmp-roadmap-v1:";
const dayMs = 86400000;
let profile = "local";
let entries = read(profile);
let remoteRef;
let lastTimestamp = 0;

function read(key) {
  try { return JSON.parse(localStorage.getItem(prefix + key)) || {}; }
  catch { return {}; }
}
function persist() {
  try { localStorage.setItem(prefix + profile, JSON.stringify(entries)); }
  catch { byId("sync-status").textContent = "この端末に保存できませんでした"; }
}
function setEntries(values) {
  const at = Math.max(Date.now(), lastTimestamp + 1);
  lastTimestamp = at;
  const patch = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, { at, value }]));
  Object.assign(entries, patch);
  persist();
  if (remoteRef) sendPatch(remoteRef, patch);
  render();
}
function get(key) { return entries[key]?.value; }
function settings() {
  return Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, get(key) ?? value]));
}
function calendarDay(timestamp = Date.now()) {
  const local = new Date(timestamp);
  return Date.UTC(local.getFullYear(), local.getMonth(), local.getDate()) / dayMs;
}
function parseDay(value) { return Date.parse(value + "T00:00:00Z") / dayMs; }
function iso(day) { return new Date(day * dayMs).toISOString().slice(0, 10); }
const dateFormat = new Intl.DateTimeFormat("ja-JP", { month: "numeric", day: "numeric", timeZone: "UTC" });
function dateLabel(day) { return dateFormat.format(day * dayMs); }
function monday(day) { return day - ((day + 3) % 7 + 7) % 7; }
function hoursLabel(hours) { return (Math.round(hours * 10) / 10).toLocaleString("ja-JP") + " 時間"; }
function percent(part, whole) { return Math.round(100 * part / whole); }
function complete(task) { return Boolean(get("done-" + task.id)?.at(-1)?.done); }
function doneOn(task, day) {
  return Boolean(get("done-" + task.id)?.findLast(event => event.day <= day)?.done);
}
function mockResults() {
  return Object.keys(entries).filter(key => key.startsWith("mock-") && get(key))
    .map(key => ({ ...get(key), key })).sort((a, b) => b.day.localeCompare(a.day));
}
function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}
function progress(label, value) {
  const wrapper = element("div");
  const caption = element("div", undefined, "meter");
  caption.append(element("span", label), element("strong", value + "%"));
  const bar = element("progress");
  bar.max = 100;
  bar.value = value;
  bar.setAttribute("aria-label", label);
  wrapper.append(caption, bar);
  return wrapper;
}
function checkbox(task, archived = false) {
  const label = element("label", undefined, "check");
  const input = element("input");
  input.type = "checkbox";
  input.checked = complete(task);
  input.dataset.task = task.id;
  const description = element("span", task.title);
  if (archived) {
    const completedAt = get("done-" + task.id).at(-1).timestamp;
    description.append(element("small", new Date(completedAt).toLocaleString("ja-JP")));
  } else if (task.note) {
    description.append(element("small", task.note));
  }
  label.append(input, description);
  return label;
}
const pngDiagrams = new Set();

function illustration(name) {
  const img = element("img");
  img.alt = "";
  img.loading = "lazy";
  img.width = 900;
  img.height = 190;
  const base = "assets/" + name;
  if (pngDiagrams.has(name)) {
    img.addEventListener("error", () => { img.src = base + ".svg"; }, { once: true });
    img.src = base + ".png";
  } else {
    img.src = base + ".svg";
  }
  return img;
}

function makePlan(config) {
  const baseline = get("baseline");
  const start = baseline?.day ?? calendarDay();
  const exam = parseDay(config.exam);
  if (!Number.isFinite(exam) || exam < start) return null;
  const baselineIds = new Set(baseline?.completed ?? []);
  const remaining = examTasks.filter(task => !baselineIds.has(task.id));
  const weeks = new Map();
  const days = [];
  const weekdayHours = Math.min(1, config.hours / 5);
  let available = 0;
  for (let day = start; day <= exam; day++) {
    const key = monday(day);
    if (!weeks.has(key)) weeks.set(key, { start: day, end: day, work: new Map(), finish: [] });
    const week = weeks.get(key);
    week.end = day;
    const capacity = day === exam ? 0 : day - key < 5 ? weekdayHours : (config.hours - weekdayHours * 5) / 2;
    days.push({ day, week, free: capacity });
    available += capacity;
  }

  let overbooked = 0;
  const due = new Map([...baselineIds].map(id => [id, start]));
  function place(task, from, step, limit) {
    let needed = task.hours;
    for (let index = from; step > 0 ? index <= limit : index >= limit; index += step) {
      const slot = days[index];
      const amount = Math.min(needed, slot.free);
      if (needed > 0.00001 && amount <= 0.00001) continue;
      slot.free -= amount;
      needed -= amount;
      slot.week.work.set(task, (slot.week.work.get(task) || 0) + amount);
      due.set(task.id, Math.max(due.get(task.id) ?? slot.day, slot.day));
      if (needed <= 0.00001) return index;
    }
    // Keep the full plan visible when available study time falls short.
    overbooked += needed;
    const slot = days[Math.max(0, Math.min(limit, days.length - 1))];
    slot.week.work.set(task, (slot.week.work.get(task) || 0) + needed);
    due.set(task.id, Math.max(due.get(task.id) ?? slot.day, slot.day));
    return Math.max(0, limit);
  }
  const last = days.length - 1;
  const byTask = id => remaining.find(task => task.id === id);
  const mid = Math.min(Math.max(0, last - 1), Math.floor(last * .55));
  const late = Math.min(Math.max(0, last - 1), Math.floor(last * .85));
  if (byTask("exam-prep")) place(byTask("exam-prep"), Math.max(0, last - 1), -1, late);
  for (const [mock, review, first, end] of [
    ["mock-mid", "review-mid", mid, late],
    ["mock-late", "review-late", late, last]
  ]) {
    let cursor = first;
    if (byTask(mock)) cursor = place(byTask(mock), cursor, 1, end);
    if (byTask(review)) cursor = place(byTask(review), cursor, 1, end);
  }
  const reserved = new Set(["mock-mid", "review-mid", "mock-late", "review-late", "exam-prep", "exam-done", "book"]);
  const end = Math.max(0, last - 1);
  const core = remaining.filter(task => !reserved.has(task.id));
  let coreHours = core.reduce((sum, task) => sum + task.hours, byTask("book")?.hours ?? 0);
  let cursor = 0;
  // Fit the core work backwards from the late mock where possible.
  const coreEnd = Math.max(0, late - 1);
  for (let index = coreEnd; index >= 0; index--) {
    coreHours -= days[index].free;
    if (coreHours <= .00001) {
      cursor = index;
      break;
    }
  }
  for (const task of core) {
    cursor = place(task, cursor, 1, end);
    if (task.id === "submit" && byTask("book")) cursor = place(byTask("book"), cursor, 1, end);
  }
  if (byTask("book") && !due.has("book")) place(byTask("book"), 0, 1, end);
  if (byTask("exam-done")) place(byTask("exam-done"), last, 1, last);

  for (const task of remaining) weeks.get(monday(due.get(task.id))).finish.push(task);
  return {
    weeks, due, available, overbooked,
    needed: remaining.reduce((sum, task) => sum + task.hours, 0)
  };
}

function renderPlan(config) {
  const plan = makePlan(config);
  const today = calendarDay();
  const weekly = byId("weekly");
  const current = byId("this-week");
  weekly.replaceChildren();
  current.replaceChildren();
  byId("rebase").disabled = !config.exam || parseDay(config.exam) < today;
  const weekday = Math.min(1, config.hours / 5);
  const split = `平日各 ${hoursLabel(weekday)} × 5日、週末合計 ${hoursLabel(config.hours - weekday * 5)}。`;
  const capacity = byId("capacity");
  capacity.classList.toggle("warning", Boolean(plan && (plan.needed > plan.available + .001 || plan.overbooked > .001)));
  if (!plan) {
    capacity.textContent = config.exam ? "目標試験日を今日以降に設定してください。" : "目標試験日を設定すると、週次計画を表示します。";
    if (config.exam) capacity.classList.add("warning");
    const active = examTasks.find(task => !complete(task));
    for (const task of examTasks.filter(task => task.phase === active?.phase && !complete(task)).slice(0, 3)) {
      current.append(checkbox(task));
    }
    current.append(element("p", "設定で目標試験日を入力できます。", "note"));
  } else {
    const shortage = plan.needed - plan.available;
    capacity.textContent = `${split} 試験前に使える時間 ${hoursLabel(plan.available)} ／ 残りの計画 ${hoursLabel(plan.needed)}。` +
      (shortage > .001 ? ` 約 ${hoursLabel(shortage)} 不足しています。試験日か週の学習時間を調整してください。` : "") +
      (plan.overbooked > .001 && shortage <= .001 ? " 模試・直前対策の時期に学習枠が不足しています。" : "") +
      ` 基準はアプリ独自の ${totalHours} 時間です。`;
    const currentWeek = plan.weeks.get(monday(today));
    const overdue = examTasks.filter(task => !complete(task) && plan.due.get(task.id) < monday(today));
    const currentTasks = [...new Set([...overdue, ...(currentWeek?.work.keys() ?? [])])].filter(task => !complete(task));
    for (const task of currentTasks.slice(0, 4)) current.append(checkbox(task));
    if (currentTasks.length > 4) {
      const remaining = element("a", `残り${currentTasks.length - 4}件を詳細ロードマップで見る`);
      remaining.href = "#roadmap-section";
      remaining.addEventListener("click", () => { byId("roadmap-section").open = true; });
      current.append(remaining);
    }
    if (!currentTasks.length) current.append(element("p", "今週の未完了タスクはありません。"));
    for (const week of plan.weeks.values()) {
      const row = element("section", undefined, "week");
      row.append(element("h3", `${dateLabel(week.start)} – ${dateLabel(week.end)}${week === currentWeek ? "（今週）" : ""}`));
      const list = element("ul");
      for (const [task, hours] of week.work) {
        list.append(element("li", task.title + (hours > .00001 ? " ／ " + hoursLabel(hours) : "")));
      }
      row.append(list.childElementCount ? list : element("p", "予備・復習"));
      const milestones = [
        ["certificate", "35時間研修の修了"],
        ["submit", "受験申請の完了"],
        ["review-late", `模試 ${config.target}% に到達`]
      ].filter(([id]) => week.finish.some(task => task.id === id));
      if (milestones.length) row.append(element("p", "目標　" + milestones.map(([, label]) => label).join(" ／ ")));
      const planned = percent(examTasks.filter(task => plan.due.get(task.id) <= week.end).length, examTasks.length);
      const actual = percent(examTasks.filter(task => doneOn(task, Math.min(today, week.end))).length, examTasks.length);
      const stats = element("p", undefined, "stats");
      stats.append(element("span", `計画累計 ${planned}%`));
      if (week.start <= today) {
        const gap = actual - planned;
        stats.append(element("span", `実績累計 ${actual}%`), element("span", `差 ${gap > 0 ? "+" : ""}${gap} pt`));
      } else {
        stats.append(element("span", "実績累計 —"), element("span", "差 —"));
      }
      row.append(stats);
      weekly.append(row);
    }
  }
  const results = mockResults();
  const milestones = [
    ["35時間の研修を修了", "certificate", tasks.filter(task => task.phase === phases[1][0]).every(complete)],
    ["受験申請を完了", "submit", complete(tasks.find(task => task.id === "submit"))],
    [`模試で ${config.target}% に到達`, "review-late", results.some(result => result.score >= config.target)]
  ];
  const next = milestones.find(([, , done]) => !done);
  const due = next && plan?.due.get(next[1]);
  byId("milestone").textContent = next ? next[0] + (due !== undefined ? " ／ " + dateLabel(due) : "") : "すべて達成済み";
}

function render() {
  const config = settings();
  const focused = document.activeElement?.dataset.task;
  for (const [key, value] of Object.entries(config)) {
    const input = settingsForm.elements.namedItem(key);
    if (input.dataset.saved !== String(value)) {
      input.value = value;
      input.dataset.saved = String(value);
    }
  }
  const today = iso(calendarDay());
  mockForm.elements.day.max = today;
  mockForm.elements.day.value ||= today;
  byId("current-phase").textContent = tasks.find(task => !complete(task))?.phase ?? "全フェーズ完了";
  byId("overall").replaceChildren(progress("全体の進捗", percent(tasks.filter(complete).length, tasks.length)));
  renderPlan(config);
  const roadmap = byId("roadmap");
  roadmap.replaceChildren();
  const reference = element("p", "2026年7月版 PMP 試験内容概要（ECO）　");
  const link = element("a", "PMI公式情報");
  link.href = "https://www.pmi.org/certifications/project-management-pmp/new-exam";
  reference.append(link);
  roadmap.append(reference);
  for (const [index, [title, diagram]] of phases.entries()) {
    const phaseTasks = tasks.filter(task => task.phase === title);
    const pending = phaseTasks.filter(task => !complete(task));
    const section = element("section", undefined, "phase");
    section.append(element("h3", `${index + 1}. ${title}`),
      progress(title + "の進捗", percent(phaseTasks.length - pending.length, phaseTasks.length)),
      illustration(diagram));
    if (!pending.length) section.append(element("p", "完了済み", "note"));
    for (const task of pending) {
      if (task.diagram) {
        const domain = element("div", undefined, "domain");
        domain.append(checkbox(task), illustration(task.diagram));
        section.append(domain);
      } else section.append(checkbox(task));
    }
    roadmap.append(section);
  }
  const archive = byId("archive");
  const done = tasks.filter(complete);
  byId("archive-title").textContent = `完了済み（${done.length}件）`;
  archive.replaceChildren(...done.map(task => checkbox(task, true)));
  if (!done.length) archive.append(element("p", "完了したタスクがここに移動します。"));
  const results = byId("mock-results");
  results.replaceChildren();
  for (const result of mockResults()) {
    const item = element("li", `${result.day} ／ ${result.score}% ${result.score >= config.target ? "（目標達成）" : ""} `);
    const button = element("button", "取り消す");
    button.type = "button";
    button.setAttribute("aria-label", `${result.day}の${result.score}%の模試記録を取り消す`);
    button.addEventListener("click", () => setEntries({ [result.key]: false }));
    item.append(button);
    results.append(item);
  }
  if (!results.children.length) results.append(element("li", "記録はありません。"));
  if (focused) {
    const candidates = [...document.querySelectorAll("[data-task]")];
    const visible = candidates.filter(input => input.offsetWidth > 0);
    (visible.find(input => input.dataset.task === focused) ?? visible[0] ??
      document.querySelector("#settings summary")).focus();
  }
}

document.addEventListener("change", event => {
  const id = event.target.dataset.task;
  if (!id) return;
  const key = "done-" + id;
  setEntries({
    [key]: [...(get(key) ?? []), {
      done: event.target.checked, day: calendarDay(), timestamp: new Date().toISOString()
    }]
  });
});
function baseline() {
  return { day: calendarDay(), completed: examTasks.filter(complete).map(task => task.id) };
}
settingsForm.addEventListener("submit", event => {
  event.preventDefault();
  const fields = new FormData(settingsForm);
  const values = { exam: fields.get("exam"), hours: Number(fields.get("hours")), target: Number(fields.get("target")) };
  const old = settings();
  if (values.exam !== old.exam || values.hours !== old.hours || !get("baseline")) values.baseline = baseline();
  setEntries(values);
  byId("plan-status").textContent = "";
});
byId("rebase").addEventListener("click", () => {
  setEntries({ baseline: baseline() });
  byId("plan-status").textContent = "今日の実績を基準に計画を更新しました。";
});
mockForm.addEventListener("submit", event => {
  event.preventDefault();
  const fields = new FormData(mockForm);
  setEntries({ ["mock-" + crypto.randomUUID()]: { day: fields.get("day"), score: Number(fields.get("score")) } });
  mockForm.elements.score.value = "";
});

function mergeEntries(current, incoming) {
  const merged = { ...current };
  for (const [key, entry] of Object.entries(incoming ?? {})) {
    if (!merged[key] || merged[key].at < entry.at) merged[key] = entry;
  }
  return merged;
}

function sendPatch(ref, patch) {
  return ref.transaction(current => mergeEntries(current, patch)).catch(() => {
    if (remoteRef === ref) byId("sync-status").textContent = "同期できませんでした。変更はこの端末に保存されています。";
  });
}

async function connectFirebase() {
  if (!firebaseEnabled || !firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("YOUR_") ||
      !firebaseConfig.databaseURL || firebaseConfig.databaseURL.startsWith("YOUR_")) return;
  const status = byId("sync-status");
  const authButton = byId("auth");
  try {
    for (const component of ["app", "auth", "database"]) {
      await new Promise((resolve, reject) => {
        const script = element("script");
        script.src = `https://www.gstatic.com/firebasejs/10.14.1/firebase-${component}-compat.js`;
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
    }
    firebase.initializeApp(firebaseConfig);
    const auth = firebase.auth();
    authButton.hidden = false;
    authButton.addEventListener("click", async () => {
      try {
        if (auth.currentUser) await auth.signOut();
        else await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
      } catch { status.textContent = "認証に失敗しました。もう一度お試しください。"; }
    });
    auth.onAuthStateChanged(user => {
      if (remoteRef) remoteRef.off();
      remoteRef = undefined;
      profile = user ? user.uid : "local";
      entries = read(profile);
      authButton.textContent = user ? "ログアウト" : "Google でログイン";
      if (!user) {
        status.textContent = "この端末に保存";
        render();
        return;
      }
      status.textContent = "Google アカウントと同期中";
      const ref = firebase.database().ref("users/" + user.uid + "/pmp-roadmap");
      remoteRef = ref;
      const local = read("local");
      // Import device-only progress once for this account.
      if (!entries["imported-local"]) {
        entries = mergeEntries(entries, local);
        entries["imported-local"] = { at: Date.now(), value: true };
        persist();
      }
      ref.on("value", snapshot => {
        if (remoteRef !== ref) return;
        const incoming = snapshot.val() ?? {};
        entries = mergeEntries(entries, incoming);
        lastTimestamp = Math.max(lastTimestamp, ...Object.values(entries).map(entry => entry.at));
        persist();
        status.textContent = "Google アカウントと同期";
        render();
      }, () => {
        if (remoteRef === ref) status.textContent = "同期できませんでした。この端末に保存します。";
      });
      sendPatch(ref, entries);
      render();
    });
  } catch {
    status.textContent = "Firebase に接続できませんでした。この端末に保存します。";
  }
}

render();
connectFirebase();
