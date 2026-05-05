# 旅游攻略路线图生成器

将任意一段文字旅游攻略一键转化为可视化地图路线。

## 功能亮点

- **AI 自动提取地点** — 粘贴中文旅游攻略后，自动识别地点名称、游玩顺序和天数
- **可视化地图路线** — 调用高德地图 API，在真实地图上标注地点并绘制驾车路线
- **按天分日展示** — 支持多 Day 攻略，可切换查看每日路线
- **拖拽排序** — 地点卡片支持拖拽调整顺序
- **地图-卡片双向联动** — 点击地图标记自动滚动到对应卡片，点击卡片地图自动定位
- **响应式设计** — 桌面端侧边栏 + 移动端底部 Sheet，完美适配各种屏幕
- **历史记录** — 路线保存到浏览器本地，随时查看和重新编辑
- **导出分享** — 一键导出路线图为 PNG 图片

## 技术栈

| 技术 | 用途 |
|------|------|
| [Vite](https://vitejs.dev/) + [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) | 核心框架 |
| [Tailwind CSS v4](https://tailwindcss.com/) | 样式系统 |
| [高德地图 JSAPI 2.0](https://lbs.amap.com/api/jsapi-v2/summary) | 地图渲染、地理编码、路线规划 |
| [@anthropic-ai/sdk](https://www.npmjs.com/package/@anthropic-ai/sdk) | Claude API |
| [openai](https://www.npmjs.com/package/openai) | OpenAI API |
| [Zustand](https://github.com/pmndrs/zustand) | 状态管理 + localStorage 持久化 |
| [@dnd-kit](https://dndkit.com/) | 拖拽排序 |
| [html-to-image](https://github.com/bubkoo/html-to-image) | DOM 导出 PNG |
| [Playwright](https://playwright.dev/) | E2E 测试 |

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/your-username/itinerary-assistant.git
cd itinerary-assistant
```

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm run dev
```

打开浏览器访问 `http://localhost:5173`

### 4. 配置 API Key（首次使用）

本项目是纯前端应用，API Key 通过 UI 输入并保存在浏览器 localStorage 中，**不需要 `.env` 文件**。

首次打开应用后，点击底部「+」号打开输入面板，在「大模型配置」区域选择模型提供商并填入 API Key，在「高德地图配置」区域填入高德 Key 即可。

**获取 Key 的指南：**

| Key 类型 | 获取地址 |
|---------|---------|
| OpenAI API Key | [platform.openai.com](https://platform.openai.com/api-keys) |
| Anthropic API Key | [console.anthropic.com](https://console.anthropic.com/settings/keys) |
| Moonshot API Key | [platform.moonshot.cn](https://platform.moonshot.cn/) |
| 高德地图 Key | [lbs.amap.com](https://lbs.amap.com/) → 控制台 → 应用管理 → 创建应用 → 添加 Key（Web端JSAPI） |

> **注意**: API Key 保存在浏览器本地，不会上传到任何服务器。但纯前端应用的 Key 理论上可通过浏览器开发者工具查看，公开部署时建议使用反向代理保护 Key。

### 5. 构建生产版本

```bash
npm run build
```

构建产物在 `dist/` 目录，可直接部署到 Vercel、Cloudflare Pages、GitHub Pages 等静态托管平台。

## 使用方式

1. **粘贴攻略** — 点击底部「+」号打开输入面板，粘贴你的旅游攻略文本
2. **AI 提取** — 选择模型提供商、填入 API Key，点击「提取地点」
3. **确认调整** — 检查提取出的地点卡片，可拖拽排序、编辑名称、删除多余地点
4. **生成路线** — 点击「生成路线」，地图自动标注地点并绘制真实道路连线
5. **按日查看** — 点击 Day 标签切换不同天的路线
6. **保存/导出** — 点击「保存」存入历史记录，或点击「导出」生成 PNG 图片

## E2E 测试

```bash
# 1. 配置测试环境变量
cp .env.example .env
# 编辑 .env 填入真实 Key

# 2. 运行全部 E2E 测试（Chromium）
npm run test:e2e

# 有头模式调试
npm run test:e2e:debug

# UI 模式
npm run test:e2e:ui
```

测试环境变量（见 `.env.example`）：
- `E2E_LLM_API_KEY` — LLM API Key（用于真实 AI 提取测试）
- `E2E_LLM_PROVIDER` — 模型提供商
- `E2E_AMAP_KEY` — 高德地图 Key
- `E2E_AMAP_SECURITY_CODE` — 高德安全密钥

## 项目结构

```
├── src/
│   ├── features/
│   │   ├── text-input/          # 攻略输入面板
│   │   ├── location-manage/     # 地点卡片列表（含拖拽排序）
│   │   ├── day-timeline/        # Day 分日时间线
│   │   ├── map-view/            # 高德地图组件
│   │   ├── history/             # 历史记录抽屉
│   │   ├── export-share/        # 导出图片
│   │   └── llm-extract/         # 模型选择和 API Key 输入
│   ├── services/
│   │   ├── llm/                 # LLM 驱动（OpenAI/Anthropic/Moonshot/...）
│   │   └── map/                 # 高德地图服务封装
│   ├── stores/                  # Zustand 状态管理
│   ├── lib/                     # 工具函数
│   └── App.tsx                  # 主应用
├── e2e/                         # Playwright E2E 测试
├── public/                      # 静态资源
└── index.html
```

## 注意事项

1. **API Key 安全**: 本项目是纯前端应用，API Key 会暴露在浏览器端。生产部署建议使用反向代理或自建后端转发，避免 Key 泄露。
2. **数据持久化**: 所有数据保存在浏览器 `localStorage` 中，清除浏览器数据会丢失历史记录。
3. **高德地图**: 需要在国内网络环境下使用，海外 IP 可能无法加载地图服务。
4. **模型选择**: 不同模型的提取效果有差异，推荐使用 `gpt-4o` 或 `claude-sonnet`，中文场景 `moonshot` 也不错。

## License

MIT
