import {
  profile,
  projects,
  metrics,
  experience,
  skills,
  zones,
  evaluationSteps,
} from "./content.js";
import { handbookBlocks } from "./handbook-data.js";
export const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const link = (p) => `/projects/${p.id}.html`;
const btn = (url, text, type = "") =>
  `<a class="button ${type}" href="${url}">${text}<span>↗</span></a>`;
const brand = `<a class="brand" href="/"><span class="brand-face">:)</span> KAI<span class="brand-star">✳</span></a>`;
export const nav = () =>
  `<a class="skip" href="#main">跳到主要内容</a><header class="site-nav">${brand}<span class="nav-status"><i></i> ALWAYS IN THE MAKING</span><nav aria-label="主导航"><a href="/#world">探索世界</a><a href="/resume/#projects">作品</a><a href="/handbook/">我的手册</a><a href="/resume/">我的简历 ↗</a></nav></header>`;
const footer = () =>
  `<footer class="site-footer">${brand}<p>MADE WITH CURIOSITY · © 2026 孔琳凯</p><a href="/credits.html">制作与鸣谢 ↗</a></footer>`;
const numbers = () =>
  `<div class="numbers">${metrics.map((m) => `<div><strong>${m.value}<small>${m.unit}</small></strong><h3>${m.label}</h3><p>${m.note}</p></div>`).join("")}</div>`;
const poster = (p, i) =>
  `<a class="poster ${p.color}" href="${link(p)}"><div class="poster-top"><span>0${i + 1} / ${p.category}</span><span>↗</span></div><div class="poster-art art-${p.id}" aria-hidden="true">${p.category==="SIDE QUEST"&&p.images.length?`<img class="poster-screenshot" src="${p.images[0][0]}" alt="" loading="lazy">`:`<span>${p.symbol}</span><i></i>`}<b>${p.id === "kongkong-harness" ? "BUILD / SHIP / LOOP" : p.id === "agent-evaluation" ? "RUN. FAIL. LEARN." : p.id === "v5-ai-native" ? "THINK ATOMIC." : "KEEP EXPLORING."}</b></div><span class="status-label">${p.status}</span><h3>${p.title}</h3><p>${p.line}</p></a>`;
