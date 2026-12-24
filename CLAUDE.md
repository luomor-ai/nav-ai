# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

`nav-ai` 是一个中文静态导航网站，汇集 AI 工具、教程、新闻和项目。生产站点为 `https://nav-ai.luomor.com`，域名由 `CNAME` 文件配置。

虽然 HTML 中标注的生成器是 Hugo 0.111.3，但当前仓库只包含渲染后的站点，没有 Hugo 模板、内容源文件或配置文件。请直接修改 HTML 和静态资源；当前仓库中没有可用的 Hugo 重新构建命令。

## 常用命令

在仓库根目录启动本地服务器：

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

然后访问 `http://127.0.0.1:8000/`。必须从仓库根目录提供服务，不要通过 `file://` 直接打开 HTML，也不要将站点部署在子路径下，因为许多资源和内部链接使用 `/assets/...`、`/tutorial/...` 等根相对路径。

仓库没有构建、依赖安装、代码检查或测试命令，也没有包管理清单或 CI 配置。修改后请在浏览器中验证相关的桌面端和移动端布局、导航锚点、搜索功能及内部教程链接。部署时只需将这些静态文件发布到静态托管服务；`README.MD` 中描述了通用托管流程。

## 代码架构

### 首页

`index.html` 是主要的手工编辑页面，包含完整首页，而不是在运行时组装组件：

- 侧边栏通过哈希链接指向各分类。每个侧边栏 `href="#..."` 必须与对应分类标题图标的 `id` 一致；内联 JavaScript 负责平滑滚动和关闭移动端侧边栏。
- 每个分类包含多个重复的 `.url-card` 区块。卡片的目标地址同时出现在 `href` 和 `data-url` 中，描述同时出现在可见文本和 `data-original-title` 中。部分卡片还通过独立的 `.togo` 链接跳转到教程。修改条目时，请同步更新这些字段。
- 搜索功能通过多组单选框支持多个搜索引擎。`assets/js/content-search.js` 提供百度 JSONP 搜索建议，`assets/js/app-anim.js` 提供主题的搜索和界面交互。`index.html` 末尾的全局 `theme` 对象必须先于 `app-anim.js` 定义。
- 其他首页内联逻辑包括哈希深链接滚动、基于 Cookie 的明暗模式以及新闻公告轮播。
- 文件顶部的大段 Google 广告内联代码属于第三方输出。请优先进行局部修改，避免重新格式化整个约 9,000 行的文件。

### 内容页面

`tutorial/` 和 `newtutorial/` 包含独立的工具教程；`news/` 和 `photo/` 包含按日期组织的内容及列表页；`about/` 包含关于页面。这些都是独立的渲染后 HTML 文档，各自重复包含页头、侧边栏和页脚，并非运行时引入的公共模板。因此，修改公共布局时，需要明确修改每个目标页面。子目录页面通过 `/#<hash>` 链接到首页分类。

`index.xml`、各分类的订阅源和 `sitemap.xml` 都是预生成的 XML，修改 HTML 后不会自动更新。`404.html` 是静态的未找到页面。

### 静态资源与样式

- `assets/css/custom-style.css` 是较小的站点专用样式表，在主题主样式之后加载；样式覆盖应优先写在这里。
- `assets/js/content-search.js` 和内联脚本是主要的小型站点专用 JavaScript；`assets/js/app-anim.js` 包含更广泛的主题交互逻辑。
- `assets/` 中带版本号或已压缩的文件以及 `plugins/` 下的文件属于随项目保存的第三方代码，普通站点修改不应重写这些文件。
- `assets/images/logos/` 保存工具图标；首页卡片通过 `src`/`data-src` 属性懒加载图片，并在 `onerror` 时回退到 `default.webp`。
- `images/blog/` 保存文章图片。`scss/style.min.css` 是内容页面引用的已编译 CSS；尽管目录名为 `scss`，仓库中没有 Sass 源文件或编译配置。

### 外部服务

页面会加载 Google 广告与分析、百度统计与搜索建议、和风天气以及一言等外部服务。这些集成需要网络连接，并可能独立于本地修改发生故障；排查问题时应区分第三方控制台或网络错误与仓库代码引入的回归。
