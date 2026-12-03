# 纯像素 RPG 设计系统

V3 的导航由主世界、知识背包、旅拍相册、旅人档案、世界地图和图鉴组成。命令面板可搜索典籍及直接打开这些弹窗。独立文章保留自己的永久链接。未知地址由像素 404 提供返回世界和打开搜索的操作。

| 界面 | 实现 |
| --- | --- |
| 主世界与五个弹窗 | `src/pages/index.astro`、`src/components/pixel-ui/` |
| 典籍阅读器与页脚 | `src/layouts/PostDetails.astro`、`src/styles/pixel-reader.css` |
| 全局命令面板 | `src/components/command/CommandPalette.tsx`、`src/styles/command.css` |
| 像素 404 | `src/pages/404.astro` |
| 旅人资料 | `src/data/profile.ts` |

## 视觉与交互

- **主题**　`pixel-ui.css` 通过 `data-theme` 切换晴昼羊皮纸和星夜炭灰。正文排版沿用 `tokens.css`、`reading.css` 和 `typography.css`。钴蓝用于主要操作和焦点，琥珀色用于窄幅强调。
- **组件**　原生模态窗口使用硬边 9-slice PNG。像素按钮按下沉降 2px。命令面板和可滚动面板共用 `mountPixelScrollbar` 及主题对应的滑轨。键盘焦点、Esc 及减少动态效果均由相应组件保留。
- **版心**　阅读器顶栏、标题框和正文框共用一组宽度变量。正文标准内容上限 864px，宽屏目录 240px，两列间隔 48px。手机使用紧凑顶栏与单列前后篇。
- **排版与图标**　界面语言为 `zh-CN`。HUD、按钮、弹窗标题、图鉴和阅读器外壳用 Fusion Pixel 12px 子集。文章、代码、表格、背包条目、搜索结果和摘要继续用现代字体。像素 UI 使用 48×48 透明 PNG，方向键等符号使用整数网格 SVG。
- **媒体**　保留 10 个相册、332 张原图、1,006 张 AVIF／WebP 衍生图。相册、文章插图和 Mermaid 共用 `ExhibitionLightbox`。原图按需加载，关闭后恢复焦点。
- **资产**　现有 99 张 PNG 包括 `public/pixel-journey/assets/` 下 42 张世界资产和 `public/pixel-journey/ui/` 下 57 张 UI 资产。机构徽章统一为 48×48。奥克兰校徽使用原生 48×48 点阵，其余徽章用 24×24 点阵整倍放大。`public/avatar-widget/` 保留模型与预编译运行时，核心页面没有加载入口。

路由、构建、快检和全量验收见 [像素旅途维护指南](PIXEL-JOURNEY.md)。

短操作文本禁止拖选，输入框、文章正文与标题、背包预览摘要、相册 EXIF 保留选取。暗房和相册图片禁止原生拖拽。字体许可证随网站发布。重新生成时运行 `python scripts/subset-pixel-font.py <Fusion Pixel TTF>`，需要 `fonttools[woff]`。
