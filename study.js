"use strict";

(() => {
  const roadmap = document.getElementById("roadmap");
  const archive = document.getElementById("archive");
  const roadmapPanel = document.getElementById("roadmap-section");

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
    const content = make("div", undefined, "study-unit__body");
    const answer = disclosure("解答と解説を見る", "study-answer");
    answer.append(make("p", unit.answer));
    const question = make("section", undefined, "study-recall");
    question.append(make("h4", "セルフチェック"), make("p", unit.prompt), answer);
    content.append(diagram("learning/" + key), make("p", unit.lesson),
      labeledParagraph("実践すること", unit.exercise, "study-exercise"), question);
    if (studyContent.domains[key]) content.append(buildDomain(key, studyContent.domains[key]));
    details.append(content);
    return details;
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

  document.getElementById("open-study").addEventListener("click", () => { roadmapPanel.open = true; });

  for (const [container, decorate] of [
    [roadmap, decorateRoadmap], [archive, () => decorateUnits(archive, true)]
  ]) {
    decorate();
    const observer = new MutationObserver(decorate);
    observer.observe(container, { childList: true });
  }
})();
