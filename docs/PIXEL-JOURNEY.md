# 像素旅途维护指南

首页按东京、横滨、京都、大阪的线路循环。静态占位预留舞台尺寸，首屏绘制后异步导入画布。首帧读取东京所需图层和主角图集，其他地图和掉落在首帧 1.5 秒后分批空闲预载。启动清单随 JS 模块打包。

## 目录与生命周期

| 路径 | 内容 |
| --- | --- |
| `src/lib/pixel-journey/` | Canvas 运行时、输入、场景、天气、掉落、样式和合并清单 |
| `src/scripts/pixel-journey-slot.ts` | Astro 首页挂载、主题同步和跨页销毁 |
| `public/pixel-journey/assets/` | 索引色 PNG 及其分区路径 |
| `tools/pixel-journey/` | 独立试玩页、Vite 配置、离线绘图和压缩脚本、原始参考图 |

调用 `mountPixelJourney(container, { assetsBaseUrl, theme, reducedMotion })` 获取控制器。需要取消尚未完成的挂载时可传 `signal`。首页监听 `yarrow:theme-change`，使用 `setTheme()` 同步日景和星夜。路由切换时清理 RAF、事件、观察器和预载队列。浏览器隐藏标签页或舞台离屏时暂停模拟。减少动态效果仍可手动移动与跳跃。键盘由获得焦点的游戏画布接管，打开对话框或编辑输入时由页面处理。

## 色板和画布

32 色母板见 `tools/pixel-journey/scripts/raster.mjs` 的 `palette`，星夜颜色见 `scripts/reference/manifest.json` 的 `themes.dark.remap`（相对于工具目录）。首次绘制夜景时按母板映射图层颜色。夜灯由独立透明 PNG 叠加，与对应的白天图层逐像素对齐。底层色板只使用母板颜色和透明度 0 或 255。

- 虚拟画布高 160px，地面基线 `y=140`，远景地平线 `y=114`。城市宽为 16 的整数倍。各端至少 24px 保持地面和远景接缝，中景核心轮廓留在 `[32, width - 32)`。
- 舞台以整数像素倍率铺满固定高度，按 `verticalCropBias` 裁切溢出的部分。
- 五层按 `far`、`far-lights`、`mid`、`lights`、`ground` 排序。无远景灯时用同尺寸透明图。远景灯跟随 0.2 视差，中景灯跟随 0.5。
- 城市交界根据 `world.connectors.rules` 的第一条匹配规则选连接片，未匹配使用 `fallback`。末段连接回第一段。

## 扩展内容

- **城市**　在工具的 `scripts/route.mjs` 新增 `segments` 元数据，把 ID 加入 `world.route`，在 `scripts/landscapes.mjs` 增加绘制。自定义手绘可以覆盖生成目录的 `segments/<id>/` PNG 与 `segment.json`。填写宽度、地貌锚点 `edgeLeft/edgeRight`、初始停靠 `reviewX` 与图层路径。存在对应相册时填写 `galleryHref`。
- **连接片**　在 `route.mjs` 加入 96×160px 的连接片及规则，在 `landscapes.mjs` 补绘。连接片配置和图层对应 `connectors/<id>/connector.json`。规则可按 `from`、`to` 及 `closing` 匹配，具体规则写在通用规则前面。
- **角色**　在生成目录添加 `characters/<id>/character.json` 与精灵图集。填写帧宽高、脚底偏移 `footOffsetY`、动作所在行、帧数和帧率。四个必需动作是 `idle`、`walk`、`jump_up` 和 `jump_fall`。将 ID 加入 `world.character.ids`，默认角色由 `defaultId` 决定。
- **天气**　在 `route.mjs` 的 `world.weather.profiles` 增加名称、类型、权重、数量、速度、漂移和颜色。权重为 0 的天气仅手动触发。像素图章天气用 `stamps` 记录逐帧字符串，`.` 为透明，数字指向颜色数组。夜间可指定 `nightColors`。
- **掉落彩蛋**　在 `gen-assets.mjs` 追加一个图格，在 `route.mjs` 的 `items.items` 追加 ID、名称和从 0 起算的 `col/row`。自定义图集与描述放在生成目录的 `items/`。单次挂载使用独立收集记录。插件通过 `use()` 注册，返回的清理函数在卸载时执行。

## 重新生成、压缩及验收

在仓库根目录执行。生成目录是工作副本，自定义 PNG 和元数据应单独备份或沉淀进工具源码。

```bash
npm ci
python3 -m venv .cache/pixel-journey-tools
.cache/pixel-journey-tools/bin/pip install -r tools/pixel-journey/requirements.txt
node tools/pixel-journey/scripts/gen-assets.mjs .cache/pixel-journey-source
PIXEL_JOURNEY_PYTHON=.cache/pixel-journey-tools/bin/python \
  node tools/pixel-journey/scripts/publish-assets.mjs .cache/pixel-journey-source
npm run build
npm run check:media
npm run check:browser
```

发布脚本读取分片 JSON，生成 `src/lib/pixel-journey/manifest.json`。Sharp 将原图编码为 8-bit 索引色 PNG。设置 `PIXEL_JOURNEY_PYTHON` 可再用 Zopfli 压缩 DEFLATE 流，保留 8-bit 索引和原始色板。Python 依赖只用于离线生成。每张图在发布前与原始图逐一比对 RGBA 字节，包含 alpha 为 0 的像素。脚本的 JSON 输出记录前后字节数，可重定向到阶段证据目录。

```bash
node_modules/.bin/vite build --config tools/pixel-journey/vite.config.ts
node_modules/.bin/vite preview --config tools/pixel-journey/vite.config.ts
```

独立试玩构建位于 `.cache/pixel-journey-demo/`。试玩页可以切换日夜、天气和城市，并检视各图层；它一次预载完整图鉴。主站仍使用首区优先的加载策略。
