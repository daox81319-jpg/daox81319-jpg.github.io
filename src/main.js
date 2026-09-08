import { gsap } from "gsap";
import { createSound } from "./sound.js";
import {
  profile,
  projects,
  zones,
  metrics,
  experience,
  skills,
  evaluationSteps,
} from "./content.js";
const $ = (s) => document.querySelector(s);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const safeRead = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const safeSave = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Browsing without storage is fully supported. */
  }
};

function closeOnBackdrop(dialog) {
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        dialog.close();
    }
  });
}

// Desktop folders are optional enhancements; every destination also exists in the static page.
const desktopDialog = $("#desktop-dialog");
if (desktopDialog) {
  const folderContent = {
    about: [
      "我是谁.txt",
      `<h3>你好，我是孔琳凯 ☺</h3><p>${profile.intro}</p><p>计算机背景，做过 AI 产品和大模型运营。我的主线是：让 Agent 稳定交付业务结果。</p>`,
      "about",
    ],
    projects: [
      "代表项目",
      `<h3>正在构建的，不只是 Demo。</h3><ul>${projects
        .slice(0, 4)
        .map(
          (p) =>
            `<li><a href="/projects/${p.id}.html">${p.title} ↗</a> · ${p.status}</li>`,
        )
        .join("")}</ul>`,
      "projects",
    ],
    capabilities: [
      "工作方法.md",
      `<h3>DEFINE → BUILD → EVALUATE → SHIP → LOOP</h3><p>先把业务目标写清楚，再搭建 Agent。执行要有边界，迭代要有证据，失败要进入下一轮。</p><ul>${skills.map((s) => `<li>${s[1]}：${s[3]}</li>`).join("")}</ul>`,
      "capabilities",
    ],
    evidence: [
      "成果证据",
      `<h3>数字有来处，成果有口径。</h3><ul>${metrics.map((m) => `<li>${m.label}：<strong>${m.value}${m.unit}</strong><br><small>${m.note}</small></li>`).join("")}</ul><p>点开项目档案，可以继续看负责内容、证据和适用边界。</p>`,
      "evidence",
    ],
    experience: [
      "完整履历",
      `<h3>我的任务日志</h3>${experience.map((e) => `<p><strong>${e.company} / ${e.role}</strong><br>${e.date} · ${e.city}<br>${e.summary}</p>`).join("")}`,
      "experience",
    ],
    contact: [
      "联系我",
      `<h3>一起做点有意思的？</h3><p>欢迎聊 Agent 产品、系统交付、评测，以及值得做出来的新想法。</p><p><a class="email-link" href="mailto:${profile.email}">${profile.email}</a></p><p><a href="${profile.github}" target="_blank" rel="noopener noreferrer">GitHub ↗</a> · ${profile.city}</p>`,
      "contact",
    ],
  };
  document.querySelectorAll("[data-folder]").forEach((button) =>
    button.addEventListener("click", () => {
      const [title, body, id] = folderContent[button.dataset.folder];
      $("#desktop-dialog-title").textContent = title;
      $("#desktop-dialog-content").innerHTML =
        body +
        `<a class="button primary" href="#${id}" data-scroll-folder>在简历中展开 <span>↓</span></a>`;
      desktopDialog.showModal();
      if (!reduceMotion)
        gsap.fromTo(
          desktopDialog,
          { y: 20, scale: 0.96 },
          { y: 0, scale: 1, duration: 0.35, ease: "back.out(1.5)" },
        );
      desktopDialog
        .querySelector("[data-scroll-folder]")
        .addEventListener("click", () => desktopDialog.close());
    }),
  );
  $("[data-close-desktop]").addEventListener("click", () =>
    desktopDialog.close(),
  );
  closeOnBackdrop(desktopDialog);
}

