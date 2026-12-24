# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

`nav-ai` 是一个中文静态导航网站，汇集 AI 工具、教程、新闻和项目。生产站点为 `https://nav-ai.luomor.com`，域名由 `CNAME` 文件配置。

首页已使用 Tailwind CSS 重构；其余内容页面仍是渲染后的 HTML。旧页面标注的生成器是 Hugo 0.111.3，但仓库没有 Hugo 模板、内容源文件或配置文件，因此没有可用的 Hugo 重新构建命令。

## 常用命令

首次安装样式构建依赖：

```bash
npm install
```

编译首页的 Tailwind CSS，或监听样式变化：

```bash
npm run build:css
npm run dev:css
```

在仓库根目录启动本地服务器：

```bash
npm run serve
```

然后访问 `http://127.0.0.1:8000/`。必须从仓库根目录提供服务，不要通过 `file://` 直接打开 HTML，也不要将站点部署在子路径下，因为许多资源和内部链接使用 `/assets/...`、`/tutorial/...` 等根相对路径。

仓库没有自动化测试、代码检查或 CI 配置。修改后请在浏览器中验证相关的桌面端和移动端布局、导航锚点、站内筛选、联网搜索及内部教程链接。编译后的 `assets/css/nav-ai.css` 随仓库保存，静态托管时无需运行 npm；`README.MD` 中描述了通用托管流程。

## 代码架构

### 首页

`index.html` 是包含全部工具卡片的静态 HTML，不依赖运行时组件框架：

- 桌面侧边栏和移动端横向导航通过哈希链接指向分类。每个导航 `href="#..."` 必须与对应 `<section>` 的 `id` 一致。
- 每个工具使用 `[data-tool-card]` 元素。`data-name`、`data-description`、`data-url` 和小写组合的 `data-search` 供筛选与随机推荐使用；修改卡片内容时需同步更新这些属性。默认只显示每类前 6 个，其余带有 `data-extra-card`。
- `assets/js/nav-ai.js` 实现站内筛选、多引擎联网搜索、分类展开、滚动高亮、深浅色模式、移动菜单及随机推荐。`/`、`⌘/Ctrl + K` 聚焦搜索，`Escape` 清除当前筛选。
- 首页使用原生图片懒加载，加载失败时统一回退到 `/assets/images/logos/default.webp`。
- 深浅色模式通过 `<html>` 上的 `dark` 类和 `localStorage` 保存；Tailwind 的 class 深色变体在源 CSS 中通过 `@custom-variant` 配置。

### 内容页面

`tutorial/` 和 `newtutorial/` 包含独立的工具教程；`news/` 和 `photo/` 包含按日期组织的内容及列表页；`about/` 包含关于页面。这些都是独立的渲染后 HTML 文档，各自重复包含页头、侧边栏和页脚，并非运行时引入的公共模板。因此，修改公共布局时，需要明确修改每个目标页面。子目录页面通过 `/#<hash>` 链接到首页分类。

`index.xml`、各分类的订阅源和 `sitemap.xml` 都是预生成的 XML，修改 HTML 后不会自动更新。`404.html` 是静态的未找到页面。

### 静态资源与样式

- `assets/css/nav-ai-source.css` 是 Tailwind 入口，包含设计令牌和少量组件样式。修改首页工具类或该文件后运行 `npm run build:css`，生成 `assets/css/nav-ai.css`；不要直接手工编辑生成文件。
- `assets/js/nav-ai.js` 只用于新首页。旧内容页面继续使用 `assets/js/content-search.js`、`assets/js/app-anim.js` 和内联脚本。
- `assets/css/custom-style.css` 是旧页面的站点专用覆盖样式，在旧主题主样式之后加载。
- `assets/` 中带版本号或已压缩的旧文件以及 `plugins/` 下的文件属于随项目保存的第三方代码，普通站点修改不应重写这些文件。
- `assets/images/logos/` 保存工具图标，`images/blog/` 保存文章图片。
- `scss/style.min.css` 是旧内容页面引用的已编译 CSS；尽管目录名为 `scss`，仓库中没有 Sass 源文件或编译配置。

### 外部服务

新首页保留 Google 广告与分析、百度统计；旧内容页面还会使用百度搜索建议、和风天气及一言等服务。这些集成需要网络连接，并可能独立于本地修改发生故障；排查问题时应区分第三方控制台或网络错误与仓库代码引入的回归。
