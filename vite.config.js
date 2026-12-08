import { defineConfig } from "vite";
import { cpSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { landing, resume, projectPage, credits, handbook } from "./src/render.js";
import { projects } from "./src/content.js";
const root = process.cwd();
export default defineConfig({
  publicDir: false,
  plugins: [
    {
      name: "kai-static-content",
      transformIndexHtml(html, ctx) {
        const name = ctx.path.split("/").pop();
        const page =
          name === "resume.html"
            ? resume()
            : name === "credits.html"
              ? credits()
              : name === "handbook.html"
                ? handbook()
              : ctx.path.includes("/projects/")
                ? projectPage(name.replace(".html", ""))
                : landing();
        return html.replace("<!--PAGE-->", page);
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (
            req.url?.split("?")[0] === "/resume/" ||
            req.url?.split("?")[0] === "/resume"
          )
            req.url = "/resume.html";
          if (req.url?.split("?")[0] === "/handbook/" || req.url?.split("?")[0] === "/handbook")
            req.url = "/handbook.html";
          next();
        });
      },
      closeBundle() {
        // Copy existing public evidence and fonts without renaming the original files.
        cpSync(resolve(root, "assets"), resolve(root, "dist/assets"), {
          recursive: true,
        });
        mkdirSync(resolve(root, "dist/resume"), { recursive: true });
        mkdirSync(resolve(root, "dist/handbook"), { recursive: true });
        cpSync(
          resolve(root, "dist/resume.html"),
          resolve(root, "dist/resume/index.html"),
          { recursive: true },
        );
        cpSync(
          resolve(root, "dist/handbook.html"),
          resolve(root, "dist/handbook/index.html"),
          { recursive: true },
        );
      },
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "404.html",
          source:
            '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>迷路了？｜KAI</title><body style="background:#f6f2e8;font-family:system-ui;padding:12vw;color:#111"><h1>好像开到地图外了。</h1><p>你的下一站还在这里。</p><a href="/">← 回到小岛</a>　<a href="/resume/">打开简历 ↗</a></body></html>',
        });
      },
    },
  ],
  build: {
    chunkSizeWarningLimit: 850,
    rollupOptions: {
      input: [
        "index.html",
        "resume.html",
        "handbook.html",
        "credits.html",
        ...projects.map((p) => `projects/${p.id}.html`),
      ].map((p) => resolve(root, p)),
      output: {
        manualChunks: {
          three: ["three"],
          physics: ["@dimforge/rapier3d-compat"],
        },
      },
    },
  },
});