export function landing() {
  return `${nav()}<main id="main"><section class="landing" id="world"><div class="landing-copy"><span class="eyebrow"><i></i> AN OPEN WORLD BY KONG LINKAI</span><h1>欢迎来到<br>我的<span class="hand-underline">脑内世界。</span><span class="tiny-star">✳</span></h1><p>我是孔琳凯，AI-native builder。<br>我做的事，是把“什么叫好”<br>写成能跑、能比、能迭代的东西。</p><div class="landing-actions"><button class="button primary" id="enter-world">开车，进入世界 <span>→</span></button>${btn("/resume/", "30 秒看懂我", "cream")}${btn("/handbook/", "读我的手册")}</div><div class="entry-note"><span>W A S D / 方向键驾驶 · SHIFT 加速</span><span>进入世界后播放原创音乐 · 可随时关闭</span></div></div><div class="world-preview" id="world-preview"><canvas id="world-canvas" aria-label="Kai Loop 岛三维交互世界。可用地图按钮直接访问项目。"></canvas><div class="preview-label"><span class="mini-face">:)</span><div>KAI LOOP ISLAND<small>把 Demo 开进真实世界</small></div><span>01 — 07</span></div><noscript><style>#world-loading,#enter-world{display:none!important}</style><div class="world-fallback"><span>☺</span><h2>不用 JavaScript，也能认识我。</h2><p>项目和完整简历都保留为普通网页。</p><a class="button primary" href="/resume/">打开我的简历 ↗</a></div></noscript><div class="preview-loading" id="world-loading"><span class="spinner"></span><p>正在收拾小岛…</p></div><div class="world-fallback" id="world-fallback" hidden><span>☺</span><h2>用另一种方式逛逛？</h2><p>这台设备暂时无法开启 3D。<br>全部项目和简历仍然在这里。</p>${btn("/resume/", "打开我的桌面", "primary")}</div></div><div class="landing-bottom"><span>PRODUCT × ENGINEERING × OPERATIONS</span><span>SCROLL TO MEET THE BUILDER ↓</span></div></section><section class="home-intro shell"><span class="eyebrow">BEHIND THE WHEEL</span><div><h2>先想清楚什么叫好，<br>再谈怎么把它做出来。</h2><p>${profile.intro}</p><p class="landing-belief">模型每隔几个月上一个台阶。留得下来的不是流程，是团队对好体验的共识，和能把共识量出来的那套题。</p><div class="landing-inline-actions">${btn("/resume/", "打开我的个人桌面")}${btn("/handbook/", "读我的手册", "cream")}</div></div></section><section class="shell" aria-label="真实成果">${numbers()}</section><section class="shell section-space" id="projects"><div class="section-title"><div><span class="eyebrow">A FEW PLACES WORTH A VISIT</span><h2>不玩游戏，也能看作品。</h2></div><a class="text-link" href="/resume/#projects">全部作品 ↗</a></div><div class="poster-grid home-posters">${projects.slice(0, 4).map(poster).join("")}</div></section><section class="contact-strip shell"><div><span class="eyebrow">NEXT STOP?</span><h2>一起做点有意思的。</h2></div>${btn("mailto:" + profile.email, "和我聊聊", "primary")}</section></main>${footer()}${worldUI()}`;
}
function worldUI() {
  return `<div id="world-ui" class="world-ui" hidden><header class="world-top"><button id="leave-world" class="world-logo">← KAI LOOP <span>ISLAND</span></button><div class="world-tools"><button id="garage-open">车库</button><button id="sound-toggle" aria-pressed="false">音乐 关</button><label class="quality-label">画质<select id="quality"><option value="auto">自动</option><option value="high">精细</option><option value="low">轻量</option></select></label><button id="reset-car" title="R 复位">脱困 R</button><a href="/resume/">简历 ↗</a></div></header><aside class="quest-card"><span class="eyebrow">YOUR LITTLE ADVENTURE</span><h2>你好，探索者。</h2><p id="quest-text">随便开开，或从地图选一站。<br>每个地方，都藏着一个我的切片。</p><div class="quest-progress"><span id="visited-count">0 / 7 个地点</span><div><i id="visited-bar"></i></div></div><div class="passport" id="passport" aria-label="探索印章"></div></aside><button class="map-button" id="map-toggle" aria-expanded="false">⌘ 小岛地图 <span>M</span></button><aside class="island-map" id="island-map" hidden><header><div><span class="map-kicker">LIVE ISLAND MAP</span><h2>下一站，去哪里？</h2></div><button id="map-close" aria-label="关闭地图">×</button></header><div class="map-art" id="map-art"><span class="map-north" aria-hidden="true">N ↑</span>${zones.map((z, i) => `<button data-travel="${z.id}" style="--x:${Math.max(9, Math.min(91, ((z.x + 42) / 84) * 100))}%;--z:${Math.max(12, Math.min(86, ((z.z + 40) / 84) * 100))}%;--pin:${z.color}" aria-label="前往${z.name}"><b>${i + 1}</b><span>${z.name}</span></button>`).join("")}<i id="map-car" aria-label="小车当前位置">▲</i></div><p><strong>▲ 是你的小车。</strong> 点击地点立即抵达，关闭地图后按 E 探索。</p></aside><div class="location-hint" id="location-hint" hidden><span id="nearby-name"></span><button id="interact">探索这里 <kbd>E</kbd></button></div><div class="driving-help"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 驾驶</span><span><kbd>SHIFT</kbd> 加速</span><span><kbd>SPACE</kbd> 刹车</span><span><kbd>E</kbd> 互动</span></div><div class="speed-readout"><strong id="speed-value">00</strong><span>KM / H</span></div><div class="touch-controls" aria-label="触屏驾驶"><div><button data-control="ArrowLeft" aria-label="向左转">←</button><button data-control="ArrowRight" aria-label="向右转">→</button></div><div><button data-control="ArrowDown" aria-label="后退">↓</button><button data-control="ArrowUp" aria-label="前进">↑</button></div></div><div class="world-toast" id="world-toast" role="status" hidden></div><div class="race-hud" id="race-hud" hidden><span>FROM DEMO TO PRODUCTION</span><strong id="race-next">01 / Dataset</strong><progress id="race-progress" max="6" value="0"></progress><button id="race-cancel">结束挑战 ×</button></div></div><dialog class="project-dialog" id="project-dialog" aria-labelledby="dialog-title"><button class="dialog-close" data-close-dialog aria-label="关闭项目">×</button><div id="dialog-content"></div></dialog>`;
}
export function resume() {
  return `${nav()}<main id="main" class="resume-page"><section class="resume-hero shell" id="about"><div class="resume-copy"><div class="hello-sticker">HELLO! 我是凯凯 <span>✦</span></div><h1>把模糊需求，<br>做成<span class="hand-underline">会交付</span><br>的 Agent<span class="coral-dot">.</span></h1><p>${profile.intro}</p><div class="resume-actions">${btn("#desktop", "来逛我的桌面", "primary")}${btn("/handbook/", "读我的手册")}${btn(profile.pdf, "下载 PDF", "cream")}</div><span class="hero-caption">AI PRODUCT · AGENT SYSTEMS · FDE</span><div class="quick-context"><a href="#experience">字节跳动 · 大模型运营（CQC）<br><small>2025.12 — 至今</small></a><a href="#experience">NodeskAI · AI 产品经理<br><small>2025.06 — 2025.11</small></a></div><div class="quick-proof"><a href="#evidence"><b>+22.07pp</b> 审核覆盖</a><a href="/projects/kongkong-harness.html"><b>3d → 1.5h</b> 场景交付</a><a href="#projects">代表项目 ↗</a></div></div><figure class="character-card"><div class="portrait-tape">KONG LINKAI / 孔琳凯</div><img src="/assets/images/kai-paper-portrait.png" alt="根据孔琳凯照片创作的剪纸人物插画，穿蓝色卫衣抱着电脑挥手" width="1086" height="1448" fetchpriority="high"><figcaption>保持好奇，持续构建。<span>北京 ↗</span></figcaption><span class="orbit-sticker">✳<small>BUILT WITH<br>CURIOSITY</small></span><span class="portrait-note">想法很大<br>先做个小的 ↗</span></figure></section><div class="method-ticker"><span>DEFINE</span>→<span>BUILD</span>→<span>EVALUATE</span>→<span>SHIP</span>→<span>LOOP</span><b>☺</b></div><section class="shell section-space" id="desktop"><div class="section-title"><div><span class="eyebrow">WELCOME TO MY DESKTOP</span><h2>文件有点多，<span class="scribble">随便打开。</span></h2></div><span class="tiny-note">双击？单击就好 ↙</span></div><div class="desktop-window"><header class="window-title"><div class="window-dots"><i></i><i></i><i></i></div><span>KAI_OS / personal-desktop</span><time>ALWAYS BUILDING</time></header><div class="desktop-surface"><div class="desktop-icons">${[
    ["about", "☺", "我是谁.txt"],
    ["projects", "✳", "代表项目"],
    ["capabilities", "⌘", "工作方法"],
    ["evidence", "⚑", "成果证据"],
    ["experience", "▤", "完整履历"],
    ["contact", "↗", "联系我"],
  ]
    .map(
      ([id, icon, label]) =>
        `<button class="desktop-file" data-folder="${id}"><span class="folder-icon">${icon}</span><span>${label}</span></button>`,
    )
    .join(
      "",
    )}</div><div class="desktop-sticky"><span>TO DO / 一直有效</span><p>把好奇心<br>变成<span>可运行</span>的东西。</p><small>✓ 不只停在想法里</small></div><div class="desktop-status"><span>● 6 ITEMS</span><span>想法 → 原型 → 现实</span></div></div></div></section><section class="shell section-space" id="projects"><div class="section-title"><div><span class="eyebrow">SELECTED WORK / THE POSTER WALL</span><h2>我的项目海报墙。</h2></div><span class="tiny-note">认真做事，也认真好玩。</span></div><div class="poster-grid">${projects.map(poster).join("")}</div></section><section class="skills-section section-space" id="capabilities"><div class="shell"><div class="section-title"><div><span class="eyebrow">HOW I MAKE THINGS HAPPEN</span><h2>工作方法，放进文件柜。</h2></div><p>从需求到交付，不跳过验证。</p></div><div class="skill-cabinet">${skills.map(([no, title, line, body]) => `<details class="skill-drawer"><summary><span>${no}</span><h3>${title}</h3><span>${line}</span><b>＋</b></summary><p>${body}。把每一步的输入、输出、边界和证据说清楚，再推进下一步。</p></details>`).join("")}</div></div></section><section class="shell section-space" id="evidence"><div class="section-title"><div><span class="eyebrow">THINGS THAT ACTUALLY CHANGED</span><h2>让结果，说具体一点。</h2></div></div>${numbers()}<p class="footnote">以上来自个人项目与工作经历材料，分别属于不同业务和验收口径，不合并外推。</p></section><section class="shell section-space" id="experience"><div class="section-title"><div><span class="eyebrow">EXPERIENCE / MY QUEST LOG</span><h2>这一路，解过的任务。</h2></div><span class="tiny-note">产品判断 × 工程实现 × 运营反馈</span></div><div class="experience-log">${experience.map((e, i) => `<article class="experience-entry"><div class="timeline-mark">0${i + 1}</div><header><time>${e.date}</time><h3>${e.company}</h3><p>${e.role} · ${e.city}</p></header><div class="experience-detail"><p class="exp-summary">${e.summary}</p>${e.groups.map((g) => `<section><h4>${g.title}</h4><p>${g.body}</p><p class="result-note">↗ ${g.result}</p></section>`).join("")}</div></article>`).join("")}</div></section><section class="education-section shell section-space"><div class="education-card"><span class="eyebrow">WHERE IT STARTED</span><span class="edu-doodle" aria-hidden="true">✷</span><h2>${profile.school}</h2><p>${profile.major}</p><p>大一选拔进入计算机创新实验班 · 18 人小班</p></div><div class="honors">${profile.honors.map((h) => `<span>${h}</span>`).join("")}</div></section><section class="contact-section shell section-space" id="contact"><span class="eyebrow">LET’S MAKE SOMETHING REAL</span><h2>下一个有意思的问题，<br>要不要<span class="hand-underline">一起解决？</span></h2><a class="email-link" href="mailto:${profile.email}">${profile.email} ↗</a><div class="contact-links"><a href="${profile.github}" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="${profile.pdf}" download>PDF 简历 ↓</a><a href="/#world">开车回小岛 →</a></div></section></main>${footer()}<dialog id="desktop-dialog" class="desktop-dialog" aria-labelledby="desktop-dialog-title"><header class="window-title"><span id="desktop-dialog-title"></span><button data-close-desktop aria-label="关闭文件">×</button></header><div id="desktop-dialog-content"></div></dialog>`;
}
export function projectPage(id) {
  const p = projects.find((x) => x.id === id);
  if (!p) return "";
  return `${nav()}<main class="project-page shell" id="main"><a class="back-link" href="/resume/#projects">← 回到海报墙</a><section class="project-hero ${p.color}"><span class="eyebrow">${p.category} / ${p.status}</span><h1>${p.title}</h1><p>${p.line}</p><span class="project-symbol" aria-hidden="true">${p.symbol}</span></section><div class="project-body"><aside><span class="eyebrow">IN THIS FILE</span><a href="#overview">01 项目是什么</a><a href="#contribution">02 我负责什么</a><a href="#approach">03 怎么做</a><a href="#results">04 结果与边界</a><a href="#evidence">05 项目证据</a></aside><article><section id="overview"><h2>项目是什么</h2><p>${p.summary}</p>${p.repo?`<div class="source-links"><a href="${p.repo}" target="_blank" rel="noopener noreferrer">公开项目仓库 ↗</a>${p.demo?`<a href="${p.demo}" target="_blank" rel="noopener noreferrer">打开前端 Demo ↗</a>`:""}</div>`:""}<div class="chips">${p.chips.map((c) => `<span>${c}</span>`).join("")}</div></section><section id="contribution"><h2>我负责什么</h2><p>${p.responsibility}</p></section><section id="approach"><h2>怎么把它做出来</h2><ol class="approach-list">${p.detail.map((d) => `<li>${d}</li>`).join("")}</ol></section><section id="results"><h2>结果，也包括边界</h2><div class="result-callout">${p.outcome}</div></section><section id="evidence"><h2>摊开看看，项目证据。</h2>${p.images.length ? p.images.map(([url, alt]) => `<figure class="evidence-image"><a href="${url}" target="_blank" rel="noopener noreferrer"><img src="${url}" alt="${alt}" loading="lazy"></a><figcaption>${alt} · 点击查看原图 ↗</figcaption></figure>`).join("") : `<p class="evidence-note">${p.id === "agent-evaluation" ? '这里提供评测方法说明，未附公司原始数据或虚构平台截图。技术概念可对照 <a href="https://deepeval.com/docs/metrics-introduction" target="_blank" rel="noopener noreferrer">DeepEval 官方文档 ↗</a>。' : "本页为经整理的文字案例，没有可公开展示的原始截图；不使用示意图冒充业务证据。"}</p>`}</section>${btn("/#world", "去小岛里看看", "primary")}</article></div></main>${footer()}`;
}
export function credits() {
  return `${nav()}<main class="shell credits section-space" id="main"><span class="eyebrow">SMALL WORLD, MANY THANKS</span><h1>制作与鸣谢</h1><p>这座岛是孔琳凯的个人作品集。受到 Bruno Simon 可驾驶作品集的交互方式启发；地图、车辆、建筑与交互代码为本网站原创实现，未复制其场景、车型或音频。</p><h2>开源组件</h2><ul><li>Three.js · MIT</li><li>Rapier · Apache-2.0</li><li>Vite · MIT</li><li>GSAP · Standard License</li><li>Howler.js · MIT</li><li>Bricolage Grotesque / Smiley Sans · SIL OFL 1.1</li><li>Helvetiker 3D lettering · MAGENTA font license</li></ul><h2>美术与声音</h2><p>岛屿、车辆、树木、建筑和路牌通过几何建模生成。声音为原创程序合成，默认关闭。简历人物插画由 Imagegen 根据本人照片创作，不是真实拍摄照片。</p><h2>内容与隐私</h2><p>数据来自本人履历与项目资料。V5 为试点方案；创意街区链接本人公开的个人项目仓库，并区分 Demo、游戏工程与概念模型。网站不使用访客追踪、不上传输入，也不连接任何业务系统。探索印章仅保存在当前浏览器，可以在世界地图中继续查看。公开网页只展示邮箱和作品链接，原有 PDF 文件保持不变。</p><p>灵感来源：<a href="https://bruno-simon.com/" target="_blank" rel="noopener noreferrer">Bruno Simon ↗</a></p>${btn("/resume/", "回到我的桌面", "primary")}</main>${footer()}`;
}

