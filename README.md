# 硬件杂谈笔记

## 发文与子分类

在 [`_data/subcategories.yml`](_data/subcategories.yml) 中维护子分类。每行左侧是分类代号，右侧是显示名称。新增、删除或移动一行即可调整分类。改显示名称时保留原代号，文章会继续归到同一分类。

专业书笔记上传到 `articles/books/`，图片和视频放在 `articles/books/media/`。例如，模电笔记可在 Markdown 开头写：

```yaml
---
title: 模拟电子技术 · 认识差分放大电路
subcategory: analog
---
```

硬件和英语文章也用 `subcategory` 填对应栏目下的代号。没有填写或分类已删除的文章会归到「未分类」。每日新闻继续按日期浏览。提交到 `main` 后，由作者审核本次部署再上线。

## 网站构建

Jekyll 为 Markdown 生成单篇 HTML，`articles-index.json` 只存文章目录。打开文章时加载对应正文，输入搜索词时加载 `articles-search.json`。已有的入门笔记保存在 `content.js`，首页学习路线在 `index.html`，样式在 `styles.css`。

文章目录从正文小标题生成。写 Markdown 时，用 `##` 标记章节、用 `###` 标记下一级。可以在文章开头的 YAML 信息区添加 `keywords: [去耦电容, PCB 布局, 瞬态电流]`。网站也识别 `tags`，旧文章按标题和章节内容生成关键词。

首页轮播依次使用石墨色芯片特写 `pcb-industrial.jpg`、深绿色电路板 `pcb-hero.jpg` 和测试台 `images/topic-hardware.jpg`。调整首页图片时可修改 `index.html` 中的 `.hero-slide` 和对应的切换按钮。

页面照片由图像生成工具制作，压缩后保存在 `images/`。

| 文件 | 画面设计 |
| --- | --- |
| `industrial-surface.jpg` | 磨砂玻璃、银灰阳极铝和淡色布线，中央留作标题区。 |
| `topic-news.jpg` | 半导体装配线上的精密贴片机械，带暗红侧光。 |
| `topic-hardware.jpg` | 蓝灰色测试台上的示波器、探针和实验电路板。 |
| `topic-pcb.jpg` | 深青色电路板上的金属焊盘、走线和镀孔。 |
| `topic-weekly.jpg` | 工作台上的方格实验本、铅笔和铜色样板。 |
| `topic-english.jpg` | 技术数据手册、铅笔和带金属引脚的集成电路。 |
