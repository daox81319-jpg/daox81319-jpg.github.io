// Public, curated facts. Do not add private contacts, platform internals or unverified metrics.
export const profile = {
  name: "孔琳凯",
  en: "KONG LINKAI",
  role: "AI-native builder",
  city: "北京",
  email: "kk2804417203@163.com",
  github: "https://github.com/daox81319-jpg",
  title: "把模糊需求，做成会交付的 Agent。",
  intro:
    "我是凯凯，连接产品、工程和真实业务。喜欢把复杂问题拆开，再把需求、规则、工具、评测和反馈，组装成一个持续变好的系统。",
  pdf: "/assets/Kong-Linkai-FDE-Resume.pdf",
  school: "长春理工大学",
  major: "计算机科学与技术 · 本科",
  honors: [
    "专业 3 / 289",
    "国家奖学金",
    "国家励志奖学金",
    "全国大学生数学建模竞赛 · 国家一等奖",
    "中国大学生计算机设计大赛 · 国家二等奖",
    "蓝桥杯 · 国家二等奖",
  ],
};
export const metrics = [
  {
    value: "+22.07",
    unit: "pp",
    label: "自动审核覆盖率提升",
    note: "16.96% → 39.03% · 字节跳动",
  },
  {
    value: "3d → 1.5h",
    unit: "",
    label: "2.7 万 Case 场景交付",
    note: "单场景验证 · Kongkong Harness",
  },
  {
    value: "96",
    unit: "%",
    label: "知识客服回答准确率",
    note: "已落地场景 · 字节跳动",
  },
  {
    value: "90",
    unit: "%",
    label: "知识维护成本下降",
    note: "电商客服项目 · NodeskAI",
  },
];
export const experience = [
  {
    company: "字节跳动",
    role: "大模型运营（CQC）",
    date: "2025.12 — 至今",
    city: "北京",
    color: "blue",
    summary:
      "把内容审核、业务咨询等人工密集型场景，转化为可运营的 Agent 交付链路。",
    groups: [
      {
        title: "自动审核｜质量、覆盖与万 Case 成本一起看",
        body: "负责规则澄清、数据集建设、Prompt / Workflow、离线评测、Badcase 归因与灰度迭代。将误判拆解为规则、上下文、PE、工作流与数据问题，定向修复。",
        result:
          "自动审核覆盖率 16.96% → 39.03%，提升 22.07pp；约 11 HC 人力节降，3.5 万元+/月成本优化。",
      },
      {
        title: "智能客服｜从知识到可复用的服务链路",
        body: "负责需求调研、知识治理和运营闭环，搭建意图识别 → Query 改写 → 混合检索 → LLM 总结 → 人工兜底链路，完成多业务复用及 50+ 场培训推广。",
        result:
          "已落地场景回答准确率 96%，响应 ≤15 秒；接入 21 天 → 7 天，月均 10 万+ 查询，节省 852 小时/月（约 12 HC）。",
      },
    ],
  },
  {
    company: "NodeskAI",
    role: "AI 产品经理",
    date: "2025.06 — 2025.11",
    city: "杭州",
    color: "orange",
    summary:
      "从 0 到 1 参与电商客服与营销 Agent 探索，让接待、导购与转化可以被衡量。",
    groups: [
      {
        title: "电商客服｜让接待真正连上转化",
        body: "梳理业务规则、用户意图与人工接管边界。将千级 FAQ 重构为约 100 个结构化模板，设计知识入库、多轮对话、检索回答、工具调用及人工兜底流程；用评测与 Badcase 推进迭代。",
        result:
          "618 期间 AI 接待率 83%，满意度 95%，平均响应 4.45 秒；转化率 +5.5pp，冷启动 30 → 3 人天，知识维护成本 −90%，支撑日均 1 万 UV。",
      },
      {
        title: "营销获客｜连接咨询与线索运营",
        body: "负责用户分层、对话策略、知识素材、人工介入阈值和转化漏斗设计，将业务经验沉淀为可配置话术与场景策略。",
        result: "形成可复用的 AI 获客—咨询—转化方案，支持商家快速试点。",
      },
    ],
  },
];
export const skills = [
  ["01", "需求建模", "先定义要交付什么", "业务目标 → 任务契约 → 验收口径"],
  ["02", "Agent Workflow", "给能力安排路线", "上下文、规则、路由、人机边界"],
  [
    "03",
    "Tool / Skill",
    "把经验变成可复用资产",
    "工具调用、执行协议、领域能力包",
  ],
  [
    "04",
    "Evaluation",
    "好不好，要能说清楚",
    "离线数据集、语义评分、确定性校验",
  ],
  ["05", "Badcase", "失败是下一轮的输入", "规则 / Prompt / 数据 / 工作流归因"],
  ["06", "Release Gate", "带着证据再发布", "回归、灰度、版本、回滚与业务指标"],
];
export const evaluationSteps = [
  [
    "Dataset",
    "真实咨询变成评测题",
    "把 FAQ、负反馈、多轮咨询和转人工样本，整理为输入、预期知识、工具与风险标签。",
  ],
  [
    "Agent Run",
    "先跑真正的客服链路",
    "固定模型、Prompt、知识库和工具版本，记录回答、检索片段、调用轨迹与时延。",
  ],
  [
    "DeepEval",
    "用评分定位问题",
    "确定性字段先用规则校验；DeepEval 评估回答相关性、忠实度、检索质量、多轮表现与工具正确性。",
  ],
  [
    "Badcase",
    "找到原因再修",
    "按意图、知识、工具、生成、上下文与人工兜底归因；修改对应环节，避免盲目调 Prompt。",
  ],
  [
    "Regression Gate",
    "同一套题，回归验证",
    "比较版本与风险切片。关键错误未解决就阻止放量，不用总体均分掩盖高风险失败。",
  ],
  [
    "Gray Release",
    "小流量，持续反馈",
    "用线上质量、人工接管、时延与成本验证；新失败进入数据集，开启下一轮。",
  ],
];
export const projects = [
  {
    id: "kongkong-harness",
    title: "Kongkong Harness",
    short: "交付工坊",
    category: "AGENT ENGINEERING",
    color: "lime",
    symbol: "✳",
    status: "代表项目",
    line: "Prompt 让模型理解任务，Harness 让 Agent 稳定交付。",
    summary:
      "以 Codex 为唯一内核，把业务规则、Prompt、Workflow、Tool、Skill、评测与发布证据接成可复用的交付系统。平台仍负责执行，Harness 负责把交付方法组织起来。",
    responsibility:
      "我负责需求到反馈的七层架构、资产规范、执行约束与验证闭环设计与实现，把经验调参变成有证据、有版本、可回归的工程方法。",
    outcome:
      "在一个审核场景中，2.7 万条数据原定 3 天的需求，1.5 小时完成交付，准确率 100%、召回率 98%，约节省 90 人天。结果为特定场景验证，不代表所有任务的效果保证。",
    chips: [
      "Context",
      "Rule",
      "Prompt",
      "Workflow",
      "Tool",
      "Skill",
      "Evidence",
      "Loop",
    ],
    images: [
      [
        "/assets/images/harness-seven-layer-architecture.png",
        "Kongkong Harness 七层架构",
      ],
      [
        "/assets/boards/harness-request-lifecycle.svg",
        "需求、执行、证据与反馈的完整生命周期",
      ],
      ["/assets/images/harness-batch-loop.png", "原项目批测与迭代流程"],
    ],
    detail: [
      "业务不是多写一句 Prompt，而是明确输入、规则、输出契约和验收条件。",
      "把 AGENTS、Memory、Skills、Project、Capability 等能力资产按边界组织，通过现有平台与 CLI 执行。",
      "Badcase 要能归因到规则、Prompt、工作流、数据或平台配置；修复后进入回归门禁，再积累为下一次交付的资产。",
    ],
  },
  {
    id: "agent-evaluation",
    title: "Agent Evaluation",
    short: "评测赛道",
    category: "EVALUATE → ITERATE",
    color: "blue",
    symbol: "⚑",
    status: "工作方法",
    line: "不是只看回答好不好，而是让每次迭代都有证据。",
    summary:
      "以智能客服为例，把真实咨询、Agent 执行日志、DeepEval 评分、Badcase 归因与发布回归连起来。这里展示方法，不虚构一套自研评测平台。",
    responsibility:
      "设计用例结构、业务评分口径、版本对照和失败归因。日志与评测脚本承担记录和执行；DeepEval 承担语义评估，高风险判断保留人工复核。",
    outcome:
      "确定性结果用代码或 API 校验，开放回答用语义指标与人工复核；最终以业务质量、接待效果、风险和成本共同判断能否发布。",
    chips: ["Dataset", "DeepEval", "Trace", "Badcase", "Regression"],
    images: [],
    detail: evaluationSteps.map((s) => s[0] + "：" + s[2]),
  },
  {
    id: "customer-service",
    title: "客服 Agent",
    short: "客服港口",
    category: "KNOWLEDGE → SERVICE",
    color: "coral",
    symbol: "☏",
    status: "业务落地",
    line: "能回答，也知道什么时候交给人。",
    summary:
      "用意图识别、Query 改写、混合检索、LLM 总结与人工兜底，将知识变成可运营的服务。电商场景进一步连接多轮对话、工具调用、导购和转化。",
    responsibility:
      "负责需求调研、业务规则与知识治理、交互链路、评测指标及人工接管边界，推动多业务复用与运营迭代。",
    outcome:
      "字节已落地场景：96% 回答准确率、≤15 秒响应、月均 10 万+ 查询。NodeskAI 电商项目：618 AI 接待率 83%、满意度 95%、平均响应 4.45 秒。两组指标属于不同项目，不混用。",
    chips: ["Intent", "RAG", "Tools", "Human-in-the-loop"],
    images: [],
    detail: [
      "普通知识咨询：识别意图，改写 Query，语义与关键词混合检索，基于证据作答。",
      "需要业务操作：检查信息和工具权限，调用工具并验证结果；工具失败不编造成功。",
      "证据不足、风险或用户要求人工：保留上下文转交人工，反馈回流知识与评测。",
    ],
  },
  {
    id: "v5-ai-native",
    title: "V5 · AI-native",
    short: "审核塔",
    category: "AGENT-FIRST SYSTEM",
    color: "orange",
    symbol: "↟",
    status: "试点 / 架构方案",
    line: "Agent 处理确定性，人来仲裁边界。",
    summary:
      "将 29 个 L1、122 个 L2、418 个 L3 标签，拆为 5 类原子能力。围绕能力边界重新组织任务路由、证据、决策和反馈。",
    responsibility:
      "我负责能力路由、结构化证据表达、规则优先级、冲突处理、不确定性协议及回归和灰度验证机制设计。",
    outcome:
      "已完成试点架构与验证机制设计。标签准确性、证据充分性、人工复核率、万 Case 成本和回归稳定性为后续验证指标，不把目标写成已实现的规模化收益。",
    chips: ["5 原子能力", "Evidence", "Confidence", "Human Review"],
    images: [
      ["/assets/boards/v5-architecture.svg", "V5 AI-native 方案架构"],
      ["/assets/images/v5-atomic-capabilities.png", "标签体系与五类原子能力"],
      ["/assets/boards/v5-ai-native-tech.svg", "原子能力与 Harness 技术架构"],
    ],
    detail: [
      "从复制人工 SOP 转向围绕 Agent 能力组织信息、路由与规则。",
      "高置信且证据充分的案例进入自动处理；低置信、冲突或证据不足的案例进入结构化人工仲裁。",
      "仲裁结果回流规则和数据集，通过 Harness 回归门禁后再决定灰度、扩展或回滚。",
    ],
  },
  {
    id: "automatic-audit",
    title: "自动审核 Agent",
    short: "质量与成本",
    category: "QUALITY × BUSINESS",
    color: "lime",
    symbol: "✓",
    status: "业务落地",
    line: "质量、覆盖率和万 Case 成本，一起优化。",
    summary: "面向抖音、汽水音乐、可颂等内容审核需求，组织规则、数据、Prompt、Workflow、评测与灰度迭代，形成可复用的自动审核交付路径。",
    responsibility: "负责规则澄清、数据集建设、Prompt / Workflow 设计、离线评测与 Badcase 归因，针对误判、漏判、证据不足和规则冲突定向修复。",
    outcome: "推动自动审核覆盖率由 16.96% 提升至 39.03%（+22.07pp），实现约 11 HC 人力节降及 3.5 万元+/月成本优化。这是已落地审核运营成果，与 V5 试点设计分开表述。",
    chips: ["自动处理率", "质量", "万 Case 成本", "灰度与回归"],
    images: [],
    detail: ["先澄清规则适用范围与风险边界，建立具有代表性的数据集与验收口径。", "把质量问题归因到规则、上下文、PE、工作流与数据，修改后用同一套用例回归。", "以线上稳定性、自动处理率与万 Case 成本共同判断规模化收益，保留人工兜底与回滚路径。"],
  },
  {
    id:"fitme",title:"Fitme",short:"Fitme",category:"SIDE QUEST",color:"lime",symbol:"✿",status:"个人项目 · 可运行 Demo",
    line:"今天穿什么？让 AI 帮你试试看。",
    summary:"面向年轻男性的一站式穿搭探索：输入身材参数，生成一周穿搭，再通过图像生成做虚拟试穿，并连接商品卡片。",
    responsibility:"围绕选风格、生成穿搭、虚拟试穿与商品发现组织产品体验，借助 AI-native 开发方式把想法推进到前后端 Demo。",
    outcome:"公开仓库提供前端 Demo 与运行说明。图像生成依赖服务可用性，商品缓存不保证与方案完全同款；不展示未经核验的用户量或商业转化成果。",
    chips:["React","AI Styling","Virtual Try-on","Product Demo"],repo:"https://github.com/daox81319-jpg/fitme",demo:"https://daox81319-jpg.github.io/fitme/",
    images:[["/assets/images/side-projects/fitme-landing.png","Fitme 原项目首页截图"]],
    detail:["将身材参数与风格偏好转成结构化输入，组织七天穿搭输出。","把试穿图生成和商品发现接到同一体验中，显式呈现服务失败与重试。","从一个日常问题出发，验证 AI 产品从界面到真实能力调用的完整链路。"],
  },
  {
    id:"jianghu",title:"江湖裁决",short:"江湖裁决",category:"SIDE QUEST",color:"coral",symbol:"⚔",status:"个人项目 · 3D 推理游戏",
    line:"选证据，破证词，再落下你的判印。",
    summary:"一款新中式 3D 政治推理游戏。以确定性事实图约束案件真相，用证据、证词矛盾与裁决后果构成可验证的推理循环。",
    responsibility:"使用 Agent 辅助与 Blender / Godot，把玩法规则、场景、角色和验证流程连接起来；明确区分 AI 的台词润色与不可随意改写的案件事实。",
    outcome:"公开 V1 工程包含四个案件、三种终局、离线 NPC 表演、存档与 macOS 发布管线。交付物是游戏工程与测试材料，不等同于商业发行成果。",
    chips:["Godot","Blender","Fact Graph","Narrative Systems"],repo:"https://github.com/daox81319-jpg/jianghu-verdict",
    images:[["/assets/images/side-projects/jianghu-hearing.png","江湖裁决原项目审理界面"]],
    detail:["从左侧选择证据，再找到与事实矛盾的证词。","AI 仅润色表演台词；案件事实、矛盾关系与裁决后果由本地数据决定。","击穿必要证词后选择判词、落印，并将选择推进到不同终局。"],
  },
  {
    id:"future-home",title:"未来之家",short:"未来之家",category:"SIDE QUEST",color:"blue",symbol:"⌂",status:"个人项目 · 空间漫游",
    line:"把对未来生活的想象，变成可走进去的空间。",
    summary:"一座新中式院落别墅概念模型：用中轴、门楼、水院、连廊和后园组织空间，包含两层主楼、室内家具与景观系统。",
    responsibility:"借助 Blender 与 Three.js，将空间想法落实为模型、场景和可交互漫游；围绕不同机位、移动端与光照建立可浏览的体验。",
    outcome:"公开仓库提供 Blender 源文件、通用模型和 Three.js 漫游器，支持全景、门楼、水院、大堂、后园及四套光照。它是建筑概念模型，不是可直接施工的 BIM 文件。",
    chips:["Blender","Three.js","Spatial Design","Interactive World"],repo:"https://github.com/daox81319-jpg/future-home-villa",
    images:[["/assets/images/side-projects/future-home-aerial.png","未来之家原项目院落鸟瞰渲染"]],
    detail:["以南向门楼、中轴礼序、左右围合与前后园林组织完整空间关系。","将建筑、屋顶、门窗、家具、园林、灯光与相机分层建模。","用 Three.js 提供机位切换、自由漫游和清晨、日间、黄昏、夜景体验。"],
  },
];
export const zones = [
  {
    id: "home",
    name: "起点岛",
    subtitle: "HELLO, WORLD",
    x: 0,
    z: 18,
    color: "#d7ff3f",
    symbol: "☺",
  },
  {
    id: "kongkong-harness",
    name: "交付工坊",
    subtitle: "HARNESS WORKSHOP",
    x: -25,
    z: 2,
    color: "#d7ff3f",
    symbol: "✳",
  },
  {
    id: "agent-evaluation",
    name: "评测赛道",
    subtitle: "EVALUATION CIRCUIT",
    x: 22,
    z: -14,
    color: "#3557ff",
    symbol: "⚑",
  },
  {
    id: "customer-service",
    name: "客服港口",
    subtitle: "SERVICE HARBOR",
    x: 27,
    z: 20,
    color: "#ff6b55",
    symbol: "☏",
  },
  {
    id: "v5-ai-native",
    name: "审核塔",
    subtitle: "REVIEW LIGHTHOUSE",
    x: -9,
    z: -27,
    color: "#ffc169",
    symbol: "↟",
  },
  {
    id: "creative",
    name: "创意街区",
    subtitle: "SIDE QUESTS",
    x: -28,
    z: 27,
    color: "#ffb2c7",
    symbol: "✿",
  },
  {
    id: "resume",
    name: "时光机",
    subtitle: "BACK TO MY DESKTOP",
    x: 4,
    z: 35,
    color: "#a9c6ff",
    symbol: "↗",
  },
];
