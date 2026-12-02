"use strict";
(() => {
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
let scheduled = false;
function scheduleEnhance() {
if (scheduled) return;
scheduled = true;
requestAnimationFrame(() => {
scheduled = false;
enhance();
});
}
function readProgressValue(scope) {
const progress = scope?.querySelector("progress");
if (!progress) return 0;
return Number(progress.value || 0);
}
function statusFromProgress(value) {
if (value >= 100) return ["complete", "完了"];
if (value > 0) return ["active", "進行中"];
return ["idle", "未着手"];
}
function decorateOverall() {
const overall = $("#overall");
const badge = $("#overall-state");
if (!overall || !badge) return;
const value = readProgressValue(overall);
const [state, label] = statusFromProgress(value);
badge.className = "status-badge status-badge--" + state;
if (badge.textContent !== label) badge.textContent = label;
const exam = document.querySelector('#settings-form [name="exam"]')?.value;
const countdown = $("#exam-countdown");
if (!countdown) return;
if (!exam) {
if (countdown.textContent !== "試験日 未設定") countdown.textContent = "試験日 未設定";
return;
}
const today = new Date();
today.setHours(0, 0, 0, 0);
const examDate = new Date(exam + "T00:00:00");
const days = Math.ceil((examDate - today) / 86400000);
const countdownText = days > 0 ? "試験まで " + days + "日" : days === 0 ? "試験日 今日" : "試験日から " + Math.abs(days) + "日経過";
if (countdown.textContent !== countdownText) countdown.textContent = countdownText;
}
function decoratePhases() {
$$("#roadmap .phase").forEach((phase, index) => {
const value = readProgressValue(phase);
const [state, label] = statusFromProgress(value);
phase.dataset.state = state;
let heading = phase.querySelector("h3");
if (!heading) return;
let head = heading.parentElement?.classList.contains("phase-head") ? heading.parentElement : null;
if (!head) {
head = document.createElement("div");
head.className = "phase-head";
heading.before(head);
head.append(heading);
}
let step = head.querySelector(".phase-step");
if (!step) {
step = document.createElement("span");
step.className = "phase-step";
head.prepend(step);
}
const stepText = String(index + 1).padStart(2, "0");
if (step.textContent !== stepText) step.textContent = stepText;
let badge = head.querySelector(".phase-status");
if (!badge) {
badge = document.createElement("span");
badge.className = "phase-status";
head.append(badge);
}
badge.className = "phase-status phase-status--" + state;
if (badge.textContent !== label) badge.textContent = label;
});
}
function decorateWeeks() {
$$("#weekly .week").forEach(week => {
const title = week.querySelector("h3")?.textContent || "";
week.classList.toggle("week--current", title.includes("（今週）"));
const stats = week.querySelector(".stats");
if (!stats) return;
const gapText = [...stats.children].map(node => node.textContent).find(text => text.startsWith("差 "));
if (!gapText || gapText.includes("—")) return;
const match = gapText.match(/差\s+([+-]?\d+)/);
const gap = match ? Number(match[1]) : 0;
week.dataset.gap = gap < 0 ? "behind" : gap > 0 ? "ahead" : "ontrack";
});
}
function decorateSummaryTasks() {
$$("#this-week .check").forEach((item, index) => {
item.classList.add("summary-task");
item.style.setProperty("--task-order", index + 1);
});
}
function enhance() {
decorateOverall();
decoratePhases();
decorateWeeks();
decorateSummaryTasks();
}
const observer = new MutationObserver(scheduleEnhance);
observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
document.addEventListener("change", scheduleEnhance);
document.addEventListener("DOMContentLoaded", scheduleEnhance);
scheduleEnhance();
})();