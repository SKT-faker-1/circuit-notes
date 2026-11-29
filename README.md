# 硬件杂谈笔记

## 预览

解压压缩包，双击 index.html。站点只需要浏览器，不需要安装依赖。

## 更新内容

文章和栏目都在 content.js。新增文章时，在 articles 列表顶部插入一条记录。
- id 用新的简短英文标识，使用小写字母、数字或连字符。
- category 对应 categories 中的栏目 id。
- sections 中，每项是一个小标题和一段正文。
- 新闻可填写 date 和 source，记录消息日期与原始来源。
- practice 是可选的练习内容。
- 首页的站名和入门路线在 index.html，样式在 styles.css。

## 放到 GitHub Pages

把解压后的网页文件放在你自己的 GitHub 仓库根目录。将该仓库 Pages 的发布来源设为相应分支的根目录。发布地址生成后可用来分享网站。

首页主图 pcb-industrial.jpg 通过内置图像生成工具制作。画面为石墨色印制电路板的工业微距摄影，强调芯片金属引脚、焊点、走线和克制的红色侧光。实战区使用 pcb-hero.jpg，其主题为深绿色印制电路板、黑色微控制器与金色走线。
