import fs from "node:fs"
import path from "node:path"
import os from "node:os"
import { spawn, spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { scenarios, terminalShots, PORT } from "./scenarios.js"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const outDir = path.join(root, "png")
const edge = process.env.EDGE_PATH ?? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
const baseUrl = `http://localhost:${PORT}`

const stripAnsi = s => s.replace(/\x1b\[[0-9;]*m/g, "")
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const sleep = ms => new Promise(r => setTimeout(r, ms))

async function startServer() {
    const logs = []
    const proc = spawn(process.execPath, ["dist/main.js"], {
        cwd: root,
        env: { ...process.env, PORT: String(PORT), FORCE_COLOR: "0", NO_COLOR: "1" }
    })
    const onData = d =>
        stripAnsi(d.toString())
            .split(/\r?\n/)
            .filter(l => l.trim())
            .forEach(l => logs.push(l))
    proc.stdout.on("data", onData)
    proc.stderr.on("data", onData)

    for (let i = 0; i < 60; i++) {
        if (logs.some(l => l.includes("successfully started"))) break
        await sleep(250)
    }
    return { proc, logs }
}

async function runRequest(s) {
    const started = performance.now()
    const res = await fetch(baseUrl + s.url, {
        method: s.method,
        headers: s.body ? { "Content-Type": "application/json" } : undefined,
        body: s.body ? JSON.stringify(s.body) : undefined
    })
    const time = Math.round(performance.now() - started)
    const text = await res.text()
    let body
    try {
        body = text ? JSON.parse(text) : null
    } catch {
        body = text
    }
    return {
        status: `${res.status} ${res.statusText}`,
        ok: res.ok,
        time,
        size: Buffer.byteLength(text),
        headers: Object.fromEntries(res.headers.entries()),
        body
    }
}

function jsonHtml(value) {
    const json = JSON.stringify(value, null, 2) ?? ""
    return json
        .split("\n")
        .map((line, i) => {
            const h = esc(line)
                .replace(/^(\s*)"(.*?)":/, '$1<span class="k">"$2"</span>:')
                .replace(/: "(.*)"(,?)$/, ': <span class="s">"$1"</span>$2')
                .replace(/^(\s*)"(.*)"(,?)$/, '$1<span class="s">"$2"</span>$3')
                .replace(/: (-?\d+(?:\.\d+)?)(,?)$/, ': <span class="n">$1</span>$2')
                .replace(/: (true|false|null)(,?)$/, ': <span class="b">$1</span>$2')
            return `<div class="ln"><i>${i + 1}</i><span>${h}</span></div>`
        })
        .join("")
}

const baseCss = `
*{box-sizing:border-box;margin:0;padding:0}::-webkit-scrollbar{display:none}
body{background:#18191c;color:#e1e1e1;font-family:"Segoe UI",sans-serif;padding:18px;width:900px}
.win{background:#212226;border:1px solid #33353d;border-radius:10px;overflow:hidden}
.bar{background:#1a1b1e;padding:10px 16px;border-bottom:1px solid #2e3038;display:flex;gap:8px;align-items:center}
.d{width:12px;height:12px;border-radius:50%}.r{background:#ff5f56}.y{background:#ffbd2e}.g{background:#27c93f}
.tt{margin-left:10px;font-size:12px;color:#8b8e9b;font-family:Consolas,monospace}
.url{display:flex;gap:12px;align-items:center;padding:12px 16px;border-bottom:1px solid #2e3038}
.m{font-weight:700;font-size:13px}.u{flex:1;background:#151619;border:1px solid #383a45;border-radius:6px;padding:8px 12px;font:13px Consolas,monospace;color:#d1d5db}
.c{padding:14px;display:flex;flex-direction:column;gap:12px}
.p{background:#1a1b1e;border:1px solid #2e3038;border-radius:8px;overflow:hidden}
.h{display:flex;justify-content:space-between;padding:8px 14px;background:#1f2025;border-bottom:1px solid #2a2c34;font-size:11px;color:#8f93a3;text-transform:uppercase}
.st{font-weight:700;padding:2px 8px;border-radius:4px;text-transform:none}
.ok{background:#27c93f33;color:#2ecc71}.er{background:#e74c3c33;color:#ff6b5b}
.code{padding:10px 14px;font:12.5px/1.45 Consolas,monospace}
.ln{display:flex;white-space:pre}.ln i{width:30px;color:#555a6d;text-align:right;padding-right:12px;font-style:normal}
.k{color:#9cdcfe}.s{color:#ce9178}.n{color:#b5cea8}.b{color:#569cd6}
.hdr{padding:8px 14px;font:12px/1.5 Consolas,monospace;color:#c8c8c8}.hdr b{color:#9cdcfe;font-weight:400}
.term{padding:14px 18px;font:12.5px/1.5 Consolas,monospace;background:#16171a}
.term div{white-space:pre-wrap;word-break:break-all}
.cg{color:#2ecc71}.cy{color:#f1c40f}.cc{color:#1abc9c}.cp{color:#c39bd3}.cr{color:#ff6b5b}.cw{color:#fff}.cb{color:#5dade2}.cx{color:#7f8c8d}`

function requestPage(s, r) {
    const color =
        { GET: "#00b388", POST: "#e58e26", PATCH: "#9b59b6", DELETE: "#e74c3c" }[s.method] ?? "#38ada9"
    const shownHeaders = (s.showHeaders ?? [])
        .filter(h => r.headers[h] !== undefined)
        .map(h => `<div><b>${esc(h)}</b>: ${esc(r.headers[h])}</div>`)
        .join("")
    return `<!doctype html><meta charset="utf-8"><style>${baseCss}</style>
<div class="win"><div class="bar"><span class="d r"></span><span class="d y"></span><span class="d g"></span>
<span class="tt">REST Client — ${esc(s.title)}</span></div>
<div class="url"><span class="m" style="color:${color}">${s.method}</span><div class="u">${esc(baseUrl + s.url)}</div></div>
<div class="c">
${s.body ? `<div class="p"><div class="h">Request body</div><div class="code">${jsonHtml(s.body)}</div></div>` : ""}
${shownHeaders ? `<div class="p"><div class="h">Response headers</div><div class="hdr">${shownHeaders}</div></div>` : ""}
<div class="p"><div class="h"><span>Response body</span><span><span class="st ${r.ok ? "ok" : "er"}">${esc(r.status)}</span> &nbsp; ${r.time} ms · ${r.size} B</span></div>
<div class="code">${jsonHtml(r.body)}</div></div></div></div>`
}

function colorLine(l) {
    const e = esc(l)
    if (/ERROR|FAIL|✗/.test(l)) return `<div class="cr">${e}</div>`
    if (/^PS |^&gt;|^\$ /.test(e)) return `<div class="cb">${e}</div>`
    if (/\[(HTTP|TIMING)\]/.test(l)) return `<div class="cy">${e}</div>`
    if (/RequestIdService|TransientCounterService/.test(l)) return `<div class="cp">${e}</div>`
    if (/MaterialsService|OrdersService/.test(l)) return `<div class="cc">${e}</div>`
    if (/✓|passed|0 errors/.test(l)) return `<div class="cg">${e}</div>`
    if (/^\s*$/.test(l)) return "<div>&nbsp;</div>"
    if (/WARN/.test(l)) return `<div class="cy">${e}</div>`
    return `<div class="cw">${e}</div>`
}

function terminalPage(title, lines) {
    return `<!doctype html><meta charset="utf-8"><style>${baseCss}</style>
<div class="win"><div class="bar"><span class="d r"></span><span class="d y"></span><span class="d g"></span>
<span class="tt">${esc(title)}</span></div><div class="term">${lines.map(colorLine).join("")}</div></div>`
}

function shoot(name, html, lineCount) {
    const tmp = path.join(outDir, `_tmp_${name}.html`)
    const png = path.join(outDir, name)
    fs.writeFileSync(tmp, html, "utf8")
    const height = Math.round(Math.min(6000, 90 + lineCount * 19))
    fs.rmSync(png, { force: true })
    spawnSync(edge, [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        `--user-data-dir=${path.join(os.tmpdir(), "pr-shots-edge-profile")}`,
        `--window-size=940,${height}`,
        `--screenshot=${png}`,
        "file:///" + tmp.replace(/\\/g, "/")
    ])
    fs.unlinkSync(tmp)
    console.log(fs.existsSync(png) ? `  ✓ ${name}` : `  ✗ ${name} не створено`)
}

const countLines = v => (JSON.stringify(v, null, 2) ?? "").split("\n").length

fs.mkdirSync(outDir, { recursive: true })
const { proc, logs } = await startServer()
const results = []
try {
    for (const s of scenarios) {
        const r = await runRequest(s)
        results.push({ s, r })
        console.log(`${s.method} ${s.url} -> ${r.status}`)
    }
    await sleep(300)
} finally {
    proc.kill()
}

console.log("Рендеринг скриншотів...")
for (const { s, r } of results) {
    if (!s.png) continue
    const lines =
        countLines(r.body) +
        (s.body ? countLines(s.body) + 3 : 0) +
        (s.showHeaders?.length ? s.showHeaders.length + 3 : 0) +
        6
    shoot(s.png, requestPage(s, r), lines)
}

for (const t of terminalShots) {
    let lines
    if (t.source === "server") {
        lines = [`PS> npm run start:prod`, ...logs.filter(t.filter ?? (() => true))]
    } else {
        lines = []
        for (const cmd of t.commands) {
            const out = spawnSync(cmd, {
                cwd: root,
                shell: true,
                encoding: "utf8",
                env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" }
            })
            lines.push(`PS> ${cmd}`)
            stripAnsi((out.stdout ?? "") + (out.stderr ?? ""))
                .split(/\r?\n/)
                .filter(l => !l.startsWith("npm notice"))
                .forEach(l => lines.push(l))
        }
        lines = lines.filter((l, i, a) => !(l.trim() === "" && a[i - 1]?.trim() === ""))
    }
    const visual = lines.reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 98)), 0)
    shoot(t.png, terminalPage(t.title, lines), visual)
}
