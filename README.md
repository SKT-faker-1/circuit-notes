# 硬件杂谈笔记

## 网站构建

Jekyll 为 Markdown 生成单篇 HTML，`articles-index.json` 只存文章目录。打开文章时加载对应正文，输入搜索词时加载 `articles-search.json`。已有的入门笔记保存在 `content.js`，首页学习路线在 `index.html`，样式在 `styles.css`。

文章目录从正文小标题生成。写 Markdown 时，用 `##` 标记章节、用 `###` 标记下一级。可以在文章开头的 YAML 信息区添加 `keywords: [去耦电容, PCB 布局, 瞬态电流]`。网站也识别 `tags`，旧文章按标题和章节内容生成关键词。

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
