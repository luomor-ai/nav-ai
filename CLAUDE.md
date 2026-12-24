# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

`nav-ai` 是一个中文静态导航网站，汇集 AI 工具、教程、新闻和项目。生产站点为 `https://nav-ai.luomor.com`，域名由 `CNAME` 文件配置。

全站 181 个 HTML 页面已使用 Tailwind CSS 重构，包括首页、教程、新闻、图片、列表分页、关于页、跳转页和 404 页面。它们是独立的静态文档，不依赖运行时组件框架。旧 HTML 标注的生成器是 Hugo 0.111.3，但仓库没有 Hugo 模板、内容源文件或配置文件，因此没有可用的 Hugo 重新构建命令。

## 常用命令

首次安装样式构建依赖：

```bash
npm install
```

编译全站 Tailwind CSS，或监听样式变化：

```bash
npm run build:css
npm run dev:css
```

在仓库根目录启动本地服务器：

```bash
npm run serve
```

然后访问 `http://127.0.0.1:8000/`。必须从仓库根目录提供服务，不要通过 `file://` 直接打开 HTML，也不要将站点部署在子路径下，因为资源和内部链接使用 `/assets/...`、`/tutorial/...` 等根相对路径。

仓库没有自动化测试、代码检查或 CI 配置。修改后请在浏览器中验证相关的桌面端和移动端布局、导航锚点、站内筛选、联网搜索、文章目录及分页链接。编译后的 `assets/css/nav-ai.css` 随仓库保存，静态托管时无需运行 npm；`README.MD` 中描述了通用托管流程。

## 代码架构

### 首页

`index.html` 包含全部工具卡片的静态 HTML：

- 桌面侧边栏和移动端横向导航通过哈希链接指向分类。每个导航 `href="#..."` 必须与对应 `<section>` 的 `id` 一致。
- 每个工具使用 `[data-tool-card]` 元素。`data-name`、`data-description`、`data-url` 和小写组合的 `data-search` 供筛选与随机推荐使用；修改卡片内容时需同步更新这些属性。默认只显示每类前 6 个，其余带有 `data-extra-card`。
- `assets/js/nav-ai.js` 只实现首页的站内筛选、多引擎联网搜索、分类展开、滚动高亮和随机推荐。`/`、`⌘/Ctrl + K` 聚焦搜索，`Escape` 清除当前筛选。
- 首页图片使用原生懒加载，加载失败时回退到 `/assets/images/logos/default.webp`。

### 详情、列表与特殊页面

- `tutorial/` 和 `about/` 是 Markdown 风格详情页；`newtutorial/` 的工具详情另含首图、简介和外部访问按钮。
- `news/` 和 `photo/` 的日期目录是详情页，保留原首图、日期、阅读时间和正文标题锚点。图片详情不会在正文中重复展示首图。
- 正文统一使用 `.article-prose`，其标题、列表、链接、代码块、引用、图片和表格样式位于 `nav-ai-source.css`。目录由正文标题生成并直接输出为静态链接，移动端使用可展开的 `<details>`。
- `news/`、`photo/`、`newtutorial/` 下的列表及 `page/N/` 使用响应式卡片和分页。三个 `page/1/` 页面保留 canonical、noindex 和自动跳转，但跳转使用同源相对路径。
- 所有页面都有独立完整的页头、页脚和导航，并非运行时引入的公共模板。修改公共布局时，需要同步修改每个目标页面。
- `404.html` 是完整设计的静态未找到页面。

`index.xml`、各分类的订阅源和 `sitemap.xml` 仍是预生成 XML，修改 HTML 后不会自动更新。

### 公共样式、脚本与资源

- `assets/css/nav-ai-source.css` 是 Tailwind 入口，包含设计令牌、深色变体、首页组件和正文样式。修改任意 HTML 工具类或该文件后运行 `npm run build:css`，生成 `assets/css/nav-ai.css`；不要直接手工编辑生成文件。
- `assets/js/site.js` 由全站所有页面加载，负责深浅色模式、移动菜单、返回顶部、阅读进度和当前年份；`assets/js/nav-ai.js` 只由首页额外加载。
- 深浅色模式通过 `<html>` 上的 `dark` 类和 `localStorage` 保存；Tailwind 的 class 深色变体在源 CSS 中通过 `@custom-variant` 配置。
- `assets/images/icons.svg` 是全站共享的 SVG symbol 图标文件，通过 `/assets/images/icons.svg#icon-...` 引用。
- `assets/images/logos/` 保存工具图标，`assets/images/screenshot/` 保存教程截图，`images/blog/` 保存新闻与图片内容。
- `assets/images/content-placeholder.svg` 用于原文引用但仓库中缺失的内容图片。
- 旧主题、jQuery、插件和 `scss/style.min.css` 等文件仍保留在仓库中，但重构后的 HTML 不再加载它们。删除这些遗留资源前，应另行确认站外引用与后续需求。

### 外部服务

全站保留 Google Analytics 和百度统计，首页额外保留 Google AdSense；旧内容页面的 Gitalk、百度搜索建议、和风天气及一言等集成不再加载。这些外部服务需要网络连接，并可能独立于本地修改发生故障；排查问题时应区分第三方控制台或网络错误与仓库代码引入的回归。
