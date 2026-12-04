# 像素旅途维护指南

首页按东京、横滨、京都、大阪的线路循环。静态占位预留舞台尺寸，首屏绘制后异步导入画布。首帧读取上次停留城市的图层与 NPC、主角和雨伞挂件。第一次访问从东京出发。其他城市的图层与 NPC 在首帧后分批空闲预载，掉落图标随实际出现的物品加载。启动清单随 JS 模块打包。

## 目录与生命周期

| 路径 | 内容 |
| --- | --- |
| `src/lib/pixel-journey/` | Canvas 运行时、输入、场景、天气、掉落、样式和合并清单 |
| `src/scripts/pixel-journey-slot.ts` | Astro 首页挂载、主题同步和跨页销毁 |
| `src/scripts/pixel-world-controls.ts` | 首页地图、图鉴、天气、音效、弹窗和存档 |
| `src/components/pixel-ui/`、`src/styles/pixel-ui.css` | 像素窗体、按键、16×16 图标和主题色 |
| `public/pixel-journey/assets/` | 索引色 PNG 及其分区路径 |
| `tools/pixel-journey/` | 独立试玩页、Vite 配置、离线绘图和压缩脚本、原始参考图 |

调用 `mountPixelJourney(container, { assetsBaseUrl, theme, reducedMotion })` 获取控制器。需要取消尚未完成的挂载时可传 `signal`。首页监听 `yarrow:theme-change`，使用 `setTheme()` 同步日景和星夜。路由切换时清理 RAF、事件、观察器和预载队列。浏览器隐藏标签页或舞台离屏时暂停模拟。减少动态效果仍可手动移动、下蹲与二段跳。点击舞台或在首页顶部首次使用方向键后，画布防止方向键和空格滚动页面。点击舞台外、滚轮、按 Esc 或六秒无操作会交还按键。对话框与编辑控件保留原生输入。首页移动端将方向键和独立动作键放在画布下方。方向键热区至少 44×44 CSS 像素，动作键至少 48×48 CSS 像素。打开地图、图鉴、其他像素窗口或命令面板时暂停模拟。

## 色板和画布

32 色母板见 `tools/pixel-journey/scripts/raster.mjs` 的 `palette`，星夜颜色见 `scripts/reference/manifest.json` 的 `themes.dark.remap`（相对于工具目录）。首次绘制夜景时按母板映射图层颜色。夜灯由独立透明 PNG 叠加，与对应的白天图层逐像素对齐。底层色板只使用母板颜色和透明度 0 或 255。

Yarrow 的浅紫发使用 `tools/pixel-journey/scripts/people.mjs` 中的六个专用色阶，随默认角色图集生成。

- 虚拟画布高 160px，地面基线 `y=140`，远景地平线 `y=114`。城市宽为 16 的整数倍。各端至少 24px 保持地面和远景接缝，中景核心轮廓留在 `[32, width - 32)`。
- 首页使用 `panorama: true`。桌面画布占满 `100dvh`，手机掌机画布占据顶栏和操控区之间的空间。像素倍率随宽度选择 2×、3× 或 4×，空间过矮时降一档来保留完整 160 行场景。天空和地砖延展由 Canvas 绘制。Canvas 像素密度为 2，画布按世界坐标绘制现有图层。独立试玩继续按原舞台高度和 `verticalCropBias` 排版。
- 横滨、京都和大阪的前景樱花树按树干长度算出树冠起点，树根接入 `y=132..133` 的石色树池。京都前景松树在 `y=133` 接地，町屋木格栅和暖光止于 `y=112` 的石基上沿。
- 五层按 `far`、`far-lights`、`mid`、`lights`、`ground` 排序。无远景灯时用同尺寸透明图。远景灯跟随 0.2 视差，中景灯跟随 0.5。
- 城市交界根据 `world.connectors.rules` 的第一条匹配规则选连接片，未匹配使用 `fallback`。末段连接回第一段。

## 扩展内容

