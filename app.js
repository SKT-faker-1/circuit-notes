"use strict";

const siteName = "硬件杂谈笔记";
const feedbackRepository = "https://github.com/SKT-faker-1/circuit-notes";
const publicSite = "https://skt-faker-1.github.io/circuit-notes/";
const categoryNames = new Map(categories.map(category => [category.id, category.title]));
const hero = document.querySelector(".hero");
const topics = document.querySelector("#topics");
const topicsTitle = document.querySelector("#topics-title");
const categoryNav = document.querySelector("#categories");
const learningPath = document.querySelector("#learning-path");
const notebook = document.querySelector("#notebook");
const heading = document.querySelector("#section-title");
const sectionMeta = document.querySelector("#section-meta");
const articleList = document.querySelector("#articles");
const reader = document.querySelector("#reader");
const roadmap = document.querySelector("#roadmap");
const roadmapTitle = document.querySelector("#roadmap-title");
const about = document.querySelector("#about");
const aboutTitle = document.querySelector("#about-title");
const searchDialog = document.querySelector("#search-dialog");
const searchButton = document.querySelector("#open-search");
const searchInput = document.querySelector("#search-input");
const searchResults = document.querySelector("#search-results");
const siteRoot = new URL("./", document.baseURI);
const articleBodies = new Map();
const searchTexts = new Map();
let siteArticles = articles;
let catalogState = "idle";
let searchState = "idle";

function showSections(...visible) {
  for (const section of [hero, topics, learningPath, notebook, reader, roadmap, about]) {
    section.hidden = !visible.includes(section);
  }
}

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function link(className, href, value) {
  const node = element("a", className, value);
  node.href = href;
  return node;
}

function loadingNote(message, retry) {
  const note = element("div", "content-status");
  const text = element("p", "", message);
  text.setAttribute("role", "status");
  note.append(text);
  if (retry) {
    const button = element("button", "secondary-button", "重试");
    button.type = "button";
    button.addEventListener("click", () => retry());
    note.append(button);
  }
  return note;
}

async function fetchResource(path, format, timeout = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(path, { cache: "no-cache", signal: controller.signal });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return await response[format]();
  } finally {
    clearTimeout(timer);
  }
}

function resolveBodyPath(value) {
  if (typeof value !== "string" || !value) return null;
  try {
    const url = new URL(value, siteRoot);
    if (url.origin === siteRoot.origin && url.pathname.startsWith(siteRoot.pathname) && url.pathname !== siteRoot.pathname) return url.href;
  } catch {
    // Ignore an invalid article link in the index.
  }
  return null;
}

function articleMeta(article) {
  return [article.date, article.duration].filter(Boolean).join(" · ");
}

function articleHref(id) {
  return "#article/" + encodeURIComponent(id);
}

function issueUrl(title, lines) {
  const url = new URL(feedbackRepository + "/issues/new");
  url.search = new URLSearchParams({ title, body: lines.join("\n") }).toString();
  return url.href;
}

document.querySelector("#site-feedback-new").href = issueUrl("本站留言", [
  "### 想说的话", "", "", "### 相关页面（可选）", ""
]);

function readerFeedback(article) {
  const panel = element("aside", "reader-feedback");
  const title = element("h2", "", "文章勘误");
  title.id = "reader-feedback-title";
  panel.setAttribute("aria-labelledby", title.id);
  const note = element("p", "feedback-note", "请注明有问题的段落或图表。勘误会在 GitHub 公开显示，提交需要登录。");
  note.id = "errata-note";
  const articleUrl = new URL(articleHref(article.id), publicSite);
  const url = issueUrl("勘误 · " + article.title, [
    "### 对应文章", "", article.title, articleUrl.href, "",
    "### 出错位置", "", "", "### 有问题的原文", "", "",
    "### 建议更正", "", "", "### 参考依据（可选）", ""
  ]);
  const submit = link("secondary-button errata-link", url, "提交勘误");
  submit.setAttribute("aria-describedby", note.id);
  panel.append(title, note, submit);
  return panel;
}

function newestFirst(first, second) {
  return String(second.date ?? "").localeCompare(String(first.date ?? ""));
}

function currentCategory(id) {
  return id === "courses" ? "hardware" : id;
}

function categoryLabel(id) {
  const label = element("span", "article-label", categoryNames.get(id));
  label.dataset.category = id;
  return label;
}

for (const category of categories) {
  const categoryLink = link("category-link", "#category/" + category.id);
  categoryLink.dataset.category = category.id;
  const icon = element("span", "category-icon", category.icon);
  icon.setAttribute("aria-hidden", "true");
  const detail = element("span", "category-detail");
  detail.append(element("span", "category-title", category.title),
    element("span", "category-description", category.description));
  categoryLink.append(icon, detail);
  categoryNav.append(categoryLink);
}

function makeRow(article) {
  const row = link("article-row", articleHref(article.id));
  row.dataset.category = article.category;
  const titleGroup = element("div");
  titleGroup.append(
    categoryLabel(article.category),
    element("h3", "", article.title)
  );
  row.append(titleGroup, element("span", "article-meta", article.date || article.duration));
  return row;
}

