# 硬件杂谈笔记

## 在 GitHub 发文

- 打开[发文入口](https://skt-faker-1.github.io/circuit-notes/publish.html)，找到对应专栏，选择写新文章或上传 Markdown。
- 文件放在 `articles/<专栏>/<文件名>.md`，支持中文文件名。普通 Markdown 可以用一级标题和文件名里的 `YYYY-MM-DD` 日期。想指定标题、简介和日期，可在发文入口复制模板。提交到 `main` 后，GitHub Pages 会构建文章索引。
- 图片或短视频上传到同一专栏的 `media`。图片用 `![图片说明](media/photo.jpg)`，视频用单独一段的 `[实验演示](media/demo.mp4)`。WebM 也可在文章内播放。长视频可以添加视频平台链接。
- 已有的入门笔记保存在 `content.js`。首页学习路线在 `index.html`，样式在 `styles.css`。

## 网站构建

GitHub Pages 从 `main` 的根目录发布。Jekyll 将 Markdown 转成网站使用的 `articles-index.json`。可在线确认首页、专栏和文章页。保留 Markdown 的文件名可维持已有文章链接。

首页主图 `pcb-industrial.jpg` 为生成的石墨色 PCB 工业微距图，采用红色侧光。实战图 `pcb-hero.jpg` 为生成的深绿色 PCB 图。

页面照片由图像生成工具制作，压缩后保存在 `images/`。

| 文件 | 画面设计 |
| --- | --- |
| `industrial-surface.jpg` | 磨砂玻璃、银灰阳极铝和淡色布线，中央留作标题区。 |
| `topic-news.jpg` | 半导体装配线上的精密贴片机械，带暗红侧光。 |
| `topic-hardware.jpg` | 蓝灰色测试台上的示波器、探针和实验电路板。 |
| `topic-pcb.jpg` | 深青色电路板上的金属焊盘、走线和镀孔。 |
| `topic-weekly.jpg` | 工作台上的方格实验本、铅笔和铜色样板。 |
| `topic-english.jpg` | 技术数据手册、铅笔和带金属引脚的集成电路。 |