- **城市**　在工具的 `scripts/route.mjs` 新增 `segments` 元数据，把 ID 加入 `world.route`，在 `scripts/landscapes.mjs` 增加绘制。自定义手绘可以覆盖生成目录的 `segments/<id>/` PNG 与 `segment.json`。填写宽度、地貌锚点 `edgeLeft/edgeRight`、初始停靠 `reviewX` 与图层路径。存在对应相册时填写 `galleryHref`。
- **连接片**　在 `route.mjs` 加入 96×160px 的连接片及规则，在 `landscapes.mjs` 补绘。连接片配置和图层对应 `connectors/<id>/connector.json`。规则可按 `from`、`to` 及 `closing` 匹配，具体规则写在通用规则前面。
- **角色**　在生成目录添加 `characters/<id>/character.json` 与精灵图集。`frameWidth` 和 `frameHeight` 使用 PNG 像素，`footOffsetY` 与挂点使用逻辑像素。`pixelDensity: 2` 时，64×64 的帧显示为 32×32 个逻辑像素。省略该项使用 1 倍密度。Yarrow 由 `scripts/people.mjs` 绘制，候选角色与街景人物由 `scripts/anime-people.mjs` 绘制。填写动作所在行、帧数和帧率。四个必需动作是 `idle`、`walk`、`jump_up` 和 `jump_fall`。将 ID 加入 `world.character.ids`，默认角色由 `defaultId` 决定。`crouch` 是可选动作，按住 ↓ 或 S 时仅在地面播放并停止水平移动。空中再按跳跃键可用一次二段跳，落地后恢复次数。
- **雨伞**　`world` 之外的 `umbrella` 清单来自 `gear/umbrella.json`，包含 `sprite`、`frameSize` 与 `rain`、`snow` 帧列。角色的 `umbrellaAnchor` 按 `idle`、`walk`、`crouch`、`jump` 配置 `[x, y]` 整数挂点，以角色中心与脚底为原点，向左时镜像。雨雪达到可见混合权重时自动撑伞，落地颗粒使用母板颜色。没有挂点的角色照常运行。
- **街景人物**　`route.mjs` 的 `npcs` 条目与 `npcs/<id>/sheet.png` 对应，指定 `frameWidth`、`frameHeight`、`frames`、`fps`。图集从左至右沿一行排列。各城市的 `npcSpawns` 引用该 ID，`x` 为区段内坐标，`range` 为左右巡游半径，`speed` 为逻辑像素每秒，`pause` 为折返驻足秒数。`motion: "wave"` 可让固定位置的人物持续挥手，`lanternAnchor: [x, y]` 在星夜绘制手灯，`crossingFlash: [x, y]` 为角色跳越时的一帧反光位置。人物绘制在主角之前，脚底位于当地步道面上方 3px，不参与碰撞。
- **天气**　在 `route.mjs` 的 `world.weather.profiles` 增加名称、类型、权重、数量、速度、漂移和颜色。权重为 0 的天气仅手动触发。像素图章天气用 `stamps` 记录逐帧字符串，`.` 为透明，数字指向颜色数组。夜间可指定 `nightColors`。
- **掉落彩蛋**　在 `gen-assets.mjs` 追加一个图格，在 `route.mjs` 的 `items.items` 追加 ID、名称和从 0 起算的 `col/row`。自定义图集与描述放在生成目录的 `items/`。主页通过 `collectedIds` 恢复已发现的道具。其他宿主可在单次挂载中使用独立收集记录。插件通过 `use()` 注册，返回的清理函数在卸载时执行。

## 首页地图、图鉴和音效

世界地图传送到清单中的城市停靠点，手机使用适配较窄视野的位置。地图内可选择自动天气或指定天气。浏览器的 `yarrow:pixel-rpg-v3` 存档保存上次城市 ID 和已发现的道具 ID。存储不可用时，当前会话仍可游玩。音效默认静音，启用后由 Web Audio 合成，包含打开和关闭弹窗、按键、跳跃、二段跳与拾取提示。

## 知识背包与阅读器

`src/pages/posts-index.json.ts` 构建轻量文章索引，复用 Astro 内容集合、永久 URL 和阅读时长计算。首页只在首次打开背包后请求索引。搜索先显示即时匹配，随后用现有 Pagefind 全文结果补充。背包使用原生模态窗口暂停主世界，桌面可用上下键选取预览，手机文章卡片直接进入全文。

`src/layouts/PostDetails.astro` 为所有独立文章提供像素顶栏。目录按钮复用现有目录与阅读进度，不改变文章正文渲染及搜索索引范围。首页仍由画布绘制背景，延展天空与城市天空在世界第 0 行共用同一色值。

知识背包桌面每页 8 篇，手机每页 6 篇。筛选、即时搜索和全文结果都会回到第一页。列表支持方向键跨页与 PageUp、PageDown。长面板通过 `mountPixelScrollbar(element, signal)` 使用可拖动的 9-slice 像素滚动条，底层仍由浏览器处理滚轮、键盘和触控滚动。静态贴图可用 `node tools/pixel-journey/scripts/gen-scrollbars.mjs` 重绘。