/* ---- Handbook: /handbook/ · the evaluation thinking, written out ---- */
export const handbookMeta = {
  eyebrow: "THE HANDBOOK / EVALUATION & AUTOMATION",
  title: "先说清什么叫好，<br>再让它每天都跑得起来。",
  line: "这份手册不复述 SOP。前两章是认知：AI Native 是什么思维，Personal Agent 会长成什么样。后两章是做法：评测怎么定义“好”，自动化怎么让每个版本都评得起。",
  note: "写于我入职 Bench Team 的最初两个月。结论会过时，判断的依据不会。",
};

const hbTable = (b) =>
  `<div class="hb-table-wrap"><table class="hb-table">${
    b.head ? `<thead><tr>${b.head.map((c) => `<th>${c || "对比项"}</th>`).join("")}</tr></thead>` : ""
  }<tbody>${b.rows
    .map((r) => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="hb-row-key"' : ""}>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

const hbBlocks = (blocks) =>
  blocks
    .map((b) => {
      switch (b.t) {
        case "h2":
          return `<h3 class="hb-h3" id="sec-${b.n.replace(/\./g, "-")}"><span class="hb-h3-no">${b.n}</span>${b.x}</h3>`;
        case "h3":
          return `<h4 class="hb-h4" id="sec-${b.n.replace(/\./g, "-")}">${b.x}</h4>`;
        case "p":
          return `<p class="hb-p">${b.x}</p>`;
        case "list":
          return `<${b.ol ? "ol" : "ul"} class="hb-list${b.ol ? " is-ordered" : ""}">${b.items
            .map((x) => `<li>${x}</li>`)
            .join("")}</${b.ol ? "ol" : "ul"}>`;
        case "table":
          return hbTable(b);
        case "board":
          return `<figure class="hb-board"><img src="/assets/handbook/${b.id}.svg" alt="手册图示：${b.id}" loading="lazy" decoding="async"></figure>`;
        case "img":
          return `<figure class="hb-cover"><img src="/assets/handbook/cover.jpg" alt="Luke 的主页横幅，写着 agent evaluation" width="1600" height="800"></figure>`;
        case "note": {
          const think = b.emoji === "💭";
          // The callout title is doubled in the source text; keep the label once.
          const paras = b.paras.filter((x) => !(think && /^<strong>我的思考<\/strong>$/.test(x.trim())));
          return `<aside class="hb-note${think ? " is-think" : ""}"><span class="hb-note-mark">${
            think ? "我的思考" : "这一章的前提"
          }</span>${paras.map((x) => `<p>${x}</p>`).join("")}</aside>`;
        }
        case "grid":
          return `<div class="hb-grid">${b.cols.map((c) => `<div class="hb-grid-col">${hbBlocks(c)}</div>`).join("")}</div>`;
        default:
          return "";
      }
    })
    .join("");

function hbChapters(blocks) {
  const chapters = [];
  let current = null;
  const preamble = [];
  for (const b of blocks) {
    if (b.t === "h1") {
      current = { n: b.n, title: b.x, blocks: [] };
      chapters.push(current);
    } else if (current) current.blocks.push(b);
    else preamble.push(b);
  }
  const front = preamble.length
    ? `<section class="hb-chapter is-front"><div class="hb-chapter-body">${hbBlocks(preamble)}</div></section>`
    : "";
  const rest = chapters
    .map(
      (c) => `<section class="hb-chapter" id="ch-${c.n}"><header class="hb-chapter-head"><span class="hb-chapter-no">CH. 0${c.n}</span><h2>${c.title}</h2></header><div class="hb-chapter-body">${hbBlocks(c.blocks)}</div></section>`,
    )
    .join("");
  return { front, rest, chapters };
}

export function handbook() {
  const { front, rest, chapters } = hbChapters(handbookBlocks);
  const toc = chapters
    .map((c) => `<li><a href="#ch-${c.n}"><span>0${c.n}</span>${esc(c.title)}</a></li>`)
    .join("");
  return `${nav()}<main id="main" class="hb-page"><section class="hb-hero shell"><div class="hb-hero-copy"><span class="eyebrow">${handbookMeta.eyebrow}</span><h1>${handbookMeta.title}</h1><p class="hb-hero-line">${handbookMeta.line}</p><div class="hb-hero-actions">${btn("/resume/", "先看我是谁", "primary")}${btn("#ch-1", "直接读第一章", "cream")}</div><span class="hb-hero-note">${handbookMeta.note}</span></div></section><section class="shell hb-shell"><div class="hb-layout"><nav class="hb-toc" aria-label="手册目录"><span class="eyebrow">IN THIS HANDBOOK</span><ol>${toc}</ol><p>5 章 · 16 张图 · 一份还在改的认知</p></nav><article class="hb-body">${front}${rest}</article></div></section><section class="shell contact-section hb-end"><span class="eyebrow">STILL THINKING</span><h2>这份手册会一直改。<br>有新判断，就写进来。</h2><p>想聊评测、聊自动化平台，或者觉得哪句判断不对，都欢迎。<a class="email-link" href="mailto:${profile.email}">${profile.email}</a></p></section></main>${footer()}`;
}
