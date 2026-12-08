// Rebuilds /handbook/ from src/handbook.json and assembles dist/.
import { readFileSync, writeFileSync, cpSync, mkdirSync, rmSync, readdirSync } from "node:fs";

const blocks = JSON.parse(readFileSync("src/handbook.json", "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const slug = (s) => String(s).replace(/\./g, "-");

const board = (id) =>
  `<figure class="fig"><img src="/assets/handbook/${id}.svg" alt="手册图示：${esc(id)}" loading="lazy" decoding="async"></figure>`;

const table = (b) => {
  const head = b.head && b.head.length ? b.head : null;
  const label = (i) => (head && head[i] ? head[i] : "");
  return `<div class="tw"><table>${
    head ? `<thead><tr>${head.map((c) => `<th>${c || "对比项"}</th>`).join("")}</tr></thead>` : ""
  }<tbody>${b.rows
    .map(
      (r) =>
        `<tr>${r
          .map((c, i) => `<td${i === 0 ? ' class="k"' : ""} data-h="${esc(label(i))}">${c}</td>`)
          .join("")}</tr>`,
    )
    .join("")}</tbody></table></div>`;
};

const run = (bs) =>
  bs
    .map((b) => {
      switch (b.t) {
        case "h2":
          return `<h3 id="s${slug(b.n)}"><span>${b.n}</span>${b.x}</h3>`;
        case "h3":
          return `<h4 id="s${slug(b.n)}">${b.x}</h4>`;
        case "p":
          return `<p>${b.x}</p>`;
        case "list":
          return `<${b.ol ? "ol" : "ul"}${b.ol ? ' class="ol"' : ""}>${b.items
            .map((x) => `<li>${x}</li>`)
            .join("")}</${b.ol ? "ol" : "ul"}>`;
        case "table":
          return table(b);
        case "board":
          return board(b.id);
        case "note": {
          const think = b.emoji === "💭";
          const ps = b.paras.filter((x) => !(think && /^<strong>我的思考<\/strong>$/.test(x.trim())));
          return `<aside class="note${think ? " think" : ""}"><b>${
            think ? "我的思考" : "这一章的前提"
          }</b>${ps.map((x) => `<p>${x}</p>`).join("")}</aside>`;
        }
        case "grid":
          return `<div class="grid">${b.cols.map((c) => `<div>${run(c)}</div>`).join("")}</div>`;
        default:
          return "";
      }
    })
    .join("");

const chapters = [];
let cur = null;
const front = [];
for (const b of blocks) {
  if (b.t === "h1") {
    cur = { no: b.n, title: b.x, body: [] };
    chapters.push(cur);
  } else if (cur) cur.body.push(b);
  else front.push(b);
}

const toc = chapters.map((c) => `<a href="#c${c.no}"><span>0${c.no}</span>${esc(c.title)}</a>`).join("");

const page = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0b2f20">
<title>Luke Handbook — 评测、AI Native 与自动化评测平台</title>
<meta name="description" content="孔琳凯的评测手册：AI Native 是一种什么思维，Personal Agent 会长成什么样，评测怎么定义好，自动化平台怎么让每个版本都评得起。">
<meta property="og:title" content="Luke Handbook — 评测是一种产品定义">
<meta property="og:description" content="结论会过时，判断的依据不会。">
<meta property="og:type" content="article">
<link rel="preload" href="/assets/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/handbook/handbook.css">
</head>
<body>
<div class="topbar"><a class="logo" href="/">LUKE</a><a class="pill" href="/">← 主页</a></div>
<div class="wrap">
<header class="hero">
  <span class="eyebrow">the handbook / 评测与自动化评测平台</span>
  <h1>先说清<span class="mark">什么叫好</span>，<br>再让它每天都跑得起来。</h1>
  <p class="lede">这份手册不复述 SOP。前两章是认知：AI Native 是一种什么思维，Personal Agent 会长成什么样。后两章是做法：评测怎么定义“好”，自动化怎么让每个版本都评得起。</p>
  <p class="sign">写于我入职 Bench Team 的最初两个月。结论会过时，判断的依据不会。</p>
  <div class="acts"><a class="btn solid" href="/">← 回到我的主页</a><a class="btn" href="#c1">直接读第一章</a></div>
</header>
<div class="cols">
  <nav class="toc"><b>目录</b>${toc}<i>${chapters.length} 章 · 16 张图 · 一份还在改的认知</i></nav>
  <article class="doc">
    ${front.length ? `<section class="front">${run(front)}</section>` : ""}
    ${chapters
      .map((c) => `<section id="c${c.no}"><h2><span>CH. 0${c.no}</span>${c.title}</h2>${run(c.body)}</section>`)
      .join("")}
    <section class="end"><b>这份手册会一直改</b><p>有新判断，就写进来。想聊评测怎么做、自动化平台怎么落地，或者觉得我哪句判断不对，都欢迎：<a href="mailto:kk2804417203@163.com">kk2804417203@163.com</a></p></section>
  </article>
</div>
</div>
</body>
</html>
`;

writeFileSync("handbook/index.html", page);

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
for (const f of ["index.html", "site.css", "app.js", "404.html", "favicon.svg"]) cpSync(f, `dist/${f}`);
cpSync("handbook/index.html", "dist/handbook.html");
cpSync("handbook", "dist/handbook", { recursive: true });
cpSync("assets", "dist/assets", { recursive: true });
const used = new Set([...page.matchAll(/assets\/handbook\/([\w-]+)\.svg/g)].map((m) => m[1]));
for (const f of readdirSync("dist/assets/handbook"))
  if (!used.has(f.replace(/\.svg$/, ""))) rmSync(`dist/assets/handbook/${f}`);
writeFileSync("dist/.nojekyll", "");
console.log(`built dist/ · handbook ${(page.length / 1024).toFixed(1)} kB · ${chapters.length} chapters`);
