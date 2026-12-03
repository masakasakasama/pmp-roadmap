"use strict";

(() => {
  const roadmap = document.getElementById("roadmap");
  const archive = document.getElementById("archive");
  const studyRoom = document.getElementById("study-room");
  const studyLink = document.getElementById("open-study");
  const themeToggle = document.querySelector(".app-header [data-theme-toggle]");
  const mainTabs = document.querySelectorAll("[data-main-tab]");
  const taskById = new Map(tasks.map(task => [task.id, task]));
  const domainNames = { people: "人", process: "プロセス", business: "ビジネス環境" };

  function make(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function setImage(img, key) {
    const [height, description] = studyContent.diagrams[key];
    img.classList.add("study-diagram");
    img.width = 336;
    img.height = height;
    img.alt = description;
    img.loading = "lazy";
    return img;
  }

  function diagram(key) {
    const img = setImage(make("img"), key);
    img.src = "assets/" + key + ".svg";
    return img;
  }

  function disclosure(title, className) {
    const details = make("details", undefined, className);
    details.append(make("summary", title));
    return details;
  }

  function labeledParagraph(label, description, className) {
    const paragraph = make("p", undefined, className);
    paragraph.append(make("strong", label), document.createTextNode(description));
    return paragraph;
  }

  function buildOverview() {
    const overview = make("section", undefined, "study-overview");
    overview.id = "study-overview";
    const heading = make("h3", "PMPの学習と演習");
    const layout = make("div", undefined, "study-overview__grid");
    const instructions = make("div");
    instructions.append(make("p", "図解で流れをつかみ、ケース問題を解いてから、解説で判断の順序を確認します。"));
    const steps = make("ol", undefined, "study-routine");
    for (const step of [
      "各単元で要点を読み、実務に当てはめる課題を1つ実行する。",
      "26のECO単元を解き、誤答した理由を記録する。別の選択肢を選ばなかった理由も説明する。",
      "未見の模試で、目標点を続けて取れるか、時間内に完答できるか、弱い領域が残っていないかを確かめる。"
    ]) steps.append(make("li", step));
    instructions.append(steps,
      labeledParagraph("試験形式", "180問・240分。単一・複数選択のほか、ケースやデータを使う問題も出題されます。", "study-exam"));
    const index = make("nav", undefined, "study-index");
    index.setAttribute("aria-label", "フェーズへ移動");
    phases.forEach(([title, key], position) => {
      const link = make("a", `${position + 1}. ${title}`);
      link.href = "#phase-" + key;
      index.append(link);
    });
    layout.append(diagram("learning/overview"), instructions);
    overview.append(heading, layout, index);
    return overview;
  }

  function buildQuestion(topic) {
    const form = make("form", undefined, "study-quiz");
    const fieldset = make("fieldset");
    fieldset.append(make("legend", topic.scenario));
    topic.choices.forEach((choice, index) => {
      const option = make("label", undefined, "study-option");
      const input = make("input");
      input.type = "radio";
      input.name = "answer";
      input.value = index;
      input.required = true;
      option.append(input, make("span", choice));
      fieldset.append(option);
    });
    const submit = make("button", "解答を確認", "secondary-button");
    submit.type = "submit";
    const feedback = make("p", undefined, "study-feedback");
    feedback.setAttribute("role", "status");
    form.addEventListener("submit", event => {
      event.preventDefault();
      const selected = Number(new FormData(form).get("answer"));
      feedback.dataset.result = selected === topic.answer ? "correct" : "incorrect";
      const result = selected === topic.answer ? "正解" : "もう一度確認";
      feedback.replaceChildren(make("strong", result), make("span", `最適な行動は「${topic.choices[topic.answer]}」。${topic.reason}`));
    });
    form.append(fieldset, submit, feedback);
    return form;
  }

  function buildDomain(key, topics) {
    const chapter = make("section", undefined, "study-chapter");
    chapter.append(make("h4", `ECOに沿った実践単元（${topics.length}件）`));
    for (const [index, topic] of topics.entries()) {
      const number = index + 1;
      const details = disclosure(`${number}. ${topic.title}`, "study-topic");
      const content = make("div", undefined, "study-topic__body");
      const imageKey = "learning/" + key + "-" + String(number).padStart(2, "0");
      content.append(diagram(imageKey), make("p", topic.rule), buildQuestion(topic));
      details.append(content);
      chapter.append(details);
    }
    return chapter;
  }

  function buildUnit(key, unit, archived) {
    const details = disclosure(archived ? "教材を見直す" : "図解と学習・確認問題", "study-unit");
    const content = buildLesson(key, unit);
    details.append(content);
    return details;
  }

  function buildLesson(key, unit) {
    const content = make("div", undefined, "study-unit__body");
    const answer = disclosure("解答と解説を見る", "study-answer");
    answer.append(make("p", unit.answer));
    const question = make("section", undefined, "study-recall");
    question.append(make("h4", "セルフチェック"), make("p", unit.prompt), answer);
    content.append(diagram("learning/" + key), make("p", unit.lesson),
      labeledParagraph("実践すること", unit.exercise, "study-exercise"), question);
    if (studyContent.domains[key]) content.append(buildDomain(key, studyContent.domains[key]));
    return content;
  }

  function decorateUnits(container, archived) {
    for (const input of container.querySelectorAll(".check input[data-task]")) {
      const key = input.dataset.task;
      const unit = studyContent.units[key];
      const label = input.closest("label");
      if (!unit || label.nextElementSibling?.matches(".study-unit")) continue;
      const domainImage = label.nextElementSibling;
      if (domainImage instanceof HTMLImageElement && label.parentElement.matches(".domain")) {
        if (domainImage.nextElementSibling?.matches(".study-unit")) continue;
        domainImage.after(buildUnit(key, unit, archived));
      } else {
        label.after(buildUnit(key, unit, archived));
      }
    }
  }

  function decorateRoadmap() {
    if (!roadmap.querySelector("#study-overview")) roadmap.firstElementChild?.after(buildOverview());
    for (const img of roadmap.querySelectorAll(".phase img:not(.study-diagram)")) {
      const key = img.getAttribute("src").split("/").pop().replace(/\.[^.]+$/, "");
      if (!studyContent.diagrams[key]) continue;
      setImage(img, key);
      if (img.parentElement.matches(".phase")) img.parentElement.id = "phase-" + key;
    }
    decorateUnits(roadmap, false);
  }

  function link(text, href, className) {
    const anchor = make("a", text, className);
    anchor.href = href;
    return anchor;
  }

  function readCompletion(key) {
    return Boolean(archive.querySelector(`input[data-task="${key}"]`));
  }

  function updateStudyLinks() {
    const first = document.querySelector("#this-week input[data-task], #roadmap input[data-task]");
    studyLink.href = first ? "#study/" + first.dataset.task : "#study";
    studyLink.textContent = first ? "学習を始める" : "教材を復習する";
    for (const anchor of studyRoom.querySelectorAll(".lesson-row[data-key]")) {
      anchor.querySelector("small").textContent = readCompletion(anchor.dataset.key) ? "完了" : "";
    }
    const mark = studyRoom.querySelector("button[data-complete-task]");
    if (mark) {
      const completed = readCompletion(mark.dataset.completeTask);
      mark.textContent = completed ? "完了済み" : "この単元を完了にする";
      mark.disabled = completed;
    }
  }

  function studyHeader(title, parent, parentRoute) {
    const header = make("header", undefined, "reader-header");
    const heading = make("h1", title);
    heading.tabIndex = -1;
    const toolbar = make("div", undefined, "reader-toolbar");
    toolbar.append(link("← " + parent, parentRoute, "reader-back"), themeToggle.cloneNode(true));
    header.append(toolbar, heading);
    return header;
  }

  function buildCatalog() {
    const catalog = make("div", undefined, "reader-catalog");
    catalog.append(studyHeader("学習教材", "ホーム", "#home"));
    const columns = make("div", undefined, "catalog-columns");
    const list = make("section", undefined, "catalog-list");
    list.append(make("h2", "目次"));
    const nextKey = document.querySelector("#this-week input[data-task], #roadmap input[data-task]")?.dataset.task;
    for (const [index, [title, , items]] of phases.entries()) {
      const phase = disclosure("", "catalog-phase");
      const heading = phase.firstElementChild;
      heading.append(make("span", String(index + 1).padStart(2, "0"), "catalog-number"),
        make("span", title), make("small", `${items.length}単元`));
      phase.open = items.some(([id]) => id === nextKey);
      const rows = make("div", undefined, "lesson-rows");
      for (const [id, , title] of items) {
        const row = link(title, "#study/" + id, "lesson-row");
        row.dataset.key = id;
        row.append(make("small"));
        rows.append(row);
      }
      phase.append(rows);
      list.append(phase);
    }
    const practice = make("div", undefined, "catalog-aside");
    practice.append(make("h2", "ケース演習"));
    practice.append(buildPracticeLinks(), link("学習の全体図を開く", "#study/overview", "catalog-overview-link"));
    columns.append(list, practice);
    catalog.append(columns);
    return catalog;
  }

  function buildPracticeLinks() {
    const links = make("div", undefined, "practice-links");
    for (const [key, title] of Object.entries(domainNames)) {
      links.append(link(`${title}・${studyContent.domains[key].length}問`, "#study/" + key + "/1"));
    }
    return links;
  }

  function buildPractice() {
    const page = make("div");
    page.append(studyHeader("ケース演習", "ホーム", "#home"), buildPracticeLinks());
    return page;
  }

  function buildGallery() {
    const gallery = make("div", undefined, "diagram-gallery");
    const overview = make("section", undefined, "gallery-overview");
    overview.append(make("h2", "学習の全体図"), diagram("learning/overview"));
    const byPhase = make("section", undefined, "gallery-phases");
    byPhase.append(make("h2", "フェーズ別の図解"));
    for (const [index, [title, phaseKey, items]] of phases.entries()) {
      const section = disclosure(`${index + 1}. ${title}`, "gallery-group");
      const figures = make("div", undefined, "gallery-figures");
      figures.append(diagram(phaseKey));
      for (const [key, , , , domainKey] of items) {
        const topics = studyContent.domains[key];
        if (!topics) {
          figures.append(diagram("learning/" + key));
          continue;
        }
        const domain = disclosure(domainNames[key] + "の図解", "gallery-group gallery-domain");
        const domainFigures = make("div", undefined, "gallery-figures");
        domainFigures.append(diagram(domainKey), diagram("learning/" + key));
        topics.forEach((_, i) => {
          domainFigures.append(diagram("learning/" + key + "-" + String(i + 1).padStart(2, "0")));
        });
        domain.append(domainFigures);
        figures.append(domain);
      }
      section.append(figures);
      byPhase.append(section);
    }
    gallery.append(studyHeader("図解", "ホーム", "#home"), overview, byPhase);
    return gallery;
  }

  function buildReader(task, topicNumber) {
    const reader = make("article", undefined, "reader-lesson");
    const topic = studyContent.domains[task.id]?.[topicNumber - 1];
    const content = make("div", undefined, "reader-content");
    const navigation = make("nav", undefined, "reader-navigation");
    navigation.setAttribute("aria-label", "前後の単元");
    if (topic) {
      const topics = studyContent.domains[task.id];
      reader.append(studyHeader(topic.title, "ケース演習", "#study/practice"));
      content.append(make("p", `${domainNames[task.id]} ／ ${topicNumber} / ${topics.length}問`, "reader-context"));
      const review = disclosure("復習用の図解と要点", "study-answer reader-review");
      review.append(diagram("learning/" + task.id + "-" + String(topicNumber).padStart(2, "0")), make("p", topic.rule));
      content.append(buildQuestion(topic), review);
      if (topicNumber > 1) navigation.append(link("← 前の問題", `#study/${task.id}/${topicNumber - 1}`));
      if (topicNumber < topics.length) navigation.append(link("次の問題 →", `#study/${task.id}/${topicNumber + 1}`, "reader-next"));
    } else {
      reader.append(studyHeader(task.title, "教材の目次", "#study"));
      content.append(make("p", task.phase, "reader-context"), buildLesson(task.id, studyContent.units[task.id]));
      const mark = make("button", "この単元を完了にする", "primary-button");
      mark.type = "button";
      mark.dataset.completeTask = task.id;
      mark.addEventListener("click", () => {
        roadmap.querySelector(`input[data-task="${task.id}"]`)?.click();
        updateStudyLinks();
      });
      content.append(mark);
      const index = tasks.indexOf(task);
      if (index > 0) navigation.append(link("← 前の単元", "#study/" + tasks[index - 1].id));
      if (index + 1 < tasks.length) navigation.append(link("次の単元 →", "#study/" + tasks[index + 1].id, "reader-next"));
    }
    reader.append(content, navigation);
    return reader;
  }

  function showStudyRoute() {
    const [route, key, topic] = location.hash.slice(1).split("/");
    const active = route === "study";
    let selected = "home";
    if (active) {
      if (key === "overview") selected = "overview";
      else if (key === "practice" || studyContent.domains[key]?.[Number(topic) - 1]) selected = "practice";
      else selected = "study";
    }
    for (const tab of mainTabs) {
      if (tab.dataset.mainTab === selected) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    }
    document.querySelector(".home-screen").hidden = active;
    document.querySelector(".detail-stack").hidden = active;
    const wasStudying = !studyRoom.hidden;
    studyRoom.hidden = !active;
    if (!active) {
      if (wasStudying && (!route || route === "home")) window.scrollTo(0, 0);
      return;
    }
    const task = taskById.get(key);
    let page;
    if (key === "overview") page = buildGallery();
    else if (key === "practice") page = buildPractice();
    else if (task) page = buildReader(task, Number(topic));
    else page = buildCatalog();
    studyRoom.replaceChildren(page);
    updateStudyLinks();
    window.scrollTo(0, 0);
    studyRoom.querySelector("h1").focus({ preventScroll: true });
  }

  window.addEventListener("hashchange", showStudyRoute);

  for (const [container, decorate] of [
    [roadmap, decorateRoadmap], [archive, () => decorateUnits(archive, true)]
  ]) {
    decorate();
    const observer = new MutationObserver(() => {
      decorate();
      updateStudyLinks();
    });
    observer.observe(container, { childList: true });
  }
  updateStudyLinks();
  showStudyRoute();
})();
