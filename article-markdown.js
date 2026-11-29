"use strict";

const markdownTags = new Set([
  "p", "div", "span", "blockquote", "ul", "ol", "li", "strong", "em", "del",
  "code", "pre", "hr", "br", "h1", "h2", "h3", "h4", "h5", "h6",
  "table", "thead", "tbody", "tr", "th", "td", "a", "img"
]);

function markdownUrl(value, base) {
  if (!value) return null;
  try {
    const url = new URL(value, base);
    return ["https:", "http:"].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function markdownVideo(url, title) {
  const figure = document.createElement("figure");
  figure.className = "article-video";
  const video = document.createElement("video");
  video.controls = true;
  video.playsInline = true;
  video.preload = "none";
  video.src = url.href;
  video.setAttribute("aria-label", title);
  const caption = document.createElement("figcaption");
  const fallback = document.createElement("a");
  fallback.href = url.href;
  fallback.textContent = title + " · 打开视频文件";
  caption.append(fallback);
  figure.append(video, caption);
  return figure;
}

function copyMarkdownNode(source, base) {
  if (source.nodeType === Node.TEXT_NODE) return document.createTextNode(source.textContent);
  if (source.nodeType !== Node.ELEMENT_NODE || !markdownTags.has(source.localName)) return null;
  const tag = source.localName;
  if (tag === "p" && source.children.length === 1 && source.firstElementChild.localName === "a") {
    const link = source.firstElementChild;
    const url = markdownUrl(link.getAttribute("href"), base);
    if (source.textContent.trim() === link.textContent.trim() && url && /\.(mp4|webm)$/i.test(url.pathname)) {
      return markdownVideo(url, link.textContent.trim() || "文章视频");
    }
  }

  const copy = document.createElement(tag === "h1" ? "h2" : tag);
  if (tag === "a") {
    const target = markdownUrl(source.getAttribute("href"), base);
    if (target) copy.href = target.href;
  }
  if (tag === "img") {
    const image = markdownUrl(source.getAttribute("src"), base);
    if (!image) return null;
    copy.src = image.href;
    copy.alt = source.getAttribute("alt") || "";
    copy.loading = "lazy";
    copy.decoding = "async";
  }
  appendMarkdownChildren(copy, source, base);
  return copy;
}

function appendMarkdownChildren(target, source, base) {
  for (const child of source.childNodes) {
    const content = copyMarkdownNode(child, base);
    if (content) target.append(content);
  }
}

function renderMarkdown(article, html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const fragment = document.createDocumentFragment();
  const base = new URL("articles/" + (article.sourceCategory ?? article.category) + "/", document.baseURI);
  const source = template.content.querySelector("[data-article-body]") ??
    template.content.querySelector("main, .markdown-body") ?? template.content;
  appendMarkdownChildren(fragment, source, base);
  return fragment;
}
