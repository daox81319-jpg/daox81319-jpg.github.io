# Kai Loop Island · 孔琳凯的开放世界

[开车探索](https://daox81319-jpg.github.io/) · [30 秒看懂我](https://daox81319-jpg.github.io/resume/)

原创低多边形个人小岛 + 彩色桌面式简历。Vite / Three.js / Rapier / GSAP / Howler，构建后为静态网页，由 GitHub Pages 发布。

## 怎么玩

- WASD / 方向键驾驶，Space 刹车，E 探索，M 地图，R 脱困。
- 手机使用画面下方的方向控制；地图支持直达地点。
- 车库提供三种原创小车造型，声音默认关闭，画质可切换。
- 七个地点：起点岛、交付工坊、评测赛道、客服港口、审核塔、创意街区、时光机。
- 评测挑战依次经过六道门，再回到起点闭合 Loop；印章和徽章仅保存在当前浏览器。

## 开发与验证

```sh
npm ci
npm run dev
npm run build
npm test
npm run preview
```

需要 Node.js 22.12+ 或 24，以及 Python 3（静态 HTML 检查）。推送到 main 后，官方 Pages 工作流构建、测试并发布 dist；不将构建目录加入版本控制。

`src/content.js` 是世界、简历与项目页面的共享事实源；`src/render.js` 在构建时生成语义化 HTML。`/resume/` 与 `/resume.html` 都可以直接访问、刷新；不依赖客户端路由。关闭 JavaScript 或没有 WebGL 2 时，核心简历与项目仍可阅读。

## 内容与素材边界

- 工作结果按业务分别归因；V5 始终标注试点，不将验证目标写成既有收益。
- Fitme、江湖裁决、未来之家链接本人公开仓库，并使用各自仓库的原始项目截图。
- 原 PDF 保持不变；HTML 仅公开邮箱和作品入口。
- 地图、建筑、车辆、植被由程序化几何原创建模。人物剪纸插画根据本人照片通过 Imagegen 创作。
- 没有后台、访客跟踪、AI API 调用或登录；不会上传访客输入。站外 Demo 有自己的服务与隐私边界。

详见 [第三方组件与素材说明](THIRD_PARTY.md)；网页版见 [制作与鸣谢](https://daox81319-jpg.github.io/credits.html)。

## 已知限制

- 3D 依赖 WebGL 2，旧设备和节能模式可能需要轻量画质或直接使用 2D 简历。
- 这是原创互动作品集，非 Bruno Simon 场景复刻；小车是平面驾驶物理，不模拟复杂悬挂或越野地形。
- 物理模块单独懒加载，压缩前体积较大；它不阻塞 2D 简历。构建会给出大分包提示。
- 当前 Rapier 兼容包初始化会发出一条上游弃用警告，不影响驾驶功能。
- 手机检查使用浏览器设备模拟，不能替代所有真实机型的性能测试。
