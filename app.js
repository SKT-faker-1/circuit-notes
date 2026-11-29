"use strict";

const siteName = "硬件杂谈笔记";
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
const searchDialog = document.querySelector("#search-dialog");
const searchButton = document.querySelector("#open-search");
const searchInput = document.querySelector("#search-input");
const searchResults = document.querySelector("#search-results");
let siteArticles = articles;

function showSections(...visible) {
  for (const section of [hero, topics, learningPath, notebook, reader, roadmap]) {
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

function articleMeta(article) {
  return [article.date, article.duration].filter(Boolean).join(" · ");
}

function articleHref(id) {
  return "#article/" + encodeURIComponent(id);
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
  const back = link("reader-back", "#category/" + article.category, "返回" + categoryNames.get(article.category));
  const label = categoryLabel(article.category);
  const title = element("h1", "", article.title);
  title.id = "article-title";
  title.tabIndex = -1;
  const body = element("div", "reader-body");
  if (article.html) {
    body.append(renderMarkdown(article));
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
    element("p", "reader-summary", article.summary), body);
  document.title = article.title + " | " + siteName;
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
  sectionMeta.textContent = category ? category.description : "共 " + siteArticles.length + " 篇";
  document.title = category ? category.title + " | " + siteName : siteName;
  if (category || showAll) {
    articleList.replaceChildren(makeList(items));
  } else {
    const [feature, ...others] = items;
    const grid = element("div", "home-grid");
    const card = link("feature-card", articleHref(feature.id));
    card.dataset.category = feature.category;
    card.append(categoryLabel(feature.category),
      element("h3", "", feature.title), element("p", "", feature.summary),
      element("span", "article-meta", articleMeta(feature)));
    grid.append(card, makeList(others.slice(0, 4)));
    articleList.replaceChildren(grid, link("list-more", "#notebook", "浏览全部文章"));
  }

  if (scrollTarget) {
    const targetHeading = scrollTarget === topics ? topicsTitle : heading;
    if (navigate) targetHeading.focus({ preventScroll: true });
    scrollTarget.scrollIntoView({ block: "start" });
  } else if (navigate) {
    window.scrollTo(0, 0);
  }
}

function route(navigate) {
  const [page, encodedId] = window.location.hash.slice(1).split("/");
  let id;
  try {
    id = decodeURIComponent(encodedId ?? "");
  } catch {
    id = "";
  }
  if (page === "roadmap") {
    showSections(roadmap);
    document.title = "硬件学习之路 | " + siteName;
    if (navigate) roadmapTitle.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return;
  }
  const article = page === "article" && siteArticles.find(item => item.id === id);
  if (article) {
    showReadingPage(article, navigate);
    return;
  }
  const category = page === "category" && categories.find(item => item.id === currentCategory(id));
  const showAll = page === "notebook";
  const scrollTarget = page === "topics" ? topics : category || showAll ? notebook : null;
  showNotebook(category, showAll, navigate, scrollTarget);
}

function renderSearch() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  if (!query) {
    searchResults.replaceChildren(element("p", "", "可以搜索标题、栏目或正文。"));
    return;
  }
  const terms = query.split(/\s+/);
  const matches = siteArticles.filter(article => {
    const index = [article.title, article.summary, categoryNames.get(article.category),
      article.searchText, ...(article.sections ?? []).flat(), article.practice].join(" ").toLocaleLowerCase();
    return terms.every(term => index.includes(term));
  });
  searchResults.replaceChildren(matches.length ? makeList(matches) : element("p", "", "没有找到相关文章，试试更短的关键词。"));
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

async function loadArticles() {
  try {
    const response = await fetch("articles-index.json", { cache: "no-cache" });
    if (!response.ok) return;
    const published = await response.json();
    if (!Array.isArray(published)) return;
    const ids = new Set(articles.map(article => article.id));
    const notes = [];
    for (const article of published) {
      if (!article || !categoryNames.has(currentCategory(article.category)) || typeof article.title !== "string" ||
          typeof article.html !== "string" || typeof article.id !== "string" || ids.has(article.id)) continue;
      const idPrefix = "note-" + article.category + "-";
      if (!article.id.startsWith(idPrefix) || article.id.length === idPrefix.length) continue;
      const filename = article.id.slice(idPrefix.length);
      const filenameDate = filename.match(/(?:^|\D)(\d{4}-\d{2}-\d{2})(?=\D|$)/)?.[1] ?? "";
      const template = document.createElement("template");
      template.innerHTML = article.html;
      const { textContent: searchText } = template.content;
      ids.add(article.id);
      notes.push({ ...article, category: currentCategory(article.category), sourceCategory: article.category,
        date: article.date || filenameDate, searchText });
    }
    notes.sort(newestFirst);
    siteArticles = [...notes, ...articles];
  } catch {
    // Keep the original notes readable when the generated index is unavailable.
  }
}

loadArticles().then(() => route(false));
