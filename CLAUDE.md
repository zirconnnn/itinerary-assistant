<!-- GSD:project-start source:PROJECT.md -->
## Project

**旅游攻略路线图生成器**

一个纯前端网页应用，帮助国内旅行者将文字旅游攻略一键转化为可视化的地图路线。用户粘贴中文旅游攻略后，前端通过大模型 API 提取地点名称和顺序，以信息卡片形式供用户确认和排序，最终调用高德地图 API 规划真实道路路线并渲染在地图上，支持 localStorage 保存历史记录和导出分享图片。

**Core Value:** 让任何一段文字攻略都能在 30 秒内变成一张直观的地图路线，降低旅行规划的理解成本。

### Constraints

- **Tech stack**: 纯前端实现，无后端服务
- **Map service**: 高德地图（国内合规、用户熟悉）
- **Data persistence**: localStorage  only，无法跨设备同步
- **Text length**: 需支持中等长度攻略（2000-4000 字）的解析
- **API cost**: 大模型 API 调用由前端直调，需考虑用户体验与成本的平衡
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Recommended Stack
### Core Framework
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Vite** | 8.0.8+ (latest stable in 8.x line) | Build tool & dev server | Fast HMR (~25 ms), near-universal replacement for deprecated CRA in 2025, first-class React 19 support [[Vite Releases]](https://vite.dev/releases) |
| **React** | 19.x | UI framework | Stable release from Dec 2024; new Actions API and hooks (`useActionState`, `useOptimistic`) simplify form/interaction state [[掘金 React 技术栈]](https://juejin.cn/post/7537530032840523822) |
| **TypeScript** | Latest stable (5.x+) | Type safety | Near-universal standard for new projects; enables better DX and future refactoring |
### Styling
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **Tailwind CSS** | 4.2.2+ | Utility-first CSS | Rust-based LightningCSS engine, first-party `@tailwindcss/vite` plugin eliminates PostCSS/Autoprefixer config, automatic content detection [[Tailwind Releases]](https://github.com/tailwindlabs/tailwindcss/releases) [[Tailwind Vite Guide (DEV)]](https://dev.to/imamifti056/how-to-setup-tailwind-css-v415-with-vite-react-2025-updated-guide-3koc) |
### Map & Location
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **高德地图 JS API** | 2.0 | Map rendering, geocoding, route planning | 国内合规、用户熟悉、性能优于 1.4.15；本应用必须依赖高德完成真实道路路线规划与渲染 [[高德 JSAPI 2.0 概述]](https://lbs.amap.com/api/jsapi-v2/summary) |
| **@amap/amap-jsapi-loader** | Latest (>= 1.0.1) | Dynamic SDK loader | 官方推荐加载器，支持 Promise 按需加载 JSAPI 2.0 及插件 [[掘金 高德 TS 封装]](https://juejin.cn/post/7527616691196297235) |
| **@amap/amap-jsapi-types** | Latest | TypeScript declarations for AMap | 高德官方发布的 JSAPI 2.0 核心类型声明（注意：不含插件类型，需自行补充） [[npm @amap/amap-jsapi-types]](https://www.npmjs.com/package/@amap/amap-jsapi-types) |
### AI / LLM Integration
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **@anthropic-ai/sdk** | 0.88.0 (latest as of Apr 2025) | Call Anthropic Claude API from frontend | 官方 SDK，支持 Messages API、流式调用；可通过 Vite 正常打包到浏览器（API Key 仍暴露于客户端，这是纯前端 MVP 的固有风险） [[npm @anthropic-ai/sdk]](https://www.npmjs.com/package/@anthropic-ai/sdk) |
| *Alternative* | OpenAI SDK or generic `fetch` | 兼容 OpenAI format | 若用户最终想切换/聚合多模型，可用标准 `fetch` 或 `@ai-sdk/anthropic`；MVP 阶段建议先用官方 SDK 减少抽象层 |
### UI / Interaction Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **@dnd-kit** | Latest 6.x (core + sortable) | Drag-and-drop card sorting | 2025 年 React 拖拽首选：树摇优化、60fps 性能、内置无障碍与触控支持，比 react-dnd 更轻量现代 [[DEV Top 5 DnD 2025]](https://dev.to/puckeditor/top-5-drag-and-drop-libraries-for-react-24lb) |
| **html-to-image** | 1.11.13+ | DOM → PNG/JPEG/SVG export | 现代维护的 `dom-to-image` 分支，字体处理更好、支持多格式，性能优于 html2canvas 在复杂 DOM 上的表现 [[Best HTML to Canvas 2025]](https://portalzine.de/best-html-to-canvas-solutions-in-2025/) [[npm html-to-image]](https://www.npmjs.com/package/html-to-image) |
### Utilities
| Library | Version | Purpose | Notes |
|---------|---------|---------|-------|
| **Zustand** | Latest 4.x / 5.x | Lightweight global state | 若提取结果、地图状态在组件间传递复杂时使用；对于 MVP 也可用 React Context + `useReducer` |
## What NOT to Use and Why
| Technology / Pattern | Why Avoid | What to Do Instead |
|----------------------|-----------|-------------------|
| **Create React App (CRA)** | 官方已于 2025 年 2 月明确废弃；社区维护停止，构建慢 | Vite 8 |
| **高德 JS API 1.4.15** | 性能落后，官方主推 2.0；长期维护风险 | JS API 2.0 |
| **react-dnd** | 基于 HTML5 DnD API，移动端需额外 backend，无障碍需手动实现 | @dnd-kit |
| **html2canvas** | 主线程阻塞、复杂 DOM 渲染慢（ monday.com 实测 10 个组件 21s vs dom-to-image-more 7s），部分 CSS 支持不完整 | html-to-image |
| **Tailwind CSS v3 + PostCSS 手动配置** | v4 已原生支持 Vite 插件，无需再维护 `tailwind.config.js` 和 `postcss.config.js` | Tailwind v4 + `@tailwindcss/vite` |
| **后端框架 (Next.js / Express) in MVP** | 项目约束明确要求纯前端、无后端服务，以最小化复杂度 | Vite + React SPA |
## Installation Commands
# 1. 创建项目 (使用 Vite 官方 React + TS 模板)
# 2. 安装核心生产依赖
# 可选：若组件状态较复杂再安装
# 3. 安装类型声明（高德官方核心类型，插件类型需后续补充）
## Vite Configuration Snippet
## CSS Entry
## Confidence Levels
| Recommendation | Confidence | Reason |
|----------------|------------|--------|
| Vite 8 + React 19 + TypeScript | HIGH | Verified via Vite releases page and multiple 2025 ecosystem roundups |
| Tailwind CSS 4.2.x + `@tailwindcss/vite` | HIGH | Verified via Tailwind GitHub releases and first-party Vite plugin docs |
| 高德 JS API 2.0 + `@amap/amap-jsapi-loader` | HIGH | Official documentation and active community tutorials |
| `@anthropic-ai/sdk` in browser | MEDIUM | Package works in Vite bundles, but exposing API key client-side is an architectural trade-off inherently required by the "pure frontend" constraint |
| `@dnd-kit` over `react-dnd` | MEDIUM-HIGH | Multiple 2025 comparisons consistently recommend it for modern React |
| `html-to-image` over `html2canvas` | MEDIUM | Based on 2025 comparison articles and npm metadata; should be validated with a real map-DOM screenshot test |
## Sources
- Vite releases: https://vite.dev/releases
- 2025 React + Vite stack roundup (掘金): https://juejin.cn/post/7537530032840523822
- Tailwind CSS 4 release notes: https://github.com/tailwindlabs/tailwindcss/releases
- Tailwind v4 + Vite setup guide (DEV): https://dev.to/imamifti056/how-to-setup-tailwind-css-v415-with-vite-react-2025-updated-guide-3koc
- 高德地图 JS API 2.0 概述: https://lbs.amap.com/api/jsapi-v2/summary
- 高德 TS 类型与封装 (掘金): https://juejin.cn/post/7527616691196297235
- npm @amap/amap-jsapi-types: https://www.npmjs.com/package/@amap/amap-jsapi-types
- npm @anthropic-ai/sdk: https://www.npmjs.com/package/@anthropic-ai/sdk
- Top 5 React DnD libraries 2025 (DEV): https://dev.to/puckeditor/top-5-drag-and-drop-libraries-for-react-24lb
- Best HTML to Canvas solutions 2025: https://portalzine.de/best-html-to-canvas-solutions-in-2025/
- npm html-to-image: https://www.npmjs.com/package/html-to-image
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, or `.github/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
