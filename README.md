# SS · 灵境 — 灵感之境

在线访问：[https://ss-spirit-realm.pages.dev/](https://ss-spirit-realm.pages.dev/)  
项目仓库：[ziminlin12-max/SS](https://github.com/ziminlin12-max/SS)

网站由 Cloudflare Pages 免费托管，直接上传静态文件，不关联 GitHub。GitHub 仓库为私有备份。发布者的电脑关机后仍可访问；访问在线网址需要联网，本地文件也可离线浏览。

基于 Lando Norris 首页的视觉与动效语言，整理 SS-Ai 原站的 AI 生图、视频与提示词内容。

## 打开页面

直接打开 `index.html` 即可浏览。也可以在本文件夹启动静态服务器：

```powershell
python -m http.server 8767 --bind 127.0.0.1
```

随后打开 http://127.0.0.1:8767 。

## 页面内容

- 9 篇完整教程（含「移形换影」），包含准备、步骤、提醒、验收、练习、提示词和深入讲解。
- 6 组、14 条提示词与原站参考图，支持分组、搜索与复制；提示词默认展开，长提示词采用固定高度双栏与独立滚动。
- 2 篇延伸指南、6 条新版常见问题，以及面部一致和品牌 Logo 两篇新增教程。
- 全屏菜单、教程搜索与分类、键盘操作、手机布局与减少动态效果支持。

## 动效

荧光开场、三维互动首屏、鼠标视差、滚动推进、循环文字带、滚轮驱动的横向灵感画廊（末尾自然进入下一板块、悬停抬升、圆形展开详情）、双栏视差、错落卡片入场、悬停揭示、图片拼贴、全屏导航与阅读面板。

首屏三维雕塑是为 SS-Ai 创建的视觉元素。参考站使用专属赛车手模型、WebGL 场景和 Rive 动画；当前页面依照其动效语言重新实现，未声称逐像素或逐帧一致。

## 修改与部署

- `content.js`：完整内容数据，沿用原站结构。
- `styles.css` / `app.js`：首页排版和滚动动效。
- `scene.js`：三维首屏。
- `gallery.css` / `gallery.js`：八张插画的滚轮浏览与圆形展开详情。
- `lesson-boundaries.css`：教程卡片的完整图文容器边界。
- `reader.css` / `reader-refinements.css` / `reader.js`：教程、提示词与指南阅读面板，以及共享浮动背景。
- `assets/`：本地字体与 19 张原站配图。
- `vendor/`：本地 GSAP、ScrollTrigger、Lenis 与 Three.js。

这是纯静态网站，无需构建或安装依赖。正式站使用 Cloudflare Pages 的 `ss-spirit-realm` 项目，选择 Create deployment → Production，上传整理后的 `SS-free-hosting.zip`。上传包只包含 HTML、CSS、JS、assets 与 vendor，排除 `.git`、README 和内部来源说明；提交 GitHub 私有仓库不会自动部署正式站。

## 教程图片与视频

素材按同名教程归档，并在 `content.js` 的对应 `gallery` 中引用：

| 教程 | 素材目录 | 内容 |
| --- | --- | --- |
| 移形换影 | `assets/media/image-shapeshift/` | 服饰底图、图案参考、迁移结果，共 3 张图片；提示词保留提供的原文 |
| 生视频如何保持模特面部一致 | `assets/media/video-face-consistency/` | 人物设定参考、生成结果对照，共 2 张图片 |
| 生图品牌 Logo 不让生成，怎么解决？ | `assets/media/image-brand-logo/` | 标识参考、空白卫衣、添加标识后的效果，共 3 张图片 |
| 把想法写成可执行的视频脚本 | `assets/media/video-script/` | 圣诞毛衣、花卉衬衫两段约 15 秒视频及各自封面 |

视频使用适合网页播放的 H.264/AAC MP4，保留 720×1280 画幅和音轨，并启用快速起播。原始素材保留在提供的下载文件夹中。

内容来源：https://ziminlin12-max.github.io/huiyi/  
设计参考：https://landonorris.com/
