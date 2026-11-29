"use strict";

const branch = "main";
const repository = "https://github.com/SKT-faker-1/circuit-notes";
const categoryGrid = document.querySelector("#publish-categories");

for (const category of categories) {
  const card = document.createElement("article");
  card.className = "publish-category";
  card.dataset.category = category.id;
  const heading = document.createElement("h3");
  heading.textContent = category.title;
  const actions = document.createElement("div");
  actions.className = "publish-actions";
  const folder = "/articles/" + category.id;
  const links = [
    ["写新文章", "/new/" + branch + folder],
    ["上传 Markdown", "/upload/" + branch + folder],
    ["上传图片或视频", "/upload/" + branch + folder + "/media"]
  ];
  for (const [label, path] of links) {
    const action = document.createElement("a");
    action.href = repository + path;
    action.textContent = label;
    action.setAttribute("aria-label", category.title + " · " + label);
    actions.append(action);
  }
  card.append(heading, actions);
  categoryGrid.append(card);
}

const template = document.querySelector("#article-template");
const statusMessage = document.querySelector("#copy-status");
const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" }).format(new Date());
template.textContent = template.textContent.replace(/date: .+/, "date: " + today);
document.querySelector("#copy-template").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(template.textContent.trim());
    statusMessage.textContent = "模板已复制，可以粘贴到 GitHub 编辑框。";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(template);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusMessage.textContent = "已选中文本，可以直接复制。";
  }
});
