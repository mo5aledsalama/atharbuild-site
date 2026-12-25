// Claude Code hook. "generated" warns when a generated page is edited by hand;
// "site" checks links, brand name and new image sizes before Claude finishes.
// Exit code 2 sends the problems back to Claude to fix.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const input = process.stdin.isTTY ? {} : JSON.parse(readFileSync(0, "utf8") || "{}");
const report = (lines) => {
  if (!lines.length) return;
  console.error(lines.slice(0, 40).join("\n"));
  process.exit(2);
};

if (process.argv[2] === "generated") {
  const file = path.relative(root, path.resolve(root, input.tool_input?.file_path ?? "")).replaceAll("\\", "/");
  if (/^(projects\/.+|facades|calculator)\/index\.html$/.test(file)) {
    report([`${file} is generated and will be overwritten. Edit index.html, tools/facades-body.html or tools/calculator-*, then run python3 tools/genpages.py.`]);
  }
} else if (!input.stop_hook_active) {
  // stop_hook_active means Claude was already sent back once, so do not loop.
  const git = spawnSync("git", ["-c", "core.quotePath=false", "status", "--porcelain", "--untracked-files=all"], { cwd: root, encoding: "utf8" });
  const changed = (git.stdout ?? "").split("\n").filter(Boolean).map((l) => l.slice(3).split(" -> ").pop().replaceAll('"', ""));
  const problems = [];

  for (const f of changed) {
    const p = path.join(root, f);
    if (/^images\/.+\.(jpe?g|png|webp)$/i.test(f) && existsSync(p) && statSync(p).size > 500 * 1024) {
      problems.push(`${f}: ${Math.round(statSync(p).size / 1024)} KB, keep images under 500 KB`);
    }
  }

  if (changed.some((f) => /\.html$|^images\//.test(f))) {
    const pages = ["index.html", "facades/index.html", "calculator/index.html", ...readdirSync(path.join(root, "projects")).map((d) => `projects/${d}/index.html`)];
    for (const page of pages.filter((p) => existsSync(path.join(root, p)))) {
      const html = readFileSync(path.join(root, page), "utf8");
      if (/midmak/i.test(html)) problems.push(`${page}: brand name must be ATHAR AL-MUDMAK`);
      for (const [, url] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
        if (/^(https?:|\/\/|mailto:|tel:|data:|javascript:|#)/.test(url)) continue;
        const clean = decodeURI(url.split(/[?#]/)[0]);
        if (!clean) continue;
        const target = clean.startsWith("/") ? path.join(root, clean) : path.join(root, path.dirname(page), clean);
        if (!existsSync(clean.endsWith("/") ? path.join(target, "index.html") : target)) problems.push(`${page}: broken link ${url}`);
      }
    }
  }
  report([...new Set(problems)]);
}
