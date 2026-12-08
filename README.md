# Luke · Personal Agent Portfolio

[主页](https://daox81319-jpg.github.io/) · [评测手册](https://daox81319-jpg.github.io/handbook/)

单页作品集 + 一份评测手册。首页是可翻阅的卡片式作品集，按钮横向导航，滚轮或方向键翻作品；手册页收录我对评测、AI Native 与自动化评测平台的完整认知，含 16 张图示。

## 结构

- `index.html` / `site.css` / `app.js`：首页。视觉素材（背景版、剪纸、工牌、头像）在 `assets/img/`，字体在 `assets/fonts/`，均为本站自有文件，无外链。
- `handbook/index.html` / `handbook/handbook.css`：手册页，由 `npm run build` 从 `src/handbook.json` 生成。
- `src/handbook.json`：手册正文与图序的单一事实源。
- `build.mjs`：生成手册页并组装 `dist/`。

## 开发

```sh
npm run build   # 生成 dist/
npm test        # 静态检查：链接、锚点、alt、重复 id、手册完整性
```

本地预览：`npm run build && python3 -m http.server -d dist 8000`。

## 内容边界

- 首页作品卡的数字来自本人履历材料；IWBENCH 的 17,300 题与 90%+ 覆盖率是平台上已实现的口径。
- 手册正文与 16 张图来自本人飞书文档，图以静态 SVG 内置，不引用外部文档、不含第三方链接。
- 站内不加载第三方脚本、不做访客跟踪、不上传任何输入。
