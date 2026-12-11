# SS · 灵境 — 灵感之境

在线访问：[https://ziminlin12-max.github.io/SS/](https://ziminlin12-max.github.io/SS/)  
项目仓库：[ziminlin12-max/SS](https://github.com/ziminlin12-max/SS)

网站由 GitHub Pages 托管，发布者的电脑关机后仍可访问。访问在线网址需要联网；下载本仓库后也可在本地浏览。

基于 Lando Norris 首页的视觉与动效语言，整理 SS-Ai 原站的 AI 生图、视频与提示词内容。

## 打开页面

直接打开 `index.html` 即可浏览。也可以在本文件夹启动静态服务器：

```powershell
python -m http.server 8767 --bind 127.0.0.1
```

随后打开 http://127.0.0.1:8767 。

## 页面内容

- 8 篇完整教程，包含准备、步骤、提醒、验收、练习、提示词和深入讲解。
- 6 组、14 条提示词与原站参考图，支持分组、搜索、展开、复制。
- 4 篇延伸指南、6 条新版常见问题，以及面部一致和品牌 Logo 两篇新增教程。
- 全屏菜单、教程搜索与分类、键盘操作、手机布局与减少动态效果支持。

## 动效

荧光开场、三维互动首屏、鼠标视差、滚动推进、循环文字带、固定横向案例画廊、双栏视差、错落卡片入场、悬停揭示、图片拼贴、全屏导航与阅读面板。

首屏三维雕塑是为 SS-Ai 创建的视觉元素。参考站使用专属赛车手模型、WebGL 场景和 Rive 动画；当前页面依照其动效语言重新实现，未声称逐像素或逐帧一致。

## 修改与部署

- `content.js`：完整内容数据，沿用原站结构。
- `styles.css` / `app.js`：首页排版和滚动动效。
- `scene.js`：三维首屏。
- `reader.css` / `reader.js`：教程、提示词与指南阅读面板。
- `assets/`：本地字体与 19 张原站配图。
- `vendor/`：本地 GSAP、ScrollTrigger、Lenis 与 Three.js。

这是纯静态网站，无需构建或安装依赖。上传本文件夹内容至 GitHub Pages、静态托管或普通 Web 服务器即可发布。GitHub Pages 从 `main` 分支的仓库根目录发布；提交更新后会自动重新部署。

内容来源：https://ziminlin12-max.github.io/huiyi/  
设计参考：https://landonorris.com/