## 秘籍与浏览器恢复

`route.mjs` 的 `world.secretUrl` 单独配置跳转目的地。方向键、W/S/A/D 和移动端十字键识别 ↑ ↑ ↓ ↓ ← → ← →，相邻两键最多间隔 1.2 秒。`Space` 仍可跳跃。命中后锁定移动、收伞并开始 2.2 秒演出，减弱动态效果时使用 0.6 秒的淡白过渡。叠层按视口坐标定位并挂在 `body`。

在跳转前，舞台派发可取消的 `pixel-journey:secret-navigate` 事件，`detail.url` 为配置地址。自动化用此事件拦截跳转。直接触发 `pageshow` 可清理演出并复位角色，主页在 `pagehide` 清理挂载，缓存恢复后重新挂载。Astro 路由切换继续在 `astro:before-swap` 销毁游戏。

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

候选角色生成到工作副本的 `candidates/`，生产图集从 `characters/` 打包。NPC 和候选素材的字符点阵位于 `scripts/anime-stamps.mjs`。生成器先在 32×32 逻辑格拼装四肢和服饰，再做 2× 最近邻放大。发布后可生成 6× 人物对照，传入生成目录与审阅目录。

```bash
node tools/pixel-journey/scripts/review-anime.mjs .cache/pixel-journey-source artifacts/redesign-v2/pixel-journey-v2-3-pixel-stamp
```

```bash
node_modules/.bin/vite build --config tools/pixel-journey/vite.config.ts
node_modules/.bin/vite preview --config tools/pixel-journey/vite.config.ts
```

独立试玩构建位于 `.cache/pixel-journey-demo/`。试玩页可以切换日夜、天气和城市，并检视各图层；它一次预载完整图鉴。主站仍使用首区优先的加载策略。

## 旅拍相册与旅人档案

- 旅拍相册首次打开才请求 `/gallery-index.json`。构建时以画廊清单校验原图、衍生路径与 EXIF。城市通过 Segment 的 `galleryHref` 匹配相册。东京湾与横滨没有独立相册，优先显示附近的东京相册。
- 档案的经历和装备说明来自 `src/data/profile.ts`，社交入口来自站点配置。展台借用当前角色的 Idle 帧，三连击可以切换彩蛋。图鉴与主世界共用收藏存档。
- 手机的背包、相册、档案共用一扇掌机抽屉。三标签保留各自的分页位置，相册暗房和文章插图共用原生灯箱。

## 像素面板入口

首页支持 `/?panel=bag|gallery|profile|map|book`。背包可通过 `tag` 指定标签，通过 `q` 预填搜索，通过 `view=timeline` 打开归档。相册支持 `album` 定位到相册。首页命令面板会原地打开对应窗体。文章尾部标签指向背包筛选。

旅途纪事的机构徽章由 `tools/pixel-journey/scripts/gen-org-badges.mjs` 生成。徽章使用世界母板，统一输出 48×48。奥克兰校徽直接绘制在 48×48 点阵上，其余徽章从 24×24 最近邻放大。


## 纯 V3 发布清单

- HTML 入口只有 `/`、155 个独立文章 URL 和 `/404.html`。Web 服务器使用 `404.html` 响应未知路径（包括 `/404` 与退役入口）。文章内嵌的 `/slides/powerpoint-report/index.html` 作为静态资产继续保留。
- 数据及协议包括 `/posts-index.json`、`/gallery-index.json`、`/rss.xml`、`/og.png`、文章 OG PNG、`/robots.txt`、`/sitemap-index.xml`、其文章 sitemap 分片以及 `/pagefind/`。
- 生产像素 PNG 共 99 张。42 张世界资产在 `public/pixel-journey/assets/`，57 张 UI 资产在 `public/pixel-journey/ui/`。10 个相册、332 张原图、1,006 个衍生图继续按媒体清单校验。
- `npm run check:browser:quick` 运行核心游戏恢复、弹窗、深链、命令面板和页脚交互。`npm run check:browser` 另外检查晴昼和星夜的 390／768／1288／1440 路由矩阵并输出截图。设置 `UX_WORKERS` 可调整并发，默认两个独立浏览器 Context。
- `npm run build` 把 OG PNG 缓存在 `.cache/og/`。SVG、字库和渲染器版本共同决定缓存键。更新渲染参数时递增 `rendererVersion`。可用 `YARROW_OG_CACHE_DIR` 为冷构建基准指定一个空目录。