if ($("#world-canvas")) {
  const enterButton = $("#enter-world");
  const visited = new Set(
    safeRead("kai-island-passport-v1", []).filter((id) =>
      zones.some((z) => z.id === id),
    ),
  );
  let world,
    starting,
    exploring = false,
    nearby = null,
    sound,
    toastTimer,
    lastOpener;
  let musicWanted = safeRead("kai-world-music", true);
  const dialog = $("#project-dialog");
  function updateSoundButton(enabled) {
    $("#sound-toggle").textContent = "音乐 " + (enabled ? "开" : "关");
    $("#sound-toggle").setAttribute("aria-pressed", String(enabled));
    $("#sound-toggle").title = enabled
      ? "关闭背景音乐与引擎声"
      : "开启背景音乐与引擎声";
  }
  updateSoundButton(false);
  function toast(message) {
    const el = $("#world-toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 4200);
  }
  function updatePassport() {
    $("#visited-count").textContent = `${visited.size} / 7 个地点`;
    $("#visited-bar").style.width = (visited.size / 7) * 100 + "%";
    $("#passport").innerHTML = zones
      .map(
        (z) =>
          `<span class="${visited.has(z.id) ? "stamped" : ""}" title="${z.name}${visited.has(z.id) ? " · 已到访" : ""}">${z.symbol}</span>`,
      )
      .join("");
  }
  updatePassport();
  if(safeRead("kai-evaluation-badge",false))$("#quest-text").textContent="⚑ 已解锁「从 Demo 到生产」。继续探索，把新的好奇心带进下一轮。";
  function stamp(id) {
    if (!visited.has(id)) {
      visited.add(id);
      safeSave("kai-island-passport-v1", [...visited]);
      updatePassport();
      toast(
        visited.size === 7
          ? "✦ 全岛探索完成！好奇心满格。"
          : `收集印章：${zones.find((z) => z.id === id).name} ✦`,
      );
      sound?.chime();
    }
  }
  function setMap(open) {
    $("#island-map").hidden = !open;
    $("#world-ui").classList.toggle("map-open", open);
    $("#map-toggle").setAttribute("aria-expanded", String(open));
    world?.setPaused(open || dialog.open);
    if (open) sound?.setDrive(0, 0);
    if (open) $("#map-close").focus();
  }
  function onNear(id) {
    nearby = id;
    $("#location-hint").hidden = !id || !exploring;
    if (id) $("#nearby-name").textContent = zones.find((z) => z.id === id).name;
  }
  async function start() {
    if (starting) return starting;
    starting = (async () => {
      try {
        const { createWorld } = await import("./world.js");
        world = await createWorld($("#world-canvas"), {
          onNear,
          onPosition: (x, z, speed, yaw, throttle) => {
            $("#speed-value").textContent = String(
              Math.round(speed * 3.6),
            ).padStart(2, "0");
            const car = $("#map-car");
            car.style.left = Math.max(4, Math.min(96, ((x + 42) / 84) * 100)) + "%";
            car.style.top = Math.max(4, Math.min(96, ((z + 40) / 84) * 100)) + "%";
            car.style.transform = `translate(-50%,-50%) rotate(${-yaw}rad)`;
            sound?.setDrive(speed, throttle);
          },
          onAssist: () => toast("辅助驾驶：检测到卡住，正在自动倒车脱困。"),
          onCheckpoint: (index) => {
            $("#race-progress").value = index;
            if (index < 6) {
              $("#race-next").textContent =
                `0${index + 1} / ${evaluationSteps[index][0]}`;
              toast(
                `✓ ${evaluationSteps[index - 1][0]} · ${evaluationSteps[index - 1][1]}`,
              );
            } else if (index === 6) {
              $("#race-next").textContent = "返回起点 · 闭合 Loop";
              toast("✓ Gray Release · 新反馈回到 Dataset。开回第一道门，闭合这一圈。");
            } else {
              $("#race-next").textContent = "从 Demo 到生产 ✦";
              toast("⚑ 完成评测一圈！解锁「从 Demo 到生产」徽章");
              safeSave("kai-evaluation-badge", true);
              stamp("agent-evaluation");
              $("#quest-text").textContent =
                "评测不是终点。让每次失败，都成为下一次迭代的输入。";
            }
            sound?.chime();
          },
        });
        $("#world-loading").hidden = true;
        world.setQuality($("#quality").value);
        world.setVehicle(safeRead("kai-world-vehicle", "rover"));
        return world;
      } catch (error) {
        console.warn(
          "3D unavailable; accessible resume remains available.",
          error?.message,
        );
        $("#world-loading").hidden = true;
        $("#world-fallback").hidden = false;
        enterButton.textContent = "打开 2D 简历 ↗";
        return null;
      }
    })();
    return starting;
  }
  async function enter() {
    enterButton.disabled = true;
    if (!sound) sound = createSound();
    if (musicWanted) {
      if (sound.isEnabled()) sound.resume();
      else sound.enable();
      updateSoundButton(true);
    }
    const ready = await start();
    enterButton.disabled = false;
    if (!ready) {
      location.href = "/resume/";
      return;
    }
    exploring = true;
    document.body.classList.add("is-exploring");
    document.querySelectorAll(".site-nav,main,.site-footer").forEach(el=>el.inert=true);
    $("#world-ui").hidden = false;
    world.setExploring(true);
    window.scrollTo(0, 0);
    $("#leave-world").focus();
    if (musicWanted) toast("♫ 小岛音乐与动态引擎声已开启，可在右上角关闭。");
    if (reduceMotion) toast("已开启低动态体验；驾驶由你控制，镜头不自动巡游。");
  }
  function leave() {
    exploring = false;
    world?.setExploring(false);
    document.body.classList.remove("is-exploring");
    document.querySelectorAll(".site-nav,main,.site-footer").forEach(el=>el.inert=false);
    $("#world-ui").hidden = true;
    $("#race-hud").hidden = true;
    setMap(false);
    sound?.suspend();
    enterButton.focus();
  }
  enterButton.addEventListener("click", enter);
  $("#leave-world").addEventListener("click", leave);
  $("#map-toggle").addEventListener("click", () =>
    setMap($("#island-map").hidden),
  );
  $("#map-close").addEventListener("click", () => {
    setMap(false);
    $("#map-toggle").focus();
  });
  $("#reset-car").addEventListener("click", () => {
    world?.reset();
    toast("已经把小车扶正，继续出发。");
  });
  $("#quality").addEventListener("change", (e) => {
    world?.setQuality(e.target.value);
    safeSave("kai-world-quality", e.target.value);
  });
  const savedQuality = safeRead("kai-world-quality", "auto");
  if (["auto", "high", "low"].includes(savedQuality))
    $("#quality").value = savedQuality;
  document.querySelectorAll("[data-travel]").forEach((button) =>
    button.addEventListener("click", () => {
      const id = button.dataset.travel;
      world.travel(id);
      setMap(false);
      toast(
        `下一站：${zones.find((z) => z.id === id).name} · 靠近地标按 E 探索`,
      );
    }),
  );
  async function toggleSound() {
    if (!sound) sound = createSound();
    const enabled = sound.toggle();
    musicWanted = enabled;
    safeSave("kai-world-music", enabled);
    updateSoundButton(enabled);
    toast(enabled ? "♫ 背景音乐与动态引擎声已开启。" : "音乐已关闭。随时可以再打开。");
  }
  $("#sound-toggle").addEventListener("click", () =>
    toggleSound().catch(() => toast("声音暂时未能开启，仍可静音探索。")),
  );
  $("#garage-open").addEventListener("click", () => {
    lastOpener=document.activeElement;
    world.setPaused(true);
    const selected=safeRead("kai-world-vehicle", "rover");
    $("#dialog-content").innerHTML=`<span class="eyebrow">THE LITTLE GARAGE / 03 ORIGINAL RIDES</span><div class="dialog-zone-icon">⌘</div><h2 id="dialog-title">今天，开哪辆？</h2><p>一辆车，一种心情。三个原创小车造型，共用同样的驾驶与碰撞规则。</p><div class="garage-options">${[["rover","漫游小车","珊瑚橙 · 轻装出发","#dd6953"],["delivery","交付小巴","青柠绿 · 带着工具上路","#b6d446"],["explorer","越野巡航","钴蓝色 · 去地图边缘看看","#456be1"]].map(([id,title,note,color])=>`<button class="garage-option ${id===selected?"active":""}" data-vehicle="${id}" style="--car-color:${color}"><i aria-hidden="true"></i><span><strong>${title}</strong><small>${note}</small></span><span>↗</span></button>`).join("")}</div><p class="garage-caption">换车不会丢失探索印章，也不会改变业务结果。点击造型后直接回到小岛。</p>`;
    dialog.showModal();
    dialog.querySelectorAll("[data-vehicle]").forEach(button=>button.addEventListener("click",()=>{
      world.setVehicle(button.dataset.vehicle);safeSave("kai-world-vehicle",button.dataset.vehicle);dialog.close();toast("已换好车，出发！");
    }));
  });
  function startRace() {
    dialog.close();
    world.startRace();
    $("#race-hud").hidden = false;
    $("#race-progress").value = 0;
    $("#race-next").textContent = "01 / Dataset";
    toast("按顺序穿过六道门。第一站：Dataset。");
  }
  $("#race-cancel").addEventListener("click", () => {
    world.stopRace();
    $("#race-hud").hidden = true;
    toast("已结束挑战，继续自由探索。");
  });
  function openZone(id) {
    if (!id || dialog.open) return;
    lastOpener = document.activeElement;
    world?.setPaused(true);
    sound?.setDrive(0, 0);
    stamp(id);
    const z = zones.find((z) => z.id === id),
      p = projects.find((p) => p.id === id);
    let html = `<span class="eyebrow">${z.subtitle}</span><div class="dialog-zone-icon">${z.symbol}</div><h2 id="dialog-title">${z.name}</h2>`;
    if (id === "home")
      html += `<p>欢迎来到 Kai Loop Island。我是孔琳凯，一个喜欢把复杂问题拆开、再动手组装起来的 AI-native builder。</p><div class="interaction-box"><span>YOUR FIRST QUEST</span><h3>今天，按哪种方式认识我？</h3><div class="interaction-options"><button data-next-zone="kongkong-harness">我关心交付</button><button data-next-zone="agent-evaluation">我关心评测</button><button data-next-zone="creative">我只是来玩的</button></div></div><p>沿着奶油色道路开一圈，每个地点都有内容和一个小互动。赶时间？时光机可以直接进入完整简历。</p><a class="button primary" href="/resume/">30 秒看懂我 <span>↗</span></a>`;
    else if (id === "resume")
      html += `<p>有人用时间旅行回到过去。<br>我用它，回到我的电脑桌面。</p><div class="interaction-box"><span>DESTINATION / KAI_OS</span><h3>文件、贴纸、项目，和完整的我。</h3><p>人物剪纸、项目海报墙、工作方法、真实成果与两段经历，都在那里。不需要开车，也不需要等待 3D。</p></div><a class="button primary" href="/resume/">启动时光机 <span>↗</span></a>`;
    else if (id === "creative")
      html += `<p>这里存放一些“不如做出来看看”的念头：AI 穿搭、江湖推理，以及可以走进去的未来之家。三扇门，都通向真实的个人项目。</p><div class="interaction-box"><span>SIDE QUEST / COLLECT A LITTLE CURIOSITY</span><div class="interaction-options">${projects
        .filter(p=>p.category==="SIDE QUEST")
        .map(
          (p) => `<button data-side="${p.id}">${p.symbol} ${p.title}</button>`,
        )
        .join(
          "",
        )}</div><div class="interaction-result" id="side-result">选一家小店，打开一张好奇心便签。</div></div><p>职业项目与可核对结果，收在交付工坊、客服港口和审核塔。</p>`;
    else {
      html += `<p><strong>${p.line}</strong></p><p>${p.summary}</p><span class="status-label">${p.status}</span>`;
      if(id==="v5-ai-native")html+=`<p style="margin-top:15px"><a class="text-link" href="/projects/automatic-audit.html">另看已落地的自动审核成果：覆盖率 +22.07pp ↗</a></p>`;
      if (id === "kongkong-harness")
        html += `<div class="interaction-box"><span>MINI LAB / ASSEMBLE THE HARNESS</span><h3>把交付链路组装起来</h3><p>每按一次，把一个关键环节接入系统。</p><div class="mini-loop">${p.chips.map((c) => `<span>${c}</span>`).join("")}</div><div class="interaction-options" style="margin-top:14px"><button id="assemble-harness">接入 Context →</button></div><div class="interaction-result" id="harness-result">需求是起点，证据和反馈让它持续运转。</div></div>`;
      if (id === "agent-evaluation")
        html += `<div class="interaction-box"><span>DRIVING CHALLENGE / 6 CHECKPOINTS</span><h3>把 Demo 开进生产</h3><p>沿赛道依次穿过 Dataset、Agent Run、DeepEval、Badcase、Regression Gate、Gray Release 六道门。</p><button class="button primary" id="start-race">开始评测一圈 <span>⚑</span></button></div>`;
      if (id === "customer-service")
        html += `<div class="interaction-box"><span>ROUTE A CONVERSATION / 教学演示</span><h3>这条咨询，应该走哪条路？</h3><div class="interaction-options"><button data-service="knowledge">问知识</button><button data-service="tool">查订单</button><button data-service="human">需要人工</button></div><div class="route-diagram"><span>知识检索</span><span>工具调用</span><span>人工兜底</span></div><div id="service-result" class="interaction-result">选择一个示例。此处仅演示路由逻辑，不连接真实业务系统。</div></div>`;
      if (id === "v5-ai-native")
        html += `<div class="interaction-box"><span>CONFIDENCE ROUTER / 方案演示</span><h3>不是每道题，都应该硬答。</h3><div class="interaction-options"><button data-review="certain">证据充分</button><button data-review="conflict">证据冲突</button><button data-review="missing">信息不足</button></div><div id="review-result" class="interaction-result">请选择一个 Case 状态，查看自动处理与人工仲裁的边界。</div></div>`;
      html += `<h3>我负责什么</h3><p>${p.responsibility}</p><h3>结果与边界</h3><p>${p.outcome}</p>${p.images.length ? `<a href="${p.images[0][0]}" target="_blank" rel="noopener noreferrer"><img src="${p.images[0][0]}" alt="${p.images[0][1]}" loading="lazy"></a>` : ""}<a class="button primary" href="/projects/${p.id}.html">打开完整项目档案 <span>↗</span></a>`;
    }
    html += `<div><button class="button" id="continue-exploring">继续探索 <span>→</span></button></div>`;
    $("#dialog-content").innerHTML = html;
    dialog.showModal();
    dialog.scrollTop = 0;
    if (!reduceMotion)
      gsap.fromTo(
        dialog,
        { x: 50, opacity: 0.5 },
        { x: 0, opacity: 1, duration: 0.32, ease: "power3.out" },
      );
    $("#continue-exploring").addEventListener("click", () => dialog.close());
    $("#start-race")?.addEventListener("click", startRace);
    let assembly = 0;
    $("#assemble-harness")?.addEventListener("click", (e) => {
      const parts = dialog.querySelectorAll(".mini-loop span");
      if (assembly >= parts.length) {
        assembly = 0;
        parts.forEach((n) => n.classList.remove("on"));
      }
      parts[assembly].classList.add("on");
      assembly++;
      sound?.chime();
      e.currentTarget.textContent =
        assembly === parts.length
          ? "系统已接通 · 再组一次 ↻"
          : `接入 ${p.chips[assembly]} →`;
      $("#harness-result").textContent =
        assembly === parts.length
          ? "✓ 从需求到反馈闭环接通。Harness 的价值，不是更多 Prompt，而是可复现的交付。"
          : `已接入 ${assembly} / ${parts.length}：${p.chips[assembly - 1]}`;
      world.animateWorkshop(assembly / parts.length);
    });
    dialog.querySelectorAll("[data-next-zone]").forEach((b) =>
      b.addEventListener("click", () => {
        dialog.close();
        world.travel(b.dataset.nextZone);
      }),
    );
    dialog.querySelectorAll("[data-service]").forEach((b, i) =>
      b.addEventListener("click", () => {
        dialog
          .querySelectorAll("[data-service]")
          .forEach((n) => n.classList.toggle("active", n === b));
        dialog
          .querySelectorAll(".route-diagram span")
          .forEach((n, j) => n.classList.toggle("on", i === j));
        $("#service-result").textContent = {
          knowledge:
            "知识检索 → 基于可信片段回答 → 检查证据。找不到依据，就说明不确定，不靠想象填空。",
          tool: "识别订单查询意图 → 获取必要信息 → 授权内调用工具 → 核对结果。失败则解释问题并提供人工出口。",
          human:
            "保留用户意图、对话上下文与失败原因 → 转人工。人工结果回流知识库与回归集。",
        }[b.dataset.service];
      }),
    );
    dialog.querySelectorAll("[data-review]").forEach((b) =>
      b.addEventListener("click", () => {
        dialog
          .querySelectorAll("[data-review]")
          .forEach((n) => n.classList.toggle("active", n === b));
        $("#review-result").textContent = {
          certain:
            "→ Agent 自动处理。前提是规则适用、证据充分、输出可追溯，并通过对应质量门禁。",
          conflict:
            "→ 人工仲裁。结构化返回冲突规则与证据；不以置信分数覆盖实际冲突。",
          missing:
            "→ 返回不确定。请求补充信息或人工复核，避免把信息不足变成确定结论。",
        }[b.dataset.review];
      }),
    );
    dialog.querySelectorAll("[data-side]").forEach((b) =>
      b.addEventListener("click", () => {
        const side = projects.find((p) => p.id === b.dataset.side);
        $("#side-result").innerHTML =
          `<strong>✦ ${side.title} · 好奇心便签已打开</strong><p>${side.summary}</p><img src="${side.images[0][0]}" alt="${side.images[0][1]}" loading="lazy"><p style="margin-top:15px"><a class="text-link" href="/projects/${side.id}.html">打开项目与原始证据 ↗</a></p>`;
        b.classList.add("active");
        sound?.chime();
        world.celebrate();
      }),
    );
  }
  $("#interact").addEventListener("click", () => openZone(nearby));
  $("[data-close-dialog]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    world?.setPaused(false);
    lastOpener?.focus();
  });
  closeOnBackdrop(dialog);
  window.addEventListener("keydown", (e) => {
    if (
      !exploring ||
      dialog.open ||
      e.repeat ||
      ["SELECT", "INPUT", "TEXTAREA"].includes(e.target.tagName)
    )
      return;
    if (e.code === "KeyE") {
      e.preventDefault();
      openZone(nearby);
    }
    if (e.code === "KeyM") {
      e.preventDefault();
      setMap($("#island-map").hidden);
    }
    if (e.code === "Escape") {
      if (!$("#island-map").hidden) setMap(false);
      else leave();
    }
    if (e.code === "KeyR") {
      world.reset();
      toast("已复位。继续出发！");
    }
  });
  document.querySelectorAll("[data-control]").forEach((b) => {
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      b.classList.add("pressed");
      world?.setKey(b.dataset.control, true);
    });
    const release = () => {
      b.classList.remove("pressed");
      world?.setKey(b.dataset.control, false);
    };
    b.addEventListener("pointerup", release);
    b.addEventListener("pointercancel", release);
    b.addEventListener("lostpointercapture", release);
  });
  // Preview is lazy-loaded independently of readable HTML and never blocks the 2D resume.
  if ("requestIdleCallback" in window)
    requestIdleCallback(start, { timeout: 1200 });
  else setTimeout(start, 200);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) sound?.suspend();
    else if (exploring) sound?.resume();
  });
}
