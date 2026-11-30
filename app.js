"use strict";

const siteName = "硬件杂谈笔记";
const feedbackRepository = "https://github.com/SKT-faker-1/circuit-notes";
const publicSite = "https://skt-faker-1.github.io/circuit-notes/";
const categoryNames = new Map(categories.map(category => [category.id, category.title]));
const articleCategoryNames = new Map([...categoryNames, ["pcb", "PCB 实战"]]);
const hero = document.querySelector(".hero");
const topics = document.querySelector("#topics");
const topicsTitle = document.querySelector("#topics-title");
const categoryNav = document.querySelector("#categories");
const learningPath = document.querySelector("#learning-path");
const notebook = document.querySelector("#notebook");
const subcategoryNav = document.querySelector("#subcategory-nav");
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
const wideReader = window.matchMedia("(min-width: 960px)");
const uncategorized = "uncategorized";
const subcategories = readSubcategories();
const previousHardwareSections = new Map([
  ["basics", ["hardware", "components"]],
  ["power", ["hardware", "power-design"]],
  ["analog", ["books", "analog"]],
  ["digital", ["books", "digital"]]
]);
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

function decodeHashPart(value = "") {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
}

function keywordList(value) {
  const parts = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[,，、;；]/) : [];
  return [...new Set(parts.filter(part => typeof part === "string").map(part => part.trim()).filter(Boolean))];
}

function articleKeywords(article) {
  const keywords = keywordList(article.keywords ?? article.tags);
  return keywords.length ? keywords : article.inferredKeywords ?? [];
}