## Phase 4.5 资源和阅读器

- 掉落物的名称、线索与图标路径来自 `tools/pixel-journey/scripts/route.mjs` 的 `items`，由发布工具打包进清单。旧存档 ID 继续有效。场景只下载生成的那一件的 48×48 图标，在 Canvas 里合成透明气泡。旧 `assets/items/drops.png` 留作原始像素资产校验，不进入运行时请求。
- 第一帧并行加载初始城市素材。剩余景片的图层和人物分批在空闲帧加载。晴昼与星夜共用地砖周期缓存和静态天空色带。星夜天空用整数点阵满月。
- 文章代码框、滚动表格与可放大的正文图片由 rehype 在构建期标记。复制逻辑只绑定一个委托监听器，附近代码框的边缘指示器分开读取和写入布局。长文后段、末尾与评论区用有尺寸预留的视口外渲染。目录或 URL 片段跳转会先展开目标之前的章节，让浏览器按实际尺寸定位和恢复焦点。原生 HTML 或 MDX 的内联图片和表格在靠近视口后才启用放大或横向滚动。Mermaid 昼夜 SVG 外置到 `dist/generated/reading-diagrams/`，页面保留图像尺寸并在接近视口时请求。
- 审计脚本 `scripts/audit-release.mjs` 分别采集主世界和 Memory 文章的桌面、手机 Lighthouse 数据。Phase 4.5 的实机证据保存在 `artifacts/redesign-v2/v3-phase-4-5/`。

## V3.1 鲜活日本旅途

- `living-data.json` 记录每城候选落点、设施尺寸、交互冷却、城市权重、公交涂装和饮料种类。导演按环线距离选择 5 个道具。首轮覆盖四种道具，任何相邻落点（含环路首尾）与同城落点类型各异。离屏轮换避开新位置的邻居和原类型，优先选场上最少见的类型。标记 `obstruction` 的候选坐标与现有树冠重叠，留在数据里供维护，选址时跳过。超宽屏在相邻安全槽的可见范围交会时逐步淡出一件，任一帧最多绘制一件。道具换位要求玩家离新旧坐标均超过 1.5 倍画布宽度。
- 道具落在当地步道基准线上方 4px，公交轮胎落在 `y=146`。地面灯光和接触影由运行时绘制。雨、雪、樱吹雪和白昼微风从延展天空开始，粒子密度随高度保持一致。星夜萤火虫仍沿街道漂浮。天空奇遇位于远景与中景之间。短视口里的客机仍可从高塔后方通过。
- `dialogue.ts` 按天气、日夜和收藏进度挑选台词，`omikuji.ts` 维护签文与真实文章关联。玩家在地面且进入 26px 热区后，可按 E、Enter 或点按胶囊。掌机玩家还可在原地短按 B，按住 B 继续下蹲。御神签、对话和公交演出互斥，秘籍优先。
- 六首正式曲目的曲谱在 `music-score.ts`。点按音乐盒或启用音效后才加载合成引擎并解锁 Web Audio。首次播放一并启用互动音效，玩家可在音乐盒内单独关闭，后续播放沿用该选择。音乐盒支持随机与顺序播放，旧版单曲循环偏好自动回到随机，互动音效、音量与播放模式存在 `yarrow:pixel-music`。旧版的 `sound: true` 仍作为已开启处理，旧版的 `sound: false` 与默认静音共用一个值，视为尚未选择。星夜切换八音盒音色，弹窗与文章页使用 760 Hz 低通，雨天使用粉红噪声与轻水滴。
- 复现新道具、公交、飞行器和 6 枚 NPC 头像，运行 `node tools/pixel-journey/scripts/gen-living-art.mjs`。新增 16 张透明索引 PNG，维持 32 色母板与 2× 最近邻。原先 99 张 PNG 沿用。媒体校验逐格检查新增资产的颜色、透明度、尺寸和底沿。完成构建后执行 `node scripts/check-living-world.mjs`，验证四种视口与主题组合并刷新 `artifacts/redesign-v2/v3-1-refinements/`。可以附加单个组合（如 `390-light`）单独复验并生成独立报告。 音乐盒与延展天空可用 `node scripts/check-music-weather.mjs` 定向校验，截图与报告在 `artifacts/redesign-v2/v3-1-music-weather/`。
