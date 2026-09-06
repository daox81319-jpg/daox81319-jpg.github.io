# 孔琳凯 · AI Product / FDE / Agent Systems

个人作品集网站，包含完整简历、Kongkong Harness 与 V5 AI Native 项目档案。

- 首页：动态个人叙事、核心能力、量化成果、工作经历与代表项目入口
- 完整履历：resume.html，保留原有核心能力、工作经历、教育与量化成果
- Kongkong Harness：Agent 工程化搭建、评测与持续优化框架
- V5 AI Native：多模态审核的原子能力与 Multi-Agent 编排

纯静态 HTML / CSS / JavaScript，可直接通过 GitHub Pages 发布。

2026-09-06：重构为高动态的 AI-native 个人作品集，使用本地字体、原生滚动动画与鼠标交互，无外部运行依赖或 AI API 请求。
历史字体资产保留：[得意黑](https://github.com/atelier-anchor/smiley-sans) 与 [Bricolage Grotesque](https://github.com/ateliertriay/bricolage)，均按 SIL Open Font License 1.1 使用。

网站无后端、埋点、API 密钥或登录依赖，不存储或发送访客数据。

验证：`python3 tests/check_site.py`；`node --check assets/interview.js`。