function inferredKeywords(article, body, headings) {
  const series = article.title.split(/·|\d{4}-\d{2}-\d{2}/)[0].trim()
    .replace(/^每日\s*|(?:学习简报|日报|动态)$/g, "").split("与").map(term => term.trim());
  const lead = body.querySelector("blockquote")?.textContent.match(/本期主线\s*[：:]\s*([^\n]+)/)?.[1];
  const mainTopic = lead?.split(/[。！？】」》—–（(]/)[0].trim();
  const storyTitles = [...body.querySelectorAll("p > strong:first-child")]
    .map(strong => strong.textContent.match(/^\s*(?:\d+[.、]\s*)?【标题】\s*(.+)/)?.[1]).filter(Boolean);
  const topics = [lead, ...storyTitles, ...headings.map(node => node.textContent.trim()), article.summary];
  const generic = /^(?:主条|动态|要点|简讯|补收|用法|导读|参考|原始链接|延伸阅读|动手练习|总结|结论|附录|目录|来源|事件内容|技术核心|工程视角|说明)(?:\s*[\d一二三四五六七八九十]+)?$|^(?:筛选窗口|选题窗口|已规避|去重)/;
  const terms = topics.filter(Boolean).flatMap(topic => {
    const clean = topic.replace(/^(?:(?:动态|主条|要点)\s*[\d一二三四五六七八九十]+\s*[:：]|\d+\s*[.、)]|第[一二三四五六七八九十]+部分)\s*/, "")
      .replace(/^[【「《（(\s]+/, "");
    if (generic.test(clean)) return [];
    const withoutMeasurements = clean.replace(/\b(?:sub-)?\d+(?:\.\d+)?\s*(?:[kMGT]?(?:bps|Hz|B\/s)|ps|ns|µs|us|ms|nm|mm|kg|mV|mA|dB)(?:\s*\/\s*pin)?\b/gi, " ");
    const names = withoutMeasurements.match(/\b[A-Za-z][A-Za-z0-9.+#-]*(?:[ \t]+[A-Za-z0-9][A-Za-z0-9.+#-]*){0,2}|信号完整性|电源完整性|通道损耗|过孔残桩|人形机器人|伺服驱动|模仿学习|运动控制|具身智能|工业机器人|世界(?:[-– ]?动作)?模型|灵巧手|运动规划|端到端/g) ?? [];
    if (names.length) return names.map(name => name.replace(/[.-]+$/, "")).filter(name => name.length > 1);
    const phrase = clean.split(/[：:，、；;。！？!?】」》—–（(]/)[0].trim();
    return /^[\p{L}\p{N}]/u.test(phrase) && phrase.length >= 2 && phrase.length <= 22 ? [phrase] : [];
  });
  const related = [mainTopic?.length <= 28 ? mainTopic : "", ...terms, ...series, articleCategoryNames.get(article.category)];
  return keywordList(related).slice(0, 6);
}

function displayKeywords(list, keywords) {
  list.hidden = !keywords.length;
  list.querySelector("ul").replaceChildren(...keywords.map(keyword => element("li", "", keyword)));
}

function showArticlePosition(section, focus) {
  const outline = reader.querySelector(".reader-toc");
  outline?.querySelector("[aria-current]")?.removeAttribute("aria-current");
  if (!section) {
    if (focus) {
      reader.querySelector("#article-title").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    return;
  }
  const entry = [...(outline?.querySelectorAll("a") ?? [])].find(link => link.dataset.section === section);
  const target = document.getElementById(section);
  if (!entry || !target) return;
  entry.setAttribute("aria-current", "location");
  if (focus) target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start" });
}

function updateArticleOutline(article, body, outline, keywords) {
  const first = body.firstElementChild;
  if (first?.matches("h2") && first.textContent.trim() === article.title.trim()) first.remove();
  const headings = [...body.querySelectorAll("h2, h3, h4, h5, h6")].filter(node => node.textContent.trim());
  const sections = headings.filter(node => node.matches("h2, h3"));
  const targets = sections.length ? sections : headings.length ? headings : [body];
  const minLevel = Math.min(...targets.map(node => Number(node.tagName[1]) || 2));
  const used = new Set();
  const list = outline.querySelector("ol");
  for (const target of targets) {
    const title = target === body ? "正文" : target.textContent.replace(/\s+/g, " ").trim();
    const slug = title.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/^-|-$/g, "");
    const base = "section-" + (Array.from(slug).slice(0, 72).join("") || "正文");
    let sectionId = base;
    for (let duplicate = 2; used.has(sectionId); duplicate++) sectionId = base + "-" + duplicate;
    used.add(sectionId);
    target.id = sectionId;
    target.tabIndex = -1;
    target.classList.add("reader-anchor");
    const item = element("li");
    item.style.setProperty("--toc-depth", Math.min(2, (Number(target.tagName[1]) || 2) - minLevel));
    const entry = link("", articleHref(article.id) + "/" + encodeURIComponent(sectionId), title);
    entry.dataset.section = sectionId;
    entry.addEventListener("click", event => {
      if (window.location.hash !== entry.hash || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showArticlePosition(sectionId, true);
    });
    item.append(entry);
    list.append(item);
  }
  outline.hidden = false;
  if (keywords.hidden) {
    article.inferredKeywords = inferredKeywords(article, body, headings);
    displayKeywords(keywords, article.inferredKeywords);
    if (searchDialog.open) renderSearch();
  }
  const section = decodeHashPart(window.location.hash.split("/")[2]);
  if (!reader.hidden && section) showArticlePosition(section, true);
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
  if (id === "courses") return "hardware";
  return id === "weekly" ? "books" : id;
}

function readSubcategories() {
  const result = new Map();
  if (!notebook.dataset.subcategories) return result;
  let config;
  try {
    config = JSON.parse(notebook.dataset.subcategories);
  } catch {
    return result;
  }
  for (const { id } of categories) {
    if (id === "news") continue;
    const entries = config?.[id];
    const groups = Object.entries(entries && typeof entries === "object" ? entries : {}).filter(([key, title]) =>
      key !== uncategorized && /^[a-z][a-z0-9-]*$/.test(key) && typeof title === "string" && title.trim());
    result.set(id, new Map(groups));
  }
  return result;
}

function articleSubcategory(article) {
  const groups = subcategories.get(article.category);
  if (!groups) return "";
  return groups.has(article.subcategory) ? article.subcategory : uncategorized;
}

function categoryHref(id, subcategory = "") {
  return "#category/" + id + (subcategory ? "/" + subcategory : "");
}

function categoryLabel(id) {
  const label = element("span", "article-label", articleCategoryNames.get(id));
  label.dataset.category = id;
  return label;
}

for (const category of categories) {
  const categoryLink = link("category-link", categoryHref(category.id));
  categoryLink.dataset.category = category.id;
  const icon = element("span", "category-icon", category.icon);
  icon.setAttribute("aria-hidden", "true");
  const detail = element("span", "category-detail");
  detail.append(element("span", "category-title", category.title),
    element("span", "category-description", category.description));
  categoryLink.append(icon, detail);
  categoryNav.append(categoryLink);
}

function makeRow(article, titleTag) {
  const row = link("article-row", articleHref(article.id));
  row.dataset.category = article.category;
  const titleGroup = element("div");
  titleGroup.append(
    categoryLabel(article.category),
    element(titleTag, "", article.title)
  );
  row.append(titleGroup, element("span", "article-meta", article.date || article.duration));
  return row;
}

function makeList(items, titleTag = "h3", emptyMessage = "这个专栏还没有文章。") {
  if (!items.length) return element("p", "article-list-empty", emptyMessage);
  const list = element("div", "article-list");
  list.append(...items.map(article => makeRow(article, titleTag)));
  return list;
}

function renderSubcategoryNav(category, groups, selected, byGroup) {
  if (!subcategoryNav) return;
  subcategoryNav.hidden = !groups;
  if (!groups) return;
  const active = categoryHref(category.id, selected);
  if (subcategoryNav.dataset.active !== active) {
    subcategoryNav.dataset.active = active;
    subcategoryNav.classList.toggle("subcategory-overview", !selected);
    const options = [...groups, [uncategorized, "未分类"]];
    if (selected) options.unshift(["", "全部分类"]);
    subcategoryNav.replaceChildren(...options.map(([id, title]) => {
      const item = link("subcategory-link", categoryHref(category.id, id));
      item.append(element("span", "subcategory-name", title));
      if (id === selected) item.setAttribute("aria-current", "page");
      if (!selected) {
        const count = element("span", "subcategory-count");
        count.dataset.subcategory = id;
        item.append(count);
      }
      return item;
    }));
  }
  if (!selected) {
    for (const count of subcategoryNav.querySelectorAll(".subcategory-count")) {
      count.textContent = catalogState === "ready" ? (byGroup.get(count.dataset.subcategory)?.length ?? 0) + " 篇" : "";
    }
  }
}

function groupArticles(items) {
  const byGroup = new Map();
  for (const article of items) {
    const id = articleSubcategory(article);
    if (!byGroup.has(id)) byGroup.set(id, []);
    byGroup.get(id).push(article);
  }
  return byGroup;
}

function makeSubcategoryGroups(byGroup, groups, selected) {
  const ordered = [...groups, [uncategorized, "未分类"]];
  return ordered.filter(([id]) => (!selected || id === selected) && (byGroup.has(id) || (selected && catalogState === "ready"))).map(([id, title]) => {
    const group = element("section", "subcategory-group");
    group.dataset.subcategory = id;
    group.append(element("h3", "", title), makeList(byGroup.get(id) ?? [], "h4", "这个分类还没有文章。"));
    return group;
  });
}

function readerNavigation(article) {
  const categoryTitle = categoryNames.get(article.category);
  if (!categoryTitle) return link("reader-back", "#roadmap", "返回硬件学习之路");
  const parentHref = categoryHref(article.category);
  const subcategory = articleSubcategory(article);
  if (!subcategory) return link("reader-back", parentHref, "返回" + categoryTitle);
  const subcategoryTitle = subcategories.get(article.category).get(subcategory) ?? "未分类";
  const navigation = element("nav", "reader-breadcrumbs");
  navigation.setAttribute("aria-label", "文章所属分类");
  const separator = element("span", "", "›");
  separator.setAttribute("aria-hidden", "true");
  navigation.append(link("reader-crumb", parentHref, categoryTitle), separator,
    link("reader-back", categoryHref(article.category, subcategory), subcategoryTitle));
  return navigation;
}

function showReadingPage(article, navigate) {
  showSections(reader);
  reader.dataset.category = article.category;
  reader.dataset.article = article.id;
  const back = readerNavigation(article);
  const label = categoryLabel(article.category);
  const title = element("h1", "", article.title);
  title.id = "article-title";
  title.tabIndex = -1;
  const keywords = element("div", "reader-keywords");
  const keywordItems = element("ul");
  keywordItems.setAttribute("aria-label", "关键词");
  keywords.append(element("span", "", "关键词"), keywordItems);
  displayKeywords(keywords, articleKeywords(article));
  const outline = element("details", "reader-toc");
  outline.hidden = true;
  outline.open = wideReader.matches;
  const toc = element("nav");
  toc.setAttribute("aria-label", "文章目录");
  toc.append(element("ol"));
  outline.append(element("summary", "", "文章目录"), toc);
  const layout = element("div", "reader-layout");
  const content = element("div", "reader-content");
  const body = element("div", "reader-body");
  content.append(body, readerFeedback(article));
  layout.append(outline, content);
  const labelRow = element("div");
  labelRow.append(label);
  reader.replaceChildren(back, labelRow, title, element("div", "article-meta", articleMeta(article)),
    keywords, element("p", "reader-summary", article.summary), layout);
  document.title = article.title + " | " + siteName;
  if (navigate) showArticlePosition("", true);
  if (article.bodyUrl || article.html) {
    fillArticleBody(article, body, outline, keywords);
    return;
  }
  for (const [subtitle, copy] of article.sections) {
    body.append(element("h2", "", subtitle), element("p", "", copy));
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
  updateArticleOutline(article, body, outline, keywords);
}

async function fillArticleBody(article, body, outline, keywords) {
  if (article.html) {
    body.replaceChildren(renderMarkdown(article, article.html));
    updateArticleOutline(article, body, outline, keywords);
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
    if (!body.isConnected) return;
    body.replaceChildren(renderMarkdown(article, html));
    updateArticleOutline(article, body, outline, keywords);
  } catch {
    if (body.isConnected) body.replaceChildren(loadingNote("正文暂时加载失败。", () => fillArticleBody(article, body, outline, keywords)));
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

function showNotebook(category, subcategory, showAll, navigate, scrollTarget) {
  if (showAll) showSections(notebook);
  else if (category) showSections(topics, notebook);
  else showSections(hero, topics, learningPath, notebook);
  for (const entry of categoryNav.querySelectorAll("a")) {
    const selected = category && entry.hash === categoryHref(category.id);
    if (selected) entry.setAttribute("aria-current", "page");
    else entry.removeAttribute("aria-current");
  }

  const items = siteArticles.filter(article => category ? article.category === category.id : categoryNames.has(article.category));
  if (category?.id === "news") items.sort(newestFirst);
  if (category) notebook.dataset.category = category.id;
  else delete notebook.dataset.category;
  const groups = subcategories.get(category?.id);
  const byGroup = groups ? groupArticles(items) : null;
  const selected = groups && (subcategory === uncategorized || groups.has(subcategory)) ? subcategory : "";
  const selectedTitle = selected === uncategorized ? "未分类" : groups?.get(selected);
  renderSubcategoryNav(category, groups, selected, byGroup);
  heading.textContent = category ? category.title : showAll ? "全部文章" : "最近更新";
  sectionMeta.textContent = category ? category.description : catalogState === "ready" ? "共 " + items.length + " 篇" : "";
  document.title = [selectedTitle, category?.title, siteName].filter(Boolean).join(" | ");
  const content = [];
  if (catalogState === "loading") content.push(loadingNote("正在更新文章列表…"));
  if (catalogState === "error") content.push(loadingNote("新文章列表暂时加载失败。", loadArticles));
  if (groups) {
    const sections = makeSubcategoryGroups(byGroup, groups, selected);
    if (sections.length) content.push(...sections);
    else if (catalogState === "ready") content.push(makeList([]));
  } else if (category || showAll) {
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
  const [page, encodedId, encodedSection] = window.location.hash.slice(1).split("/");
  const id = decodeHashPart(encodedId);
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
    if (reader.hidden || reader.dataset.article !== article.id) showReadingPage(article, navigate);
    else if (!preservePosition) showArticlePosition(decodeHashPart(encodedSection), navigate);
    return;
  }
  if (page === "article") {
    showArticleNotice(navigate);
    return;
  }
  let categoryId = currentCategory(id);
  let subcategory = decodeHashPart(encodedSection);
  if (page === "category" && categoryId === "hardware" && !subcategories.get(categoryId)?.has(subcategory)) {
    const previous = previousHardwareSections.get(subcategory);
    if (previous && subcategories.get(previous[0])?.has(previous[1])) [categoryId, subcategory] = previous;
  }
  const category = page === "category" && categories.find(item => item.id === categoryId);
  const showAll = page === "notebook";
  const scrollTarget = preservePosition ? null : page === "topics" ? topics : category || showAll ? notebook : null;
  showNotebook(category, subcategory, showAll, navigate, scrollTarget);
}

function renderSearch() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  if (!query) {
    searchResults.replaceChildren(element("p", "", "可以搜索标题、栏目、子分类或正文。"));
    return;
  }
  const terms = query.split(/\s+/);
  if (searchState === "idle") loadSearch();
  const matches = siteArticles.filter(article => {
    if (!categoryNames.has(article.category)) return false;
    const index = [article.title, article.summary, categoryNames.get(article.category),
      subcategories.get(article.category)?.get(article.subcategory),
      ...articleKeywords(article),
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
wideReader.addEventListener?.("change", event => {
  const outline = reader.querySelector(".reader-toc");
  if (outline) outline.open = event.matches;
});

async function loadArticles(firstVisit = false) {
  if (catalogState === "loading") return;
  catalogState = "loading";
  route(false, !firstVisit);
  if (searchDialog.open) renderSearch();
  try {
    const readCatalog = () => fetchResource("articles-index.json?v=hardware-topics-1", "json");
    const published = await readCatalog().catch(readCatalog);
    if (!Array.isArray(published)) throw new Error("Invalid article index");
    const ids = new Set(articles.map(article => article.id));
    const notes = [];
    for (const article of published) {
      if (!article || !articleCategoryNames.has(currentCategory(article.category)) || typeof article.title !== "string" ||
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