function makeList(items) {
  if (!items.length) return element("p", "article-list-empty", "这个专栏还没有文章。");
  const list = element("div", "article-list");
  list.append(...items.map(makeRow));
  return list;
}

function showReadingPage(article, navigate) {
  showSections(reader);
  reader.dataset.category = article.category;
  reader.dataset.article = article.id;
  const back = link("reader-back", "#category/" + article.category, "返回" + categoryNames.get(article.category));
  const label = categoryLabel(article.category);
  const title = element("h1", "", article.title);
  title.id = "article-title";
  title.tabIndex = -1;
  const body = element("div", "reader-body");
  if (article.bodyUrl || article.html) {
    fillArticleBody(article, body);
  } else {
    for (const [subtitle, copy] of article.sections) {
      body.append(element("h2", "", subtitle), element("p", "", copy));
    }
  }
  if (article.practice) {
    const practice = element("aside", "practice");
    practice.append(element("h2", "", "动手练习"), element("p", "", article.practice));
    body.append(practice);
  }
  if (article.source) {
    const source = element("p");
    source.append(link("", article.source.url, article.source.title));
    body.append(source);
  }
  const labelRow = element("div");
  labelRow.append(label);
  reader.replaceChildren(back, labelRow, title, element("div", "article-meta", articleMeta(article)),
    element("p", "reader-summary", article.summary), body, readerFeedback(article));
  document.title = article.title + " | " + siteName;
  if (navigate) {
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

async function fillArticleBody(article, body) {
  if (article.html) {
    body.replaceChildren(renderMarkdown(article, article.html));
    return;
  }
  body.replaceChildren(loadingNote("正在加载正文…"));
  if (!articleBodies.has(article.id)) {
    const request = fetchResource(article.bodyUrl, "text", 18000)
      .then(html => {
        if (!html.trim()) throw new Error("Empty article");
        return html;
      })
      .catch(error => {
        articleBodies.delete(article.id);
        throw error;
      });
    articleBodies.set(article.id, request);
  }
  try {
    const html = await articleBodies.get(article.id);
    if (body.isConnected) body.replaceChildren(renderMarkdown(article, html));
  } catch {
    if (body.isConnected) body.replaceChildren(loadingNote("正文暂时加载失败。", () => fillArticleBody(article, body)));
  }
}

function showArticleNotice(navigate) {
  showSections(reader);
  delete reader.dataset.category;
  delete reader.dataset.article;
  const title = element("h1", "", "文章");
  title.id = "article-title";
  title.tabIndex = -1;
  const status = catalogState === "error"
    ? loadingNote("文章目录暂时加载失败。", loadArticles)
    : loadingNote(catalogState === "ready" ? "找不到这篇文章。" : "正在查找文章…");
  reader.replaceChildren(link("reader-back", "#notebook", "浏览全部文章"), title, status);
  document.title = "文章 | " + siteName;
  if (navigate) {
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function showNotebook(category, showAll, navigate, scrollTarget) {
  if (showAll) showSections(notebook);
  else if (category) showSections(topics, notebook);
  else showSections(hero, topics, learningPath, notebook);
  for (const entry of categoryNav.querySelectorAll("a")) {
    const selected = category && entry.hash === "#category/" + category.id;
    if (selected) entry.setAttribute("aria-current", "page");
    else entry.removeAttribute("aria-current");
  }

  const items = category ? siteArticles.filter(article => article.category === category.id) : siteArticles;
  if (category?.id === "news") items.sort(newestFirst);
  heading.textContent = category ? category.title : showAll ? "全部文章" : "最近更新";
  sectionMeta.textContent = category ? category.description : catalogState === "ready" ? "共 " + siteArticles.length + " 篇" : "";
  document.title = category ? category.title + " | " + siteName : siteName;
  const content = [];
  if (catalogState === "loading") content.push(loadingNote("正在更新文章列表…"));
  if (catalogState === "error") content.push(loadingNote("新文章列表暂时加载失败。", loadArticles));
  if (category || showAll) {
    if (items.length || catalogState === "ready") content.push(makeList(items));
  } else {
    const [feature, ...others] = items;
    const grid = element("div", "home-grid");
    const card = link("feature-card", articleHref(feature.id));
    card.dataset.category = feature.category;
    card.append(categoryLabel(feature.category),
      element("h3", "", feature.title), element("p", "", feature.summary),
      element("span", "article-meta", articleMeta(feature)));
    grid.append(card, makeList(others.slice(0, 4)));
    content.push(grid, link("list-more", "#notebook", "浏览全部文章"));
  }
  articleList.replaceChildren(...content);

  if (scrollTarget) {
    const targetHeading = scrollTarget === topics ? topicsTitle : heading;
    if (navigate) targetHeading.focus({ preventScroll: true });
    scrollTarget.scrollIntoView({ block: "start" });
  } else if (navigate) {
    window.scrollTo(0, 0);
  }
}

function route(navigate, preservePosition = false) {
  const [page, encodedId] = window.location.hash.slice(1).split("/");
  let id;
  try {
    id = decodeURIComponent(encodedId ?? "");
  } catch {
    id = "";
  }
  if (page === "roadmap" || page === "about") {
    const section = page === "about" ? about : roadmap;
    const title = page === "about" ? aboutTitle : roadmapTitle;
    showSections(section);
    document.title = title.textContent + " | " + siteName;
    if (navigate) title.focus({ preventScroll: true });
    if (!preservePosition) window.scrollTo(0, 0);
    return;
  }
  const article = page === "article" && siteArticles.find(item => item.id === id);
  if (article) {
    if (preservePosition && !reader.hidden && reader.dataset.article === article.id) return;
    showReadingPage(article, navigate);
    return;
  }
  if (page === "article") {
    showArticleNotice(navigate);
    return;
  }
  const category = page === "category" && categories.find(item => item.id === currentCategory(id));
  const showAll = page === "notebook";
  const scrollTarget = preservePosition ? null : page === "topics" ? topics : category || showAll ? notebook : null;
  showNotebook(category, showAll, navigate, scrollTarget);
}

function renderSearch() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  if (!query) {
    searchResults.replaceChildren(element("p", "", "可以搜索标题、栏目或正文。"));
    return;
  }
  const terms = query.split(/\s+/);
  if (searchState === "idle") loadSearch();
  const matches = siteArticles.filter(article => {
    const index = [article.title, article.summary, categoryNames.get(article.category),
      searchTexts.get(article.id) ?? article.searchText, ...(article.sections ?? []).flat(), article.practice].join(" ").toLocaleLowerCase();
    return terms.every(term => index.includes(term));
  });
  const content = matches.length ? [makeList(matches)] : [];
  if (catalogState === "loading") content.push(loadingNote("正在更新文章列表…"));
  else if (catalogState === "error") content.push(loadingNote("新文章列表暂时加载失败。", loadArticles));
  if (searchState === "loading") content.push(loadingNote("正在搜索正文…"));
  else if (searchState === "error") content.push(loadingNote("正文搜索暂时无法加载。", () => {
    loadSearch();
    renderSearch();
  }));
  if (!content.length) content.push(element("p", "", "没有找到相关文章，试试更短的关键词。"));
  searchResults.replaceChildren(...content);
}

async function loadSearch() {
  if (searchState === "loading") return;
  searchState = "loading";
  try {
    const index = await fetchResource("articles-search.json?v=1", "json", 30000);
    if (!Array.isArray(index)) throw new Error("Invalid search index");
    for (const entry of index) {
      if (typeof entry?.id === "string" && typeof entry.text === "string") searchTexts.set(entry.id, entry.text);
    }
    searchState = "ready";
  } catch {
    searchState = "error";
  }
  if (searchDialog.open) renderSearch();
}

searchButton.addEventListener("click", () => {
  searchInput.value = "";
  renderSearch();
  searchDialog.showModal();
});
searchInput.addEventListener("input", renderSearch);
searchResults.addEventListener("click", event => {
  if (event.target.closest("a")) searchDialog.close();
});
window.addEventListener("hashchange", () => route(true));

async function loadArticles(firstVisit = false) {
  if (catalogState === "loading") return;
  catalogState = "loading";
  route(false, !firstVisit);
  if (searchDialog.open) renderSearch();
  try {
    const readCatalog = () => fetchResource("articles-index.json?v=compact-1", "json");
    const published = await readCatalog().catch(readCatalog);
    if (!Array.isArray(published)) throw new Error("Invalid article index");
    const ids = new Set(articles.map(article => article.id));
    const notes = [];
    for (const article of published) {
      if (!article || !categoryNames.has(currentCategory(article.category)) || typeof article.title !== "string" ||
          typeof article.id !== "string" || ids.has(article.id)) continue;
      const bodyUrl = resolveBodyPath(article.bodyPath);
      if (!bodyUrl && typeof article.html !== "string") continue;
      const idPrefix = "note-" + article.category + "-";
      if (!article.id.startsWith(idPrefix) || article.id.length === idPrefix.length) continue;
      const filename = article.id.slice(idPrefix.length);
      const filenameDate = filename.match(/(?:^|\D)(\d{4}-\d{2}-\d{2})(?=\D|$)/)?.[1] ?? "";
      let searchText;
      if (!bodyUrl) {
        const template = document.createElement("template");
        template.innerHTML = article.html;
        searchText = template.content.textContent;
      }
      ids.add(article.id);
      notes.push({ ...article, bodyUrl, category: currentCategory(article.category), sourceCategory: article.category,
        date: article.date || filenameDate, searchText });
    }
    notes.sort(newestFirst);
    siteArticles = [...notes, ...articles];
    catalogState = "ready";
  } catch {
    catalogState = "error";
  }
  route(false, true);
  if (searchDialog.open) renderSearch();
}

loadArticles(true);
