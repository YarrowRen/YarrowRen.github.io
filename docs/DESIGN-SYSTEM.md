# 全站设计系统

浅色主题使用档案纸色，深色主题使用深炭灰。钴蓝标识链接、焦点和目录进度，琥珀色用于头像彩蛋等少量强调。颜色以 `src/styles/tokens.css` 为准。变量有十六进制回退值，支持 OKLCH 的浏览器采用下表中的色阶。

| Token | 浅色 OKLCH | 深色 OKLCH |
| --- | --- | --- |
| `--bg-canvas` | `97.6% 0.006 85` | `21.5% 0.01 250` |
| `--bg-surface` | `99.2% 0.003 85` | `25.2% 0.011 250` |
| `--bg-elevated` | `100% 0 0` | `28.5% 0.012 250` |
| `--bg-subtle` | `94.8% 0.008 85` | `30% 0.012 250` |
| `--border-hairline` | `89% 0.008 85` | `33.5% 0.013 250` |
| `--ink-primary` | `21.5% 0.014 250` | `90.5% 0.008 85` |
| `--accent-primary` | `45.5% 0.175 260` | `76% 0.125 255` |
| `--accent-signal` | `68.5% 0.155 75` | `78.5% 0.145 78` |

- **排版**　使用自托管 Latin Plus Jakarta Sans。中文按 PingFang SC、Hiragino Sans GB、Noto Sans SC、Microsoft YaHei 顺序回退。代码和等宽数字用 IBM Plex Mono。文章标题为 26–36px，字重 700，按实际行宽自然换行。
- **版心**　画廊宽画布上限为 1320px。索引、归档、标签和关于页上限 1080px。长文正文上限 864px，宽屏目录 240px，两列间隔 48px。笔记本尺寸增加外侧留白。
- **形态与动效**　控件圆角 8px，相框、代码框和弹窗圆角 10px。用字阶、留白和 1px 发丝线区分层次。毛玻璃限于顶栏、浮动阅读胶囊和命令面板。主题切换、目录滑块、灯箱、头像彩蛋和游戏尊重减少动态效果偏好。
- **语言与图标**　页面语言为 `zh-CN`。导航、搜索、目录、错误和操作反馈均用简明中文。文章原文、技术名词和品牌名称原样保留。站点图标由 `src/components/icons/registry.ts` 和 `Icon.astro` 管理，统一使用 24×24 网格及 1.5px 线宽。
- **画廊**　`npm run prepare:media` 生成 AVIF 与 WebP 派生图和 LQIP 清单。相册封面在 767px 及以下选择 640w，桌面端使用 1440w。派生媒体和清单由 Git 忽略。
- **灯箱**　`src/components/gallery/ExhibitionLightbox.astro` 提供原生对话框，点击后加载同名 TypeScript 实现。画廊、文章插图、Mermaid 和保留的角色页共用。背景偏好保存在浏览器内，多帧显示胶片带，原图按需请求。关窗恢复焦点并清除 `data-lightbox-open`。
- **保留资产**　`public/avatar-widget/` 保留 Live2D 预编译运行时及模型资产。站点布局没有挂载或加载入口。角色档案源码保留在 `src/pages/character.astro`，维持 `noindex`，站点导航和命令面板隐藏该入口。现有 Live2D 性能资料见 [avatar-performance.md](avatar-performance.md)。

## Pixel UI

首页的 `src/styles/pixel-ui.css` 按 `data-theme` 切换晴昼羊皮纸和星夜炭灰。桌面画布占满 `100dvh`，手机把画布、十字键和动作键分在独立区域。窗口和按键使用 `public/pixel-journey/ui/` 的 9-slice PNG 硬边窗框与按键贴图。按键按下沉降 2px。界面沿用站点无衬线字体，计数和键帽使用 IBM Plex Mono。

- `PixelWindow` 使用原生模态对话框管理焦点与 Esc。常规动画用四阶步进，减少动态效果时直接显示。
- `PixelButton` 可渲染为按钮或链接。使用 `aria-pressed` 表达可切换的状态。
- `PixelIcon` 优先使用 48×48 透明 PNG。方向键等少量符号使用整数网格 SVG。图标按钮通过 `aria-label` 提供可访问名称。
