(() => {
  "use strict";

  const D = window.BIOINFO_ATLAS;
  const app = document.getElementById("app");
  let bookMode = false;
  if (!D) {
    app.innerHTML = `<main style="max-width:760px;margin:10vh auto;padding:24px;font-family:system-ui"><h1>The atlas bundle is missing</h1><p>Keep <code>site-data.js</code> in the same folder as <code>index.html</code>, then reopen the page.</p></main>`;
    return;
  }
  const STATUSES = [
    ["not_started", "Not yet covered"],
    ["in_progress", "In progress"],
    ["covered_theoretically", "Covered theoretically"],
    ["practical_completed", "Practical tutorial completed"],
    ["scientifically_reviewed", "Scientifically reviewed"],
    ["finalised", "Finalised"],
  ];
  const STATUS_LABEL = Object.fromEntries(STATUSES);
  const FEATURED = ["v1-c1", "v1-c3", "v1-c5", "v1-c10", "v11-c5", "v12-c6"];
  const nav = [
    ["/", "⌂", "Atlas home"],
    ["/volumes", "▤", "All volumes"],
    ["/coverage", "◷", "Coverage register"],
    ["/glossary", "Aa", "Glossary"],
    ["/directory", "↗", "Tools & databases"],
    ["/sources", "⌕", "Source register"],
    ["/architecture", "⌘", "Architecture & plans"],
    ["/figures", "◉", "Figures & captures"],
    ["/instalments", "✎", "Local writing log"],
  ];

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }
  function attr(value) { return esc(value).replace(/`/g, "&#96;"); }
  function slugify(value) {
    return String(value).toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
  }
  function sourceAnchor(id) { return `source-${slugify(id)}`; }
  function readLocal(key, fallback) {
    try {
      const value = localStorage.getItem(`bioinfo-atlas:${key}`);
      return value ? JSON.parse(value) : fallback;
    } catch (_) { return fallback; }
  }
  function writeLocal(key, value) {
    try { localStorage.setItem(`bioinfo-atlas:${key}`, JSON.stringify(value)); return true; }
    catch (_) { return false; }
  }
  function download(name, contents, type = "text/plain;charset=utf-8") {
    const url = URL.createObjectURL(new Blob([contents], { type }));
    const link = document.createElement("a");
    link.href = url; link.download = name; link.hidden = true;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }
  function allChapters() {
    return D.VOLUMES.flatMap((volume) => volume.chapters.map((chapter) => ({ ...chapter, volume })));
  }
  function chapterBySlug(slug) { return allChapters().find((chapter) => chapter.slug === slug); }
  function getRoute() {
    let raw = location.hash.slice(1) || "/";
    // Recover old section-only hashes from the previous chapter navigation.
    // A lesson heading is not a page route; start at the atlas instead of 404.
    if (!raw.startsWith("/")) raw = "/";
    const split = raw.indexOf("?");
    const pathname = split < 0 ? raw : raw.slice(0, split);
    const query = new URLSearchParams(split < 0 ? "" : raw.slice(split + 1));
    return { pathname: pathname.replace(/\/$/, "") || "/", query };
  }
  function go(path) { location.hash = path.startsWith("/") ? `#${path}` : `#/${path}`; }
  function volPath(no) { return `/volumes/${no}`; }
  function chapterPath(slug) { return `/chapters/${slug}`; }
  function chapterSectionPath(slug, section) { return `${chapterPath(slug)}?section=${encodeURIComponent(section)}`; }
  function numberWords(text) { return String(text || "").trim().split(/\s+/).filter(Boolean).length; }
  const contentWordCount = Object.values(D.content).reduce((sum, text) => sum + numberWords(text), 0);
  const writtenCount = Object.keys(D.content).length;

  function pageHeading(kicker, title, description = "") {
    return `<div class="eyebrow">${esc(kicker)}</div><div class="page-title-row"><div><h1>${title}</h1>${description ? `<p class="lede">${description}</p>` : ""}</div></div>`;
  }
  function sectionHead(title, note = "") {
    return `<div class="section-head"><h2>${title}</h2>${note ? `<p>${note}</p>` : ""}</div>`;
  }
  function chip(text, kind = "") { return `<span class="pill ${kind}">${text}</span>`; }
  function volumeCard(volume) {
    const written = volume.chapters.filter((chapter) => D.content[chapter.slug]).length;
    const percent = volume.chapters.length ? (written / volume.chapters.length) * 100 : 0;
    return `<a class="card volume-card" href="#${volPath(volume.no)}">
      <div class="volume-top"><span class="volume-number">VOL. ${esc(volume.roman)}</span><span class="mono-label">${volume.chapters.length} chapters</span></div>
      <h3>${esc(volume.title)}</h3><p>${esc(volume.tagline)}</p>
      <div class="volume-progress"><span>${written}/${volume.chapters.length} written</span><span class="volume-progress-track"><span style="width:${percent}%"></span></span></div>
    </a>`;
  }
  function chapterFeature(slug) {
    const chapter = chapterBySlug(slug);
    if (!chapter) return "";
    return `<a class="card chapter-feature" href="#${chapterPath(slug)}">
      <div><span class="feature-index">${esc(chapter.volume.roman)}.${chapter.no} · LEVEL ${chapter.level}</span><h3>${esc(chapter.title)}</h3></div>
      <span class="muted">↗</span>
    </a>`;
  }

  function sideNav(pathname) {
    const active = (path) => path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
    const allVolumeActive = pathname === "/volumes";
    const currentVolume = pathname.match(/^\/volumes\/(\d+)/)?.[1];
    const links = nav.map(([path, icon, label]) => `<a class="nav-link ${active(path) ? "active" : ""}" href="#${path}"><span class="nav-icon">${icon}</span>${label}</a>`).join("");
    const volumeLinks = D.VOLUMES.map((volume) => `<a class="volume-nav ${currentVolume === String(volume.no) ? "active" : ""}" href="#${volPath(volume.no)}"><span class="roman">${esc(volume.roman)}</span><span>${esc(volume.title)}</span></a>`).join("");
    const percent = Math.round((writtenCount / D.TOTAL_CHAPTERS) * 100);
    return `<aside class="sidebar" id="sidebar">
      <a class="brand" href="#/" aria-label="BioInformatics Atlas home"><span class="brand-mark">A</span><span><span class="brand-title">The BioInformatics<br>Atlas</span><span class="brand-kicker">A field guide to life data</span></span></a>
      <div class="sidebar-scroll">
        <div class="side-label">Explore</div><nav class="side-nav">${links}</nav>
        <div class="side-label">The collection · 20 volumes</div><nav class="side-nav">${volumeLinks}</nav>
        <div class="side-progress"><div class="side-progress-head"><span>Manuscripts</span><span>${writtenCount}/${D.TOTAL_CHAPTERS}</span></div><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div><p>${writtenCount === D.TOTAL_CHAPTERS ? "Every outlined chapter has a full manuscript." : `${D.TOTAL_CHAPTERS - writtenCount} chapter outlines remain to be written.`}</p></div>
      </div>
      <div class="sidebar-foot"><span class="offline-dot"></span>Self-contained · ready for offline reading</div>
    </aside>`;
  }
  function chrome(content, pathname, title = "") {
    const crumbs = title ? `<span>BioInformatics Atlas</span> &nbsp;/&nbsp; <strong>${esc(title)}</strong>` : `<strong>BioInformatics Atlas</strong>`;
    return `<div class="shell">${sideNav(pathname)}<div class="main-column">
      <header class="topbar"><div class="topbar-left"><button class="mobile-menu" data-action="menu" aria-label="Open navigation">☰</button><div class="crumb">${crumbs}</div></div>
        <div class="topbar-tools"><form class="global-search" data-global-search><span>⌕</span><input name="q" aria-label="Search the atlas" placeholder="Search chapters, terms, tools…" autocomplete="off"><span class="mono-label">↵</span></form></div>
      </header>
      <main class="page" id="page">${content}</main>
      <footer class="site-footer"><span>THE BIOINFORMATICS ATLAS · TEXTBOOK SERIES · RESEARCH CUTOFF ${esc(D.RESEARCH_CUTOFF)}</span><span>Runs from this folder. No server or account needed.</span></footer>
    </div></div>`;
  }

  function homePage() {
    const stats = [
      [D.VOLUMES.length, "planned volumes"],
      [D.TOTAL_CHAPTERS, "chapters"],
      [writtenCount, "full manuscripts"],
      [contentWordCount.toLocaleString(), "words in the manuscripts"],
      [D.figures.length, "teaching diagrams"],
      [D.SOURCES.length, "registered sources"],
    ];
    return `<section class="hero"><div class="hero-copy"><p class="eyebrow">A living textbook · instalment one · ${esc(D.RESEARCH_CUTOFF)}</p><h1>Life, translated<br>into <em>data.</em></h1><p>A carefully structured field guide to bioinformatics, molecular biology, structural methods and computational drug discovery — from first principles to research frontiers.</p><div class="hero-actions"><a class="button" href="#/volumes/1">Start with the foundations <span>↗</span></a><a class="button secondary" href="#/architecture">See the full architecture</a><a class="button secondary" href="downloads/BioInformatics-Atlas-Complete.pdf" download>Download the complete PDF</a><a class="button secondary" href="#/print-book">Print the complete book</a></div></div><div class="hero-art" aria-hidden="true"><div class="hero-orbit"></div><span class="hero-dot one"></span><span class="hero-dot two"></span><span class="hero-dot three"></span><span class="hero-sequence">ATG · CCA · GTT · AGC · TAA</span><span class="hero-caption">sequence · structure · simulation</span></div></section>
      <div class="stats">${stats.map(([value, label]) => `<div class="stat"><strong>${value}</strong><span>${esc(label)}</span></div>`).join("")}</div>
      <div class="section"><div class="honesty"><span class="honesty-mark">✳</span><div><strong>Scope, stated plainly.</strong> All ${D.TOTAL_CHAPTERS} outlined chapters have full manuscripts, with ${D.figures.length} teaching diagrams available offline. No chapter is presented as independently scientifically reviewed. Screenshot placeholders are clearly labelled as capture instructions.</div></div></div>
      <section class="section">${sectionHead("Begin with a complete chapter", "Each manuscript includes practical detail, quality checks, limitations, exercises and further reading where relevant.")}<div class="grid grid-3">${FEATURED.map(chapterFeature).join("")}</div></section>
      <section class="section">${sectionHead("Twenty volumes, one connected map", "Open any volume to see its scope, prerequisites, learning levels, and full lessons for every chapter.")}<div class="grid grid-3">${D.VOLUMES.map(volumeCard).join("")}</div><div style="margin-top:14px"><a class="button secondary" href="#/volumes">Browse all volumes →</a></div></section>
      <section class="section"><div class="grid grid-2"><a class="card card-pad" href="#/coverage"><div class="eyebrow">Track the work</div><h2>Coverage register</h2><p class="muted small">Review every chapter’s status, what has been covered, practicals, figures and remaining gaps. Your edits stay in this browser.</p><span class="button small-button">Open register →</span></a><a class="card card-pad" href="#/figures"><div class="eyebrow">Look closer</div><h2>Figures & capture guide</h2><p class="muted small">Explore all ${D.figures.length} offline teaching diagrams and the six real-screen capture specifications from the authoring plan.</p><span class="button secondary small-button">Open visual library →</span></a></div></section>`;
  }

  function volumesPage() {
    return `${pageHeading("The master outline", "Twenty connected volumes", "A learning path from cell biology and statistics through sequence analysis, structural biology, computation, clinical genomics and emerging research.")}
      <div class="grid grid-3">${D.VOLUMES.map(volumeCard).join("")}</div>`;
  }

  function volumePage(no) {
    const volume = D.VOLUMES.find((item) => item.no === Number(no));
    if (!volume) return notFoundPage();
    const written = volume.chapters.filter((chapter) => D.content[chapter.slug]).length;
    const prerequisites = volume.prereq.length ? volume.prereq.map((number) => {
      const target = D.VOLUMES[number - 1];
      return `<a class="button secondary small-button" href="#${volPath(number)}">Vol. ${esc(target.roman)} · ${esc(target.title)}</a>`;
    }).join("") : `<span class="muted small">None — a starting point.</span>`;
    const chapters = volume.chapters.map((chapter) => {
      const isWritten = Boolean(D.content[chapter.slug]);
      const meta = D.WRITTEN[chapter.slug];
      return `<a class="chapter-row" href="#${chapterPath(chapter.slug)}"><span class="chapter-no">${String(chapter.no).padStart(2, "0")}</span><span><span class="chapter-name">${esc(chapter.title)}</span>${meta ? `<span class="chapter-meta">${esc(meta.status.replace(/_/g, " "))}</span>` : ""}</span><span class="level-badge" title="${esc(D.LEVELS[chapter.level - 1]?.name || "")}">L${chapter.level}</span><span class="chapter-status">${chip(isWritten ? "Full manuscript" : "Outline only", isWritten ? "teal" : "")}</span></a>`;
    }).join("");
    return `<div class="crumbs"><a href="#/">Home</a> / <a href="#/volumes">Volumes</a> / Volume ${esc(volume.roman)}</div>
      ${pageHeading(`Volume ${volume.roman} · ${written}/${volume.chapters.length} manuscripts`, esc(volume.title), esc(volume.tagline))}
      <div class="volume-intro"><section class="card card-pad"><div class="eyebrow">What this volume covers</div><ul class="scope-list">${volume.scope.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></section><section class="card card-pad"><div class="eyebrow">Prerequisites</div><div class="prereq-list">${prerequisites}</div></section></div>
      ${sectionHead(`Chapters <span class="mono-label">${volume.chapters.length} TOTAL</span>`, "Select a title to open the full lesson, with study notes, workflow guidance, exercises and relevant diagrams.")}
      <div class="card chapter-list">${chapters}</div>`;
  }

  function inlineMarkdown(value) {
    let text = esc(value);
    const slots = [];
    const hold = (html) => { const token = `\u0000${slots.length}\u0000`; slots.push(html); return token; };
    text = text.replace(/`([^`]+)`/g, (_, code) => hold(`<code>${code}</code>`));
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, (_, label, url) => hold(`<a href="${attr(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`));
    text = text.replace(/\[@([a-z0-9]+(?:\s*;\s*@[a-z0-9]+)*)\]/gi, (_, ids) => {
      const keys = ids.split(";").map((key) => key.trim().replace(/^@/, ""));
      const href = bookMode ? `#${sourceAnchor(keys[0])}` : `#/sources?q=${encodeURIComponent(keys[0])}`;
      return hold(`<sup class="citation"><a href="${attr(href)}" title="Open the source register">[${keys.map(esc).join(", ")}]</a></sup>`);
    });
    text = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/__(.+?)__/g, "<strong>$1</strong>");
    text = text.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");
    text = text.replace(/(?<!_)_([^_]+)_(?!_)/g, "<em>$1</em>");
    text = text.replace(/~~(.+?)~~/g, "<del>$1</del>");
    text = text.replace(/\$\$?([^$]+)\$\$?/g, '<span class="math">$1</span>');
    return text.replace(/\u0000(\d+)\u0000/g, (_, index) => slots[Number(index)] || "");
  }
  function markdownTable(lines) {
    const cells = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
    const header = cells(lines[0]);
    const body = lines.slice(2).map(cells);
    return `<div class="table-wrap"><table><thead><tr>${header.map((cell) => `<th>${inlineMarkdown(cell.replace(/^\*\*|\*\*$/g, ""))}</th>`).join("")}</tr></thead><tbody>${body.map((row) => `<tr>${header.map((_, index) => `<td>${inlineMarkdown(row[index] || "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function renderMarkdown(markdown) {
    const lines = String(markdown).replace(/\r/g, "").split("\n");
    const out = [];
    let figureCount = 0;
    let index = 0;
    while (index < lines.length) {
      const line = lines[index];
      if (!line.trim()) { index++; continue; }
      if (/^```/.test(line)) {
        const language = line.slice(3).trim();
        index++;
        const code = [];
        while (index < lines.length && !/^```/.test(lines[index])) code.push(lines[index++]);
        if (index < lines.length) index++;
        out.push(`<pre${language ? ` data-language="${attr(language)}"` : ""}><code>${esc(code.join("\n"))}</code></pre>`);
        continue;
      }
      const special = line.match(/^\{\{(fig|shot):([\w-]+)\}\}\s*$/);
      if (special) {
        out.push(special[1] === "fig" ? figurePanel(special[2], ++figureCount) : shotCard(special[2]));
        index++; continue;
      }
      const heading = line.match(/^(#{1,6})\s+(.+)$/);
      if (heading) {
        const level = Math.min(heading[1].length, 4);
        const label = heading[2].replace(/\s+#+\s*$/, "");
        out.push(`<h${level} id="${attr(slugify(label))}">${inlineMarkdown(label)}</h${level}>`);
        index++; continue;
      }
      if (/^\s*(---+|___+|\*\*\*+)\s*$/.test(line)) { out.push("<hr>"); index++; continue; }
      if (/^\s*\|/.test(line) && index + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[index + 1])) {
        const table = [line]; index++;
        table.push(lines[index++]);
        while (index < lines.length && /^\s*\|/.test(lines[index])) table.push(lines[index++]);
        out.push(markdownTable(table)); continue;
      }
      if (/^\s*>/.test(line)) {
        const quote = [];
        while (index < lines.length && /^\s*>/.test(lines[index])) quote.push(lines[index++].replace(/^\s*>\s?/, ""));
        out.push(`<blockquote>${renderMarkdown(quote.join("\n"))}</blockquote>`); continue;
      }
      const list = line.match(/^\s*(?:([-+*])|(\d+)[.)])\s+(.*)$/);
      if (list) {
        const ordered = Boolean(list[2]);
        const items = [];
        while (index < lines.length) {
          const match = lines[index].match(/^\s*(?:([-+*])|(\d+)[.)])\s+(.*)$/);
          if (!match || Boolean(match[2]) !== ordered) break;
          let value = match[3];
          const task = value.match(/^\[([ xX])\]\s*(.*)$/);
          if (task) value = `<span class="task-box">${task[1].trim() ? "☑" : "□"}</span> ${inlineMarkdown(task[2])}`;
          else value = inlineMarkdown(value);
          items.push(`<li>${value}</li>`); index++;
        }
        out.push(`<${ordered ? "ol" : "ul"}>${items.join("")}</${ordered ? "ol" : "ul"}>`); continue;
      }
      if (line.startsWith("    ") || line.startsWith("\t")) {
        const code = [];
        while (index < lines.length && (lines[index].startsWith("    ") || lines[index].startsWith("\t"))) code.push(lines[index++].replace(/^(    |\t)/, ""));
        out.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`); continue;
      }
      const paragraph = [line]; index++;
      while (index < lines.length && lines[index].trim() && !/^(#{1,6}\s|```|\s*>|\s*\|)/.test(lines[index]) && !/^\s*(?:[-+*]|\d+[.)])\s+/.test(lines[index]) && !/^\{\{(fig|shot):/.test(lines[index])) paragraph.push(lines[index++]);
      out.push(`<p>${paragraph.map(inlineMarkdown).join("<br>")}</p>`);
    }
    return out.join("\n");
  }

  function svgText(x, y, text, size = 13, fill = "#284b45", weight = 500, anchor = "middle") {
    return `<text x="${x}" y="${y}" fill="${fill}" font-family="system-ui,Segoe UI,sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(text)}</text>`;
  }
  function svgWrap(id, body, viewBox = "0 0 760 290", label = "Scientific illustration") {
    return `<svg class="figure-svg" viewBox="${viewBox}" role="img" aria-label="${attr(label)}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="arrow-${id}" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#567f70"/></marker><marker id="arrow-open-${id}" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M1,1 L8,4.5 L1,8" fill="none" stroke="#78988a" stroke-width="1.5"/></marker></defs><rect width="100%" height="100%" rx="10" fill="#fbfcf8"/>${body}</svg>`;
  }
  function chartLine(points, color = "#245d58", width = 3, dash = "") {
    return `<polyline points="${points.map((point) => point.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`;
  }
  function svgLines(value, maxChars) {
    const lines = [];
    let line = "";
    for (const original of String(value).split(/\s+/)) {
      const word = Array.from(original);
      const parts = [];
      while (word.length > maxChars) parts.push(word.splice(0, maxChars).join(""));
      if (word.length) parts.push(word.join(""));
      for (const part of parts) {
        const next = line ? `${line} ${part}` : part;
        if (Array.from(next).length > maxChars && line) { lines.push(line); line = part; }
        else line = next;
      }
    }
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  }
  function wrappedSvgText(x, y, value, maxChars, size = 10, fill = "#31584e", weight = 550, maxLines = 4, lineHeight = 13) {
    const allLines = svgLines(value, maxChars);
    const lines = allLines.slice(0, maxLines);
    if (allLines.length > maxLines) lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.…]+$/, "")}…`;
    return `<text x="${x}" y="${y}" fill="${fill}" font-family="system-ui,Segoe UI,sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="middle">${lines.map((part,index)=>`<tspan x="${x}" dy="${index ? lineHeight : 0}">${esc(part)}</tspan>`).join("")}</text>`;
  }
  function drawLessonFigure(figure) {
    const p = "#245d58", orange = "#d77c4c", muted = "#82958a";
    const labels = figure.nodes || [];
    if (figure.template === "flow") {
      const cols = Math.min(3, Math.max(2, labels.length)), rows = Math.ceil(labels.length / cols), gap = 20, cw = (704-gap*(cols-1))/cols;
      const chars = Math.max(20, Math.floor((cw-35)/5.5));
      const maxLines = Math.max(1, ...labels.map((label) => svgLines(label, chars).length));
      const boxHeight = Math.max(62, 25 + maxLines*13 + 9), rowGap = 26, rowStep = boxHeight + rowGap;
      const height = rows * rowStep + 35;
      const points = labels.map((_,index) => { const row=Math.floor(index/cols), pos=index%cols, col=row%2?cols-1-pos:pos; return { x:28+col*(cw+gap), y:30+row*rowStep, row, col }; });
      const arrows = points.slice(0,-1).map((pt,index) => {
        const next=points[index+1], sameRow=pt.row===next.row, y1=pt.y+boxHeight/2;
        if (sameRow) {
          const forward = next.x > pt.x;
          const x1 = forward ? pt.x+cw+2 : pt.x-2, x2 = forward ? next.x-3 : next.x+cw+3;
          return `<path d="M${x1} ${y1} H${x2}" fill="none" stroke="#98b2a2" stroke-width="2" marker-end="url(#arrow-${figure.id})"/>`;
        }
        const centerX=pt.x+cw/2;
        return `<path d="M${centerX} ${pt.y+boxHeight+2} V${next.y-4}" fill="none" stroke="#98b2a2" stroke-width="2" marker-end="url(#arrow-${figure.id})"/>`;
      }).join("");
      const boxes=labels.map((label,index)=>{const pt=points[index], lines=svgLines(label,chars), textY=pt.y+(boxHeight-lines.length*13)/2+10;return `<rect x="${pt.x}" y="${pt.y}" width="${cw}" height="${boxHeight}" rx="9" fill="${index===0?"#e7f0e8":"#fffefa"}" stroke="#d2dfd5"/><circle cx="${pt.x+15}" cy="${pt.y+15}" r="9" fill="${p}"/>${svgText(pt.x+15,pt.y+18,String(index+1),8,"white",700)}${wrappedSvgText(pt.x+cw/2+8,textY,label,chars,9.2,p,600,maxLines,13)}`}).join("");
      const note=figure.note?svgText(380,height-9,figure.note,10,muted):"";
      return svgWrap(figure.id, `${arrows}${boxes}${note}`, `0 0 760 ${height}`, figure.alt);
    }
    if (figure.template === "columns") {
      const columns=figure.columns||[], gap=14, cw=(700-gap*(Math.max(columns.length,1)-1))/Math.max(columns.length,1);
      const metrics=columns.map((column)=>{
        const itemChars=Math.max(15,Math.floor((cw-34)/(9.2*.56)));
        const titleChars=Math.max(18,Math.floor((cw-24)/(10.5*.56)));
        const titleLines=svgLines(column.title,titleChars).length;
        const itemLines=(column.items||[]).map((item)=>svgLines(item,itemChars).length);
        return {itemChars,titleChars,titleLines,itemLines};
      });
      const titleRows=Math.max(1,...metrics.map((item)=>item.titleLines));
      const itemRowLines=Math.max(1,...metrics.flatMap((item)=>item.itemLines));
      const rowHeight=itemRowLines*12+12, itemsStart=84+titleRows*14;
      const rowCount=Math.max(1,...columns.map((column)=>column.items?.length||0));
      const bottom=itemsStart+rowCount*rowHeight+12, height=bottom+43;
      const body=columns.map((column,index)=>{
        const metricsForColumn=metrics[index], x=30+index*(cw+gap), w=cw-8, fill=index===1?"#f8f2df":"#edf4ed";
        const items=(column.items||[]).map((item,ind)=>{
          const lines=svgLines(item,metricsForColumn.itemChars), top=itemsStart+ind*rowHeight+(rowHeight-lines.length*12)/2+9;
          return `<circle cx="${x+15}" cy="${itemsStart+ind*rowHeight+rowHeight/2}" r="3" fill="${ind===0?orange:p}"/>${wrappedSvgText(x+w/2+8,top,item,metricsForColumn.itemChars,9.2,"#526967",500,lines.length,12)}`;
        }).join("");
        const titleY=43+26+(titleRows*12-12*metricsForColumn.titleLines)/2;
        return `<rect x="${x}" y="43" width="${w}" height="${bottom-43}" rx="10" fill="${fill}" stroke="#d5e1d7"/>${wrappedSvgText(x+w/2,titleY,column.title,metricsForColumn.titleChars,10.5,p,700,metricsForColumn.titleLines,12)}${items}`;
      }).join("");
      return svgWrap(figure.id, `${body}${figure.note?svgText(380,height-10,figure.note,10,muted):""}`, `0 0 760 ${height}`, figure.alt);
    }
    if (figure.template === "roadmap") {
      const cols=Math.min(3,Math.max(1,labels.length)), gap=18, cw=(704-gap*(cols-1))/cols, chars=Math.max(24,Math.floor((cw-34)/5.7));
      const maxLines=Math.max(1,...labels.map((label)=>svgLines(label,chars).length)), boxHeight=Math.max(58,22+maxLines*12+10), rowGap=20, rowStep=boxHeight+rowGap;
      const rows=Math.ceil(labels.length/cols), height=rows*rowStep+27;
      const points=labels.map((_,index)=>{const row=Math.floor(index/cols),pos=index%cols,col=row%2?cols-1-pos:pos;return{x:28+col*(cw+gap),y:24+row*rowStep,row,col}});
      const arrows=points.slice(0,-1).map((point,index)=>{const next=points[index+1],y=point.y+boxHeight/2;if(point.row===next.row){const forward=next.x>point.x;return `<path d="M${forward?point.x+cw+2:point.x-2} ${y} H${forward?next.x-3:next.x+cw+3}" fill="none" stroke="#98b2a2" stroke-width="2" marker-end="url(#arrow-${figure.id})"/>`;}const x=point.x+cw/2;return `<path d="M${x} ${point.y+boxHeight+2} V${next.y-4}" fill="none" stroke="#98b2a2" stroke-width="2" marker-end="url(#arrow-${figure.id})"/>`;}).join("");
      const boxes=labels.map((label,index)=>{const point=points[index],lines=svgLines(label,chars),textY=point.y+(boxHeight-lines.length*12)/2+9;return `<rect x="${point.x}" y="${point.y}" width="${cw}" height="${boxHeight}" rx="9" fill="${index===0?"#e7f0e8":"#fffefa"}" stroke="#d2dfd5"/><circle cx="${point.x+15}" cy="${point.y+15}" r="9" fill="${p}"/>${svgText(point.x+15,point.y+18,String(index+1),8,"white",700)}${wrappedSvgText(point.x+cw/2+8,textY,label,chars,9.2,p,600,maxLines,12)}`}).join("");
      const note=figure.note?svgText(380,height-6,figure.note,10,muted):"";
      return svgWrap(figure.id,`${arrows}${boxes}${note}`,`0 0 760 ${height}`,figure.alt);
    }
    if (figure.template === "cycle") {
      const count=labels.length, topX=[40,282,524], cardWidth=196, chars=30;
      const maxLines=Math.max(1,...labels.map((label)=>svgLines(label,chars).length)), cardHeight=Math.max(62,18+maxLines*12+12), topY=40, bottomY=topY+cardHeight+84;
      const bottomX=count===4?[282]:[404,160], height=bottomY+cardHeight+48, topMid=topY+cardHeight/2, bottomMid=bottomY+cardHeight/2;
      const positions=labels.map((_,index)=>index<3?{x:topX[index],y:topY,row:0}:{x:bottomX[index-3],y:bottomY,row:1});
      const edges=[];
      for(let index=0;index<Math.min(2,count-1);index++)edges.push(`<path d="M${positions[index].x+cardWidth+3} ${topMid} H${positions[index+1].x-4}" fill="none" stroke="#98b2a2" stroke-width="2" marker-end="url(#arrow-${figure.id})"/>`);
      if(count>3){const lastTop=positions[2],firstBottom=positions[3],end=firstBottom.x+cardWidth;edges.push(`<path d="M${lastTop.x+cardWidth+3} ${topMid} H744 Q754 ${topMid} 754 ${bottomMid} H${end+3}" fill="none" stroke="#98b2a2" stroke-width="2" marker-end="url(#arrow-${figure.id})"/>`);}
      if(count===5)edges.push(`<path d="M${positions[3].x-3} ${bottomMid} H${positions[4].x+cardWidth+4}" fill="none" stroke="#98b2a2" stroke-width="2" marker-end="url(#arrow-${figure.id})"/>`);
      if(count>3){const last=positions[count-1];edges.push(`<path d="M${last.x-3} ${bottomMid} C${last.x-70} ${bottomY+cardHeight+38} 18 ${bottomY+cardHeight+38} 18 ${bottomMid} V${topMid} Q18 ${topMid} 40 ${topMid}" fill="none" stroke="#98b2a2" stroke-width="2" marker-end="url(#arrow-${figure.id})"/>`);}
      const nodes=labels.map((label,index)=>{const pos=positions[index],lines=svgLines(label,chars),textY=pos.y+(cardHeight-lines.length*12)/2+9;return `<rect x="${pos.x}" y="${pos.y}" width="${cardWidth}" height="${cardHeight}" rx="9" fill="${index===0?"#e7f0e8":"#fffefa"}" stroke="#d2dfd5"/><circle cx="${pos.x+15}" cy="${pos.y+15}" r="9" fill="${p}"/>${svgText(pos.x+15,pos.y+18,String(index+1),8,"white",700)}${wrappedSvgText(pos.x+cardWidth/2+8,textY,label,chars,9.2,p,600,maxLines,12)}`}).join("");
      const feedback=figure.note||figure.center||"Review evidence and revise when checks disagree";
      const middleY=topY+cardHeight+28;
      const center=`<rect x="208" y="${middleY}" width="344" height="30" rx="15" fill="#edf4ed" stroke="#d5e1d7"/>${wrappedSvgText(380,middleY+19,feedback,54,9.2,"#526967",650,1,12)}`;
      return svgWrap(figure.id,`${edges.join("")}${center}${nodes}`,`0 0 760 ${height}`,figure.alt);
    }
    if (figure.id === "v1-c14-pathway") {
      const arrows = `<path d="M177 151 H218" fill="none" stroke="#78988a" stroke-width="2" marker-end="url(#arrow-${figure.id})"/><path d="M367 151 H405" fill="none" stroke="#78988a" stroke-width="2" marker-end="url(#arrow-${figure.id})"/><path d="M540 151 H560 V82 H587" fill="none" stroke="#78988a" stroke-width="2" marker-end="url(#arrow-${figure.id})"/><path d="M540 151 H560 V220 H587" fill="none" stroke="#78988a" stroke-width="2" marker-end="url(#arrow-${figure.id})"/>`;
      const boxData=[[42,123,135,56,"Input"],[222,123,145,56,"Intermediate A"],[409,123,131,56,"Branch point"],[590,53,137,58,"Product B"],[590,191,137,58,"Product C"]];
      const boxes=boxData.map(([x,y,w,h,label],index)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${index===2?"#f8f2df":"#edf4ed"}" stroke="#d2dfd5"/>${wrappedSvgText(x+w/2,y+h/2+4,label,20,10,p,650,2,12)}`).join("");
      const labelsAtEdges=`${svgText(198,137,"enzyme 1",8,muted)}${svgText(386,137,"enzyme 2",8,muted)}${svgText(572,70,"enzyme 3",8,muted,500,"end")}${svgText(572,248,"enzyme 4",8,muted,500,"end")}`;
      return svgWrap(figure.id,`${arrows}${boxes}${labelsAtEdges}`,"0 0 760 290",figure.alt);
    }
    if (figure.id === "v2-c14-graph-terms") {
      const coords=[[92,132],[260,132],[428,132],[260,232],[428,232],[638,188]], labels=["A","B","C","D","E","F"];
      const edges=`<rect x="42" y="56" width="438" height="218" rx="16" fill="#f8faf6" stroke="#b8ccc0" stroke-dasharray="5 5"/>${svgText(261,47,"Connected component",10,muted,600)}<line x1="118" y1="132" x2="234" y2="132" stroke="#245d58" stroke-width="4"/><line x1="286" y1="132" x2="402" y2="132" stroke="#9eb2a5" stroke-width="2"/><line x1="260" y1="158" x2="260" y2="206" stroke="#245d58" stroke-width="4"/><line x1="286" y1="232" x2="402" y2="232" stroke="#82958a" stroke-width="2" marker-end="url(#arrow-${figure.id})"/>${svgText(344,222,"weight 2",9,muted,500)}${svgText(260,76,"degree(B) = 3",10,"#245d58",650)}${svgText(638,230,"isolated node",9,muted,500)}`;
      const nodes=coords.map(([x,y],index)=>`<circle cx="${x}" cy="${y}" r="25" fill="${index===1?"#dcebe3":"#fffefa"}" stroke="${index===1?"#245d58":"#b8ccc0"}" stroke-width="${index===1?2:1.4}"/>${svgText(x,y+5,labels[index],13,p,700)}`).join("");
      return svgWrap(figure.id,`${edges}${nodes}`,"0 0 760 300",figure.alt);
    }
    if (figure.template === "sequence") {
      const a=String(figure.top||"").split(/\s+/).filter(Boolean), b=String(figure.bottom||"").split(/\s+/).filter(Boolean), max=Math.max(a.length,b.length), step=Math.min(75,620/max), left=(760-step*max)/2;
      let marks="";
      for(let i=0;i<max;i++){
        const x=left+(i+.5)*step, top=a[i]||"", bottom=b[i]||"", col=i%3===0?orange:p;
        marks+=`<line x1="${x}" y1="96" x2="${x}" y2="166" stroke="#a9bbb0" stroke-width="2"/><rect x="${x-step*.32}" y="79" width="${step*.64}" height="31" rx="5" fill="#e8f0e8" stroke="#ccdbcf"/><rect x="${x-step*.32}" y="152" width="${step*.64}" height="31" rx="5" fill="#f8f1dc" stroke="#e2d3ac"/>${svgText(x,99,top,11,col,700)}${svgText(x,172,bottom,11,col,700)}`;
      }
      return svgWrap(figure.id, `${svgText(380,43,"5′ → 3′",10,muted,600)}${marks}${svgText(380,220,figure.middle||"Complementary information",12,p,650)}${figure.note?svgText(380,255,figure.note,10,muted):""}`, "0 0 760 290", figure.alt);
    }
    if (figure.template === "network") {
      const cx=380,cy=145,count=labels.length,positions=count===5?[[110,48],[380,38],[650,48],[650,242],[110,242]]:labels.map((_,index)=>{const a=-Math.PI/2+index*2*Math.PI/count;return[380+Math.cos(a)*165,145+Math.sin(a)*105]});
      const spokes=positions.map(([x,y])=>`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#9db4a5" stroke-width="1.8"/>`).join("");
      const nodes=labels.map((label,index)=>{const [x,y]=positions[index],w=166,h=54,lines=svgLines(label,25),textY=y-(lines.length-1)*5.5+4;return `<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="10" fill="${index%2?"#edf4ed":"#faeee5"}" stroke="${index%2?"#d3e0d5":"#ebd1bf"}"/>${wrappedSvgText(x,textY,label,25,9,"#526967",600,3,11)}`}).join("");
      return svgWrap(figure.id, `${spokes}${nodes}<circle cx="${cx}" cy="${cy}" r="49" fill="#deece8" stroke="#acc9bc"/>${wrappedSvgText(cx,cy-3,figure.center||"Network",18,9,p,700,3,11)}`, "0 0 760 290", figure.alt);
    }
    if (figure.template === "curve") {
      if (figure.id === "v1-c10-distance-energy") {
        const path="M82 58 C96 62 100 216 158 226 C190 231 218 201 248 192 C306 176 360 186 432 196 C480 202 516 211 548 214";
        return svgWrap(figure.id,`<path d="M82 42 V238 H548" fill="none" stroke="#aab9ae"/><line x1="82" y1="205" x2="548" y2="205" stroke="#c5cfc8" stroke-dasharray="4 5"/><path d="${path}" fill="none" stroke="${p}" stroke-width="3.5"/><line x1="158" y1="205" x2="158" y2="228" stroke="${orange}" stroke-dasharray="4 4"/>${svgText(158,257,"preferred separation",9,orange,600)}${svgText(126,94,"repulsion",9,orange,600,"start")}${svgText(305,174,"attractive well",9,p,600)}${svgText(314,278,"Distance between atoms",10,muted)}<text x="22" y="137" transform="rotate(-90 22 137)" fill="${muted}" font-family="system-ui" font-size="10" text-anchor="middle">Interaction energy</text>${svgText(574,104,"qualitative",9,muted,500,"start")}${svgText(574,120,"schematic",9,muted,500,"start")}`,"0 0 760 290",figure.alt);
      }
      if (figure.id === "v1-c11-kinetics") {
        return svgWrap(figure.id,`<path d="M80 43 V224 H570" fill="none" stroke="#aab9ae"/><path d="M88 165 C172 165 208 52 330 52 C432 52 444 198 558 198" fill="none" stroke="#d77c4c" stroke-width="3"/><path d="M88 165 C174 165 216 112 330 112 C432 112 444 198 558 198" fill="none" stroke="#245d58" stroke-width="3"/><line x1="88" y1="165" x2="558" y2="165" stroke="#b8c6bb" stroke-dasharray="4 5"/><line x1="558" y1="198" x2="558" y2="165" stroke="#b8c6bb" stroke-dasharray="4 5"/>${svgText(190,79,"uncatalysed barrier",10,"#b85f39",650)}${svgText(323,136,"catalysed barrier",10,p,650)}${svgText(103,183,"Reactants",9,muted,500,"start")}${svgText(543,218,"Products",9,muted,500,"end")}${svgText(330,260,"Reaction progress",10,muted)}<text x="24" y="137" transform="rotate(-90 24 137)" fill="${muted}" font-family="system-ui" font-size="10" text-anchor="middle">Free energy</text>${svgText(530,91,"Same endpoints",9,muted,500,"end")}`,"0 0 760 290",figure.alt);
      }
      if (figure.id === "v2-c11-regression") {
        const points=[[128,183],[172,169],[221,174],[270,139],[315,151],[362,113],[407,122],[452,84],[494,100]],fit=(x)=>214-(x-90)*.29;
        const residuals=points.map(([x,y])=>`<line x1="${x}" y1="${y}" x2="${x}" y2="${fit(x)}" stroke="#d77c4c" stroke-width="1.4"/>`).join("");
        const dots=points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.2" fill="#245d58"/>`).join("");
        return svgWrap(figure.id,`<path d="M82 42 V224 H540" fill="none" stroke="#aab9ae"/><path d="M92 ${fit(92)} L520 ${fit(520)}" fill="none" stroke="#d77c4c" stroke-width="3"/>${residuals}${dots}${svgText(290,262,"Predictor x",10,muted)}<text x="23" y="136" transform="rotate(-90 23 136)" fill="${muted}" font-family="system-ui" font-size="10" text-anchor="middle">Response y</text>${svgText(552,87,"Fitted trend",9,"#b85f39",650,"start")}${svgText(552,105,"Vertical lines = residuals",9,muted,500,"start")}${svgText(552,231,"Illustrative data",9,muted,500,"start")}`,"0 0 760 290",figure.alt);
      }
      if (figure.id === "v2-c13-optimisation") {
        const path="M88 78 C140 85 154 165 203 177 C245 186 267 132 311 143 C350 154 365 218 416 209 C467 200 481 115 530 86";
        const iters=[[487,130],[450,179],[416,209]];
        const marks=iters.map(([x,y],index)=>`<circle cx="${x}" cy="${y}" r="5" fill="${index===iters.length-1?orange:p}"/>${index<iters.length-1?`<path d="M${x-5} ${y+8} L${iters[index+1][0]+7} ${iters[index+1][1]-7}" fill="none" stroke="#78988a" stroke-width="1.4" marker-end="url(#arrow-${figure.id})"/>`:""}`).join("");
        return svgWrap(figure.id,`<path d="M82 43 V224 H545" fill="none" stroke="#aab9ae"/><path d="${path}" fill="none" stroke="${p}" stroke-width="3.5"/>${marks}${svgText(416,232,"local minimum",9,orange,650)}${svgText(310,262,"Parameter value",10,muted)}<text x="23" y="136" transform="rotate(-90 23 136)" fill="${muted}" font-family="system-ui" font-size="10" text-anchor="middle">Objective loss</text>${svgText(552,98,"Iterates",9,muted,600,"start")}${svgText(552,115,"depend on start",9,muted,500,"start")}`,"0 0 760 290",figure.alt);
      }
      const x0=86,y0=203,w=450,h=145,points=[];
      for(let i=0;i<=80;i++){const t=i/80,x=x0+t*w,y=y0-((Math.sin(Math.PI*t)*.78)-.25*Math.exp(-Math.pow((t-.12)*8,2)))*h;points.push([x,y]);}
      return svgWrap(figure.id, `<path d="M${x0} 47 V${y0} H${x0+w}" fill="none" stroke="#aab9ae"/>${chartLine(points,p,3)}${svgText(x0+w/2,257,figure.xLabel||"Progress",10,muted)}<text x="24" y="128" transform="rotate(-90 24 128)" fill="${muted}" font-family="system-ui" font-size="10" text-anchor="middle">${esc(figure.yLabel||"Energy")}</text>${svgText(565,105,figure.curveLabel||figure.title,11,orange,650,"start")}${svgText(565,129,"Qualitative schematic",9,muted,400,"start")}`, "0 0 760 290", figure.alt);
    }
    return "";
  }
  function drawFigure(id) {
    const lessonFigure = D.figures.find((item) => item.id === id && item.template);
    if (lessonFigure) return drawLessonFigure(lessonFigure);
    const p = "#245d58", lime = "#c8e881", orange = "#d77c4c", muted = "#91a49a", pale = "#edf4ed";
    if (id === "central-dogma") {
      const paths=`<path d="M225 124 C252 72 287 72 315 124" fill="none" stroke="#86a798" stroke-width="2.4" marker-end="url(#arrow-${id})"/><path d="M445 148 H535" fill="none" stroke="#86a798" stroke-width="2.4" marker-end="url(#arrow-${id})"/><path d="M126 176 C78 231 238 238 194 176" fill="none" stroke="#86a798" stroke-width="2.2" marker-end="url(#arrow-${id})"/><path d="M350 176 C302 231 462 238 410 176" fill="none" stroke="#c0a36c" stroke-width="2" stroke-dasharray="5 5" marker-end="url(#arrow-${id})"/><path d="M320 176 C294 216 246 216 220 176" fill="none" stroke="#c0a36c" stroke-width="2" stroke-dasharray="5 5" marker-end="url(#arrow-${id})"/>`;
      const boxes=`<rect x="90" y="108" width="135" height="68" rx="13" fill="#e4efe7" stroke="#a5c2b2"/><rect x="315" y="108" width="130" height="68" rx="13" fill="#f7f0dc" stroke="#dcc88d"/><rect x="535" y="108" width="140" height="68" rx="13" fill="#fae8df" stroke="#e4b39a"/>`;
      const labels=`${svgText(157,151,"DNA",23,p,700)}${svgText(380,151,"RNA",23,"#856432",700)}${svgText(605,151,"Protein",21,"#9f5734",700)}${svgText(270,70,"transcription",10,muted)}${svgText(490,137,"translation",10,muted)}${svgText(160,264,"DNA replication",9,muted)}${svgText(270,211,"reverse transcription",9,"#a7823d")}${svgText(380,264,"RNA replication",9,"#a7823d")}`;
      return svgWrap(id,`${boxes}${paths}${labels}`,"0 0 760 290","DNA replicates; DNA is transcribed to RNA and RNA translated to protein. Dashed arrows show reverse transcription and RNA replication.");
    }
    if (id === "bh-fdr") {
      const left = 77, top = 33, width = 420, height = 203;
      const bottom = top+height, bhEnd = bottom-.05*height, bonfY = bottom-.005*height, rawY = bottom-.05*height;
      const points = [.001,.008,.012,.026,.041,.049,.2,.35,.62,.91].map((v,i)=>[left+(i+1)*width/10,top+height-v*height]);
      const dots = points.map((pt,i)=>`<circle cx="${pt[0]}" cy="${pt[1]}" r="5" fill="${i<3?orange:p}"/>`).join("");
      return svgWrap(id, `<path d="M${left} ${bottom} V${top} M${left} ${bottom} H${left+width}" fill="none" stroke="#aebdb2"/><path d="M${left} ${bottom} L${left+width} ${bhEnd}" fill="none" stroke="${p}" stroke-width="3"/><path d="M${left} ${bonfY} H${left+width}" fill="none" stroke="#c49e54" stroke-width="1.5" stroke-dasharray="5 5"/><path d="M${left} ${rawY} H${left+width}" fill="none" stroke="#9ba9a0" stroke-width="1.2" stroke-dasharray="2 4"/>${dots}${svgText(280,270,"Rank of sorted p-value",11,muted)}<text x="25" y="140" transform="rotate(-90 25 140)" fill="${muted}" font-family="system-ui" font-size="11" text-anchor="middle">p-value</text>${svgText(540,70,"BH threshold (i/m)q",11,p,700,"start")}${svgText(540,99,"p = 0.05 (unadjusted)",9,muted,500,"start")}${svgText(540,124,"Bonferroni p = 0.005",9,"#9a783b",500,"start")}${svgText(540,161,"Largest passing rank k = 3",10,muted,400,"start")}${svgText(540,185,"Reject ranks 1–3",11,orange,700,"start")}${svgText(540,222,"Illustrative values",10,muted,400,"start")}`);
    }
    if (id === "nw-matrix") {
      const a="GATTACA", b="GCATGCG", m=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
      for(let i=0;i<=a.length;i++)m[i][0]=-i; for(let j=0;j<=b.length;j++)m[0][j]=-j;
      for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)m[i][j]=Math.max(m[i-1][j-1]+(a[i-1]===b[j-1]?1:-1),m[i-1][j]-1,m[i][j-1]-1);
      let i=a.length,j=b.length, path=new Set(); while(i>0||j>0){path.add(`${i},${j}`);if(i&&j&&m[i][j]===m[i-1][j-1]+(a[i-1]===b[j-1]?1:-1)){i--;j--;}else if(i&&m[i][j]===m[i-1][j]-1)i--;else j--; } path.add("0,0");
      const x0=153,y0=55,sz=30; let cells="";
      for(let r=0;r<=a.length;r++)for(let c=0;c<=b.length;c++){const x=x0+c*sz,y=y0+r*sz,hl=path.has(`${r},${c}`);cells+=`<rect x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${hl?"#d8eda5":"#fffefa"}" stroke="#dce4dc"/><text x="${x+sz/2}" y="${y+20}" fill="#35544a" font-family="monospace" font-size="11" text-anchor="middle">${m[r][c]}</text>`;}
      const labels=Array.from(b).map((letter,col)=>svgText(x0+(col+1)*sz+15,y0-8,letter,11,p,700)).join("")+Array.from(a).map((letter,row)=>svgText(x0-15,y0+(row+1)*sz+20,letter,11,p,700)).join("");
      return svgWrap(id, `${labels}${cells}${svgText(470,118,"Global alignment",13,p,700,"start")}${svgText(470,151,"G-ATTACA",16,"#385c52",600,"start")}${svgText(470,180,"GCA-TGCG",16,"#385c52",600,"start")}${svgText(470,222,`Final score: ${m[a.length][b.length]}`,12,orange,700,"start")}${svgText(470,247,"Traceback path highlighted",10,muted,400,"start")}`, "0 0 760 290", "Needleman-Wunsch scoring matrix with traceback path");
    }
    if (id === "rama") {
      return svgWrap(id, `<rect x="150" y="27" width="430" height="220" fill="white" stroke="#9daf9f"/><ellipse cx="285" cy="86" rx="59" ry="31" fill="#dcecc7"/><ellipse cx="442" cy="183" rx="43" ry="35" fill="#dcecc7"/><ellipse cx="526" cy="83" rx="28" ry="24" fill="#f4e8c9"/>${svgText(285,80,"β-sheet",12,p,700)}${svgText(442,187,"right-handed",9,p,700)}${svgText(442,200,"α-helix",9,p,700)}${svgText(526,80,"left α",9,"#9a7234",700)}<circle cx="205" cy="205" r="5" fill="${orange}"/>${svgText(204,225,"outlier",9,orange)}${svgText(365,276,"Φ (phi), degrees",11,muted)}<text x="35" y="143" transform="rotate(-90 35 143)" fill="${muted}" font-family="system-ui" font-size="11" text-anchor="middle">Ψ (psi), degrees</text>${[-180,-90,0,90,180].map((n,i)=>svgText(150+i*107.5,264,String(n),9,muted)).join("")}${[-180,-90,0,90,180].map((n,i)=>svgText(124,250-i*55,String(n),9,muted,500,"end")).join("")}`);
    }
    if (id === "docking-taxonomy") {
      const cols=[{t:"A · MOLECULAR SYSTEM",items:["Protein–ligand","Protein–protein","Protein–nucleic acid","Host–pathogen"]},{t:"B · FLEXIBILITY",items:["Rigid receptor","Flexible receptor","Ensemble docking","Induced fit"]},{t:"C · SITE STRATEGY",items:["Known pocket","Blind search","Allosteric site","Cryptic pocket"]},{t:"D · SPECIAL CASE",items:["Covalent / metal","Membrane / lipid","Macrocycle","Fragment"]}];
      const body=cols.map((col,idx)=>{const x=23+idx*185;return `<rect x="${x}" y="44" width="169" height="207" rx="10" fill="${idx===1?"#f8f2df":"#eef4ed"}" stroke="#d4e1d4"/>${svgText(x+84,70,col.t,9,p,750)}${col.items.map((item,i)=>`<rect x="${x+13}" y="88" width="143" height="31" rx="6" fill="white" stroke="#e1e7df"/>${svgText(x+84,108,item,10,i===0?"#285d53":"#536d61",600)}`).join("")}`}).join("");
      return svgWrap(id, `${svgText(380,27,"MOLECULAR DOCKING",13,p,750)}${body}${svgText(380,277,"Describe a study along all four axes",10,muted)}`);
    }
    if (id === "docking-workflow" || id === "md-pipeline") {
      const steps=id==="md-pipeline"?["Clean structure","Build topology","Define box","Add water","Add ions","Minimise energy","Equilibrate NVT","Equilibrate NPT","Production MD","Analyse trajectory"]:["Define question","Select target","Check structure","Prepare receptor","Prepare ligand","Define search box","Run docking","Inspect poses","Validate","Analyse contacts","Judge reliability","Document & archive"];
      const cols=id==="md-pipeline"?5:4, rows=Math.ceil(steps.length/cols), cw=710/cols, rh=190/rows;
      const positions=steps.map((_,index)=>{const row=Math.floor(index/cols),pos=index%cols,col=row%2?cols-1-pos:pos;return{x:25+col*cw,y:45+row*rh,row,col,width:cw-12,height:rh-15};});
      const arrows=positions.slice(0,-1).map((point,index)=>{const next=positions[index+1];if(point.row===next.row){const forward=next.x>point.x;return `<path d="M${forward?point.x+point.width+2:point.x-2} ${point.y+point.height/2} H${forward?next.x-3:next.x+next.width+3}" fill="none" stroke="#78988a" stroke-width="2" marker-end="url(#arrow-${id})"/>`;}const x=point.x+point.width/2;return `<path d="M${x} ${point.y+point.height+2} V${next.y-4}" fill="none" stroke="#78988a" stroke-width="2" marker-end="url(#arrow-${id})"/>`;}).join("");
      const body=steps.map((step,index)=>{const {x,y,width,height}=positions[index], n=index+1;return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="8" fill="${[2,8,10].includes(index)&&id!=="md-pipeline"?"#f8e9df":"#edf4ed"}" stroke="${[2,8,10].includes(index)&&id!=="md-pipeline"?"#e4b69c":"#d1dfd5"}"/><circle cx="${x+18}" cy="${y+17}" r="10" fill="${p}"/>${svgText(x+18,y+21,String(n),9,"white",700)}${svgText(x+width/2,y+42,step,10,"#31584e",600)}`}).join("");
      return svgWrap(id, `${arrows}${body}${svgText(380,277,id==="md-pipeline"?"Each stage creates input for the next one":"Quality gates: structure · validation · independent review",10,muted)}`);
    }
    if (id === "search-box") {
      const panels=[{x:25,label:"Too small",w:72},{x:270,label:"Pocket + margin",w:130},{x:515,label:"Oversized",w:202}];
      const body=panels.map((panel,idx)=>{const px=panel.x;const boxX=px+(215-panel.w)/2;return `<rect x="${px}" y="46" width="215" height="182" rx="9" fill="#f5f7f1" stroke="#e0e7dd"/>${svgText(px+107,70,panel.label,12,p,650)}<path d="M${px+61} 156 Q${px+80} 101 ${px+135} 128 Q${px+159} 161 ${px+125} 190 Q${px+78} 205 ${px+61} 156Z" fill="#d6ded7" stroke="#aab8ad"/><rect x="${boxX}" y="91" width="${panel.w}" height="112" fill="none" stroke="${idx===1?p:orange}" stroke-width="2" stroke-dasharray="6 4"/><path d="M${px+98} 145 l13 -8 13 8 -13 8z" fill="#5289a3" stroke="white" stroke-width="2"/>${svgText(px+107,249,idx===0?"Pocket boundary truncated":idx===1?"Starting point":"Search effort diluted",10,idx===1?p:"#a35f3a")}`}).join("");
      return svgWrap(id, body);
    }
    if (id === "rmsd") {
      const cx=190,cy=145,r=66, offsets=[[3,-3],[12,7],[4,14],[-8,7],[-5,-8],[5,-13]];
      const base=Array.from({length:6},(_,i)=>[cx+Math.cos((i/6)*Math.PI*2-Math.PI/2)*r,cy+Math.sin((i/6)*Math.PI*2-Math.PI/2)*r]);
      const other=base.map(([x,y],i)=>[x+offsets[i][0],y+offsets[i][1]]);
      const links=base.map(([x,y],i)=>`<line x1="${x}" y1="${y}" x2="${other[i][0]}" y2="${other[i][1]}" stroke="#9caa9f" stroke-dasharray="3 3"/>`).join("");
      const ring=(pts,color,dash)=>`<polygon points="${pts.map(pt=>pt.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="3" ${dash?`stroke-dasharray="6 4"`:""}/>${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="${color}"/>`).join("")}`;
      return svgWrap(id, `${links}${ring(base,p,false)}${ring(other,orange,true)}${svgText(190,36,"Same receptor coordinate frame",12,p,700)}<line x1="400" y1="68" x2="400" y2="225" stroke="#e0e7df"/>${svgText(445,105,"RMSD = √[ Σ dᵢ² / N ]",18,p,650,"start")}${svgText(445,143,"Match corresponding atoms",11,muted,400,"start")}${svgText(445,165,"Do not re-fit the poses",11,muted,400,"start")}${svgText(445,208,"● experimental   ● docked",10,"#6b7e74",500,"start")}`);
    }
    if (id === "roc") {
      const x0=70,y0=236,w=285,h=185; const ranks=[1,3,6,12], n=20;
      let points=[[x0,y0]], x=x0,y=y0,tp=0,fp=0; for(let rank=1;rank<=n;rank++){if(ranks.includes(rank)){tp++;y=y0-h*tp/ranks.length;}else{fp++;x=x0+w*fp/(n-ranks.length);}points.push([x,y]);}
      const dots=Array.from({length:n},(_,i)=>`<rect x="${410+(i%10)*29}" y="${65+Math.floor(i/10)*50}" width="22" height="28" rx="3" fill="${ranks.includes(i+1)?"#95c66d":"#e9eee7"}" stroke="white"/>`).join("");
      return svgWrap(id, `<path d="M${x0} ${y0-h} V${y0} H${x0+w}" stroke="#b4c0b7" fill="none"/><path d="M${x0} ${y0} L${x0+w} ${y0-h}" stroke="#b4c0b7" stroke-dasharray="4 4"/>${chartLine(points,p,3)}${svgText(212,269,"False-positive rate",10,muted)}<text x="24" y="142" transform="rotate(-90 24 142)" fill="${muted}" font-family="system-ui" font-size="10" text-anchor="middle">True-positive rate</text>${svgText(212,34,"ROC · AUC 0.8125",12,p,700)}${svgText(554,37,"Ranked compounds",12,p,700)}${dots}${svgText(555,193,"4 actives · top 20%",11,muted)}${svgText(555,217,"EF₂₀ = 2.5",12,orange,700)}`);
    }
    if (id === "interaction2d") {
      const cx=382,cy=148; const residues=[[165,74,"ASP 25"],[282,48,"ILE 50"],[476,53,"GLY 27"],[581,119,"ASP 124"],[530,218,"ILE 50'"],[326,239,"GLY 27'"],[186,203,"WAT 301"]];
      const lines=residues.map(([x,y],i)=>`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${i%3===0?orange:"#98aa9f"}" stroke-width="${i%3===0?2:1.5}" ${i%3===1?'stroke-dasharray="4 4"':''}/>`).join("");
      const nodes=residues.map(([x,y,label],i)=>`<circle cx="${x}" cy="${y}" r="31" fill="${i%3===0?"#f8ece3":"#edf3ec"}" stroke="${i%3===0?"#e4c3ad":"#d2ded4"}"/>${svgText(x,y+4,label,9,i%3===0?"#965b3a":p,650)}`).join("");
      const legend=`<line x1="634" y1="72" x2="659" y2="72" stroke="${orange}" stroke-width="2"/>${svgText(665,75,"Polar / H-bond",8,muted,500,"start")}<line x1="634" y1="98" x2="659" y2="98" stroke="#98aa9f" stroke-width="1.5" stroke-dasharray="4 4"/>${svgText(665,101,"Hydrophobic",8,muted,500,"start")}<line x1="634" y1="124" x2="659" y2="124" stroke="#98aa9f" stroke-width="1.5"/>${svgText(665,127,"Other contact",8,muted,500,"start")}`;
      return svgWrap(id, `${lines}${nodes}${legend}<polygon points="${cx},${cy-41} ${cx+39},${cy-20} ${cx+39},${cy+20} ${cx},${cy+41} ${cx-39},${cy+20} ${cx-39},${cy-20}" fill="#dfeef0" stroke="#8eb7b6" stroke-width="2"/>${svgText(cx,cy+4,"LIGAND",10,"#356c70",750)}${svgText(382,283,"Conceptual example · residue labels are placeholders",10,muted)}`);
    }
    if (id === "md-plots") {
      const leftPts=[],rightPts=[];
      for(let i=0;i<40;i++){const x=78+i*7;const rise=1-Math.exp(-i/6);leftPts.push([x,184-rise*94+Math.sin(i*1.9)*5]);}
      for(let i=0;i<38;i++){const x=414+i*7;const peak=Math.max(0,32-Math.abs(i-18)*4)+Math.max(0,18-Math.abs(i-3)*4)+Math.max(0,18-Math.abs(i-35)*4);rightPts.push([x,195-peak-Math.sin(i*2.7)*4]);}
      return svgWrap(id, `<path d="M65 54 V216 H360 M402 54 V216 H694" stroke="#bac6bc" fill="none"/>${chartLine(leftPts,p,2.5)}${chartLine(rightPts,orange,2.5)}${svgText(214,38,"Backbone RMSD",12,p,650)}${svgText(547,38,"Per-residue RMSF",12,p,650)}${svgText(214,249,"Time",10,muted)}${svgText(547,249,"Residue number",10,muted)}${svgText(37,140,"nm",9,muted)}${svgText(393,140,"nm",9,muted)}${svgText(380,282,"Synthetic teaching curves · not experimental data",10,muted)}`);
    }
    if (id === "lj-curve") {
      const x0=85,y0=180,w=360,h=120,pts=[];
      for(let k=0;k<=100;k++){const r=.82+k/100*2.5;let v=4*((1/r)**12-(1/r)**6);v=Math.max(-1.4,Math.min(4,v));pts.push([x0+(r-.82)/2.5*w,y0-v*45]);}
      const sigmaX=x0+w*(1-.82)/2.5, minimumX=x0+w*(Math.pow(2,1/6)-.82)/2.5;
      return svgWrap(id, `<path d="M${x0} 28 V${y0} H${x0+w}" stroke="#adbab0" fill="none"/>${chartLine(pts,p,3)}<line x1="${sigmaX}" y1="${y0}" x2="${sigmaX}" y2="${y0+9}" stroke="${orange}" stroke-dasharray="3 3"/>${svgText(sigmaX,y0+25,"σ",12,orange,700)}<line x1="${minimumX}" y1="${y0+45}" x2="${minimumX}" y2="${y0+65}" stroke="#78988a" stroke-dasharray="3 3"/>${svgText(minimumX,y0+80,"2¹⁄⁶σ",10,muted)}${svgText(590,87,"V(r)",16,p,700)}${svgText(590,111,"Repulsion",10,orange,600)}${svgText(590,136,"Attraction",10,p,600)}${svgText(270,271,"Interatomic distance, r",11,muted)}${svgText(70,70,"Potential energy",10,muted,500,"start")}`);
    }
    return "";
  }
  function figurePanel(id, figureNumber = 1) {
    const figure = D.figures.find((item) => item.id === id);
    if (!figure) return `<div class="outline-note">Figure placeholder “${esc(id)}” is listed in the source chapter.</div>`;
    const note = /\[@[\w-]+\]|https?:|computed|synthetic|teaching data|not to scale|placeholder/i.test(figure.source || "") ? `<p class="figure-source">Figure note: ${esc(figure.source)}</p>` : "";
    return `<figure class="card figure-card figure-panel"><figcaption><span class="figure-number">FIGURE ${figureNumber}</span><span class="figure-title">${esc(figure.title)}</span></figcaption>${drawFigure(id)}<p class="figure-caption">${inlineMarkdown(figure.caption)}</p>${note}</figure>`;
  }
  function shotCard(id) {
    const shot = D.SHOTS[id];
    if (!shot) return `<div class="outline-note">Screenshot capture specification “${esc(id)}” is not in the register.</div>`;
    return `<aside class="shot-card figure-panel"><div class="shot-head"><div><div class="eyebrow">Real screenshot capture specification</div><h3>${esc(shot.title)}</h3></div>${chip(esc(shot.os), "gold")}</div><p class="small muted"><strong>${esc(shot.software)}</strong> · ${esc(shot.versionNote)}</p><div class="small"><strong>Capture steps</strong><ol>${shot.steps.map((step) => `<li>${esc(step)}</li>`).join("")}</ol><strong>Callouts</strong><ul>${shot.callouts.map((callout) => `<li>${esc(callout)}</li>`).join("")}</ul></div><div class="shot-success"><strong>Successful capture:</strong> ${esc(shot.success)}</div></aside>`;
  }

  function chapterPage(slug) {
    const hit = chapterBySlug(slug);
    if (!hit) return notFoundPage();
    const { volume, no, title, level } = hit;
    const markdown = D.content[slug];
    const meta = D.WRITTEN[slug];
    const index = volume.chapters.findIndex((chapter) => chapter.slug === slug);
    const previous = volume.chapters[index - 1];
    const next = volume.chapters[index + 1];
    const status = markdown ? "Written in full" : "Outline only — not yet written";
    let body;
    let toc = [];
    if (markdown) {
      toc = [...markdown.matchAll(/^#{1,4}\s+(.+)$/gm)].map((match) => ({ text: match[1].replace(/\s+#+\s*$/, ""), id: slugify(match[1]) }));
      body = `<div class="reader-layout"><aside class="card toc-card"><h3>In this chapter</h3><ul>${toc.map((item) => `<li><a href="#${attr(chapterSectionPath(slug, item.id))}">${esc(item.text)}</a></li>`).join("")}<li><a href="#chapter-export" id="download-chapter-toc">Download this lesson</a></li></ul>${meta ? `<div class="outline-note" style="margin-top:14px"><strong>Known gaps</strong><br>${esc(meta.gaps)}</div>` : ""}</aside><div class="reader-content"><article class="card chapter-article markdown">${renderMarkdown(markdown)}</article><div class="chapter-ends">${previous ? `<a href="#${chapterPath(previous.slug)}">← ${previous.no}. ${esc(previous.title)}</a>` : "<span></span>"}${next ? `<a href="#${chapterPath(next.slug)}">${next.no}. ${esc(next.title)} →</a>` : "<span></span>"}</div></div></div>`;
    } else {
      const writtenNearby = volume.chapters.filter((chapter) => D.content[chapter.slug]).map((chapter) => `<li><a href="#${chapterPath(chapter.slug)}">${chapter.no}. ${esc(chapter.title)}</a></li>`).join("");
      body = `<div class="grid grid-2"><div class="outline-note"><strong>This chapter is in the master outline and has not been written yet.</strong><br>Its coverage status is “Not yet covered”. When written, the chapter follows the complete structure below.</div><section class="card card-pad"><div class="eyebrow">Volume scope</div><ul class="scope-list">${volume.scope.map((scope) => `<li>${esc(scope)}</li>`).join("")}</ul></section></div><section class="section"><div class="card card-pad"><div class="eyebrow">Mandatory chapter template · ${D.CHAPTER_TEMPLATE.length} elements</div><ol class="toc-columns">${D.CHAPTER_TEMPLATE.map((part) => `<li>${esc(part)}</li>`).join("")}</ol></div></section>${writtenNearby ? `<section class="section"><h2>Full manuscripts in this volume</h2><ul>${writtenNearby}</ul></section>` : ""}`;
    }
    return `<div class="crumbs"><a href="#/">Home</a> / <a href="#${volPath(volume.no)}">Volume ${esc(volume.roman)}</a> / Chapter ${no}</div>
      <div class="eyebrow">Volume ${esc(volume.roman)} · Chapter ${no} · ${markdown ? `${numberWords(markdown).toLocaleString()} words` : "Master outline"}</div><h1>${esc(title)}</h1>
      <div class="reader-meta">${chip(`Level ${level}: ${esc(D.LEVELS[level - 1]?.name || "")}`, "teal")}${chip(status, markdown ? "teal" : "gold")}${meta ? chip(esc(meta.status.replace(/_/g, " ")), "") : ""}${markdown ? `<span class="push"></span><a class="button secondary small-button" href="#chapter-export" id="download-chapter">Download Markdown</a><button class="button secondary small-button" data-action="print">Print / PDF</button>` : ""}</div>${body}${markdown ? `<span id="chapter-export" hidden></span>` : ""}`;
  }

  function baseCoverage() {
    const local = readLocal("coverage", {});
    return allChapters().map((chapter) => {
      const meta = D.WRITTEN[chapter.slug] || {};
      return {
        ...chapter,
        status: local[chapter.slug]?.status || meta.status || "not_started",
        subtopics: meta.subtopics || "",
        practical: local[chapter.slug]?.practical ?? Boolean(meta.practical),
        figures: local[chapter.slug]?.figures ?? Boolean(meta.figures),
        refsVerified: local[chapter.slug]?.refsVerified ?? false,
        exercises: local[chapter.slug]?.exercises ?? Boolean(meta.exercises),
        qc: local[chapter.slug]?.qc ?? Boolean(meta.qc),
        gaps: meta.gaps || (D.content[chapter.slug] ? "Independent review and chapter-specific follow-up remain." : "Not written yet. See the chapter outline and required template."),
      };
    });
  }
  function statusOptions(selected) {
    return STATUSES.map(([value, label]) => `<option value="${value}" ${selected === value ? "selected" : ""}>${esc(label)}</option>`).join("");
  }
  function coverageRows() {
    const rows = baseCoverage();
    const volume = document.getElementById("coverage-volume")?.value || "all";
    const status = document.getElementById("coverage-status")?.value || "all";
    const query = (document.getElementById("coverage-query")?.value || "").trim().toLowerCase();
    const shown = rows.filter((row) => (volume === "all" || row.volume.no === Number(volume)) && (status === "all" || row.status === status) && (!query || `${row.title} ${row.subtopics} ${row.gaps} ${row.volume.title}`.toLowerCase().includes(query)));
    const body = document.getElementById("coverage-body");
    const count = document.getElementById("coverage-match-count");
    if (!body || !count) return;
    count.textContent = `${shown.length} of ${rows.length} chapters`;
    body.innerHTML = shown.map((row) => `<tr><td><a class="mono" href="#${chapterPath(row.slug)}">${esc(row.volume.roman)}.${row.no}</a></td><td><a href="#${chapterPath(row.slug)}">${esc(row.title)}</a><div class="mono-label">Level ${row.level}</div></td><td>${esc(row.subtopics || "—")}</td><td><select class="register-status" data-cov-status="${attr(row.slug)}" aria-label="Status for ${attr(row.title)}">${statusOptions(row.status)}</select></td>${[["practical","P"],["figures","F"],["refsVerified","R"],["exercises","E"],["qc","Q"]].map(([key,label]) => `<td><button class="flag-button ${row[key] ? "on" : ""}" data-cov-flag="${attr(row.slug)}" data-flag="${key}" aria-label="${row[key] ? "Completed" : "Not completed"}: ${label}">${row[key] ? "✓" : "○"}</button></td>`).join("")}<td>${esc(row.gaps)}</td></tr>`).join("");
    const counts = Object.fromEntries(STATUSES.map(([key]) => [key, rows.filter((row) => row.status === key).length]));
    const chips = document.getElementById("coverage-counts");
    if (chips) chips.innerHTML = STATUSES.map(([key,label]) => `<span class="status-chip">${esc(label)}<strong>${counts[key]}</strong></span>`).join("");
  }
  function coveragePage() {
    const volumeOptions = D.VOLUMES.map((volume) => `<option value="${volume.no}">Volume ${esc(volume.roman)}</option>`).join("");
    return `${pageHeading("A working register", "Topic coverage", "Every chapter in the master outline has a row. Edit progress and check flags on this computer; changes are stored only in this browser.")}
      <div id="coverage-counts" class="coverage-counts"></div>
      <div class="filter-bar"><select class="filter-select" id="coverage-volume"><option value="all">All volumes</option>${volumeOptions}</select><select class="filter-select" id="coverage-status"><option value="all">All statuses</option>${STATUSES.map(([value,label]) => `<option value="${value}">${esc(label)}</option>`).join("")}</select><input class="filter-input" id="coverage-query" placeholder="Filter by topic, subtopic or gap…"><span class="count-note" id="coverage-match-count"></span><span style="flex:1"></span><button class="button secondary small-button" data-action="export-coverage">Download CSV</button></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Vol.Ch</th><th>Topic</th><th>Subtopics covered</th><th>Status</th><th title="Practical">P</th><th title="Figures">F</th><th title="References">R</th><th title="Exercises">E</th><th title="Quality control">Q</th><th>Remaining gaps</th></tr></thead><tbody id="coverage-body"></tbody></table></div><p class="muted small" style="margin-top:10px">P = practical tutorial · F = figures · R = references verified · E = exercises · Q = quality control. The source project’s known gap notes are kept intact.</p>`;
  }

  function glossaryPage(query = "") {
    const q = query.toLowerCase();
    const entries = D.GLOSSARY.filter((item) => !q || `${item.term} ${item.abbr || ""} ${item.def}`.toLowerCase().includes(q));
    return `${pageHeading("Reference", `The glossary <span class="mono-label">${D.GLOSSARY.length} TERMS</span>`, "Key ideas and abbreviations used throughout the atlas.")}
      <div class="filter-bar"><input id="glossary-query" class="filter-input" value="${attr(query)}" placeholder="Search terms and definitions…"><span class="count-note">${entries.length} terms shown</span></div>
      <div class="glossary-list">${entries.length ? entries.map((item) => `<article class="card glossary-item"><div class="glossary-term">${esc(item.term)}${item.abbr ? `<small>${esc(item.abbr)}</small>` : ""}</div><p>${esc(item.def)}</p></article>`).join("") : `<div class="empty-state">No glossary terms match that search.</div>`}</div>`;
  }

  function directoryPage(query = "", kind = "all") {
    const q = query.toLowerCase();
    const entries = D.DIRECTORY.filter((item) => (kind === "all" || item.kind === kind) && (!q || `${item.name} ${item.kind} ${item.area} ${item.access} ${item.note}`.toLowerCase().includes(q)));
    const kinds = [...new Set(D.DIRECTORY.map((item) => item.kind))];
    return `${pageHeading("Reference", `Software & database directory <span class="mono-label">${D.DIRECTORY.length} ENTRIES</span>`, "A practical index of software, databases and web servers referenced across the volume plan. Access categories are copied from the source register; always check current licence terms.")}
      <div class="filter-bar"><input id="directory-query" class="filter-input" value="${attr(query)}" placeholder="Search name, area or access…"><select id="directory-kind" class="filter-select"><option value="all">All entry types</option>${kinds.map((value) => `<option value="${value}" ${kind === value ? "selected" : ""}>${esc(value)}</option>`).join("")}</select><span class="count-note">${entries.length} of ${D.DIRECTORY.length}</span></div>
      <div class="grid grid-3">${entries.map((item) => `<article class="card directory-card"><div class="directory-card-head"><div><span class="mono-label">${esc(item.area)}</span><h3>${esc(item.name)}</h3></div>${chip(esc(item.kind), item.kind === "database" ? "teal" : "")}</div><p>${esc(item.note)}</p><div class="small muted" style="margin-top:9px">${esc(item.access)}</div><a href="${attr(item.url)}" target="_blank" rel="noopener noreferrer">Open official resource ↗</a></article>`).join("")}</div>`;
  }
  function vancouver(source) {
    const tail = source.doi ? ` doi:${source.doi}` : source.url ? ` Available from: ${source.url}` : "";
    const location = source.vol ? `;${source.vol}${source.pages ? `:${source.pages}` : ""}` : "";
    return `${source.authors}. ${source.title}. ${source.journal || ""}. ${source.year}${location}.${tail}`.replace(" .", ".");
  }
  function sourcesPage(query = "") {
    const q = query.trim().toLowerCase();
    const sources = D.SOURCES.filter((source) => !q || `${source.id} ${source.authors} ${source.title} ${source.journal || ""} ${source.kind} ${source.doi || ""}`.toLowerCase().includes(q));
    const order = ["software", "benchmark", "database", "review", "guideline", "primary"];
    const groups = order.map((kind) => [kind, sources.filter((source) => source.kind === kind)]).filter(([, list]) => list.length);
    return `${pageHeading("Research register · phase 2", `Source register <span class="mono-label">${D.SOURCES.length} REFERENCES</span>`, `The source records were resolved against Crossref on ${D.RESEARCH_CUTOFF}; bibliographic fields were compared with the entries. A matching DOI confirms that a citation exists, not that it supports a specific claim.`)}
      <div class="filter-bar"><input id="sources-query" class="filter-input" value="${attr(query)}" placeholder="Find a source by ID, title, author or DOI…"><span class="count-note">${sources.length} references shown</span><button class="button secondary small-button" data-action="export-sources">Download references</button></div>
      <section class="section" style="margin-top:25px">${sectionHead("Software versions checked", `Checked ${esc(D.RESEARCH_CUTOFF)} · versions can change after the recorded date.`)}<div class="table-wrap"><table class="data-table version-table"><thead><tr><th>Software</th><th>Version</th><th>Checked</th><th>Note</th></tr></thead><tbody>${D.SOFTWARE_VERSIONS.map((item) => `<tr><td>${esc(item.name)}</td><td>${esc(item.version)}</td><td>${esc(item.checked)}</td><td>${esc(item.note)}</td></tr>`).join("")}</tbody></table></div></section>
      ${groups.length ? groups.map(([kind,list]) => `<section class="source-group"><h3>${esc(kind)} references <span class="mono-label">(${list.length})</span></h3><div class="card source-list">${list.map((source) => `<div class="reference-item"><span class="reference-id">${esc(source.id)}</span>${esc(vancouver(source))}${source.doi ? ` <a href="https://doi.org/${attr(source.doi)}" target="_blank" rel="noopener noreferrer">DOI ↗</a>` : ""}<span class="check-mark">✓ resolved</span></div>`).join("")}</div></section>`).join("") : `<div class="empty-state">No sources match that search.</div>`}`;
  }

  function printBookPage() {
    bookMode = true;
    const volumeCard = (volume) => {
      const prerequisites = volume.prereq.length ? volume.prereq.map((number) => { const prior=D.VOLUMES[number-1]; return `Volume ${esc(prior.roman)} · ${esc(prior.title)}`; }).join("; ") : "No earlier Atlas volume is listed.";
      return `<section class="book-toc-volume"><h2><a href="#book-volume-${volume.no}">Volume ${esc(volume.roman)} · ${esc(volume.title)}</a></h2><p class="book-toc-focus"><strong>Study focus:</strong> ${esc(volume.tagline)} ${volume.scope.map(esc).join(" · ")}<br><strong>Prerequisites:</strong> ${prerequisites}</p><ol>${volume.chapters.map((chapter) => `<li><a href="#book-chapter-${attr(chapter.slug)}">${esc(chapter.title)}</a></li>`).join("")}</ol></section>`;
    };
    const tableOfContents = Array.from({ length: Math.ceil(D.VOLUMES.length / 4) }, (_, sheet) => {
      const volumesForSheet = D.VOLUMES.slice(sheet * 4, sheet * 4 + 4);
      return `<div class="book-toc-sheet"><div class="book-toc-grid">${volumesForSheet.map(volumeCard).join("")}</div></div>`;
    }).join("");
    const studyLabels = ["Preview objectives + map", "Learn concepts + figures", "Work through examples", "Check limits + evidence"];
    const studyBoxes = studyLabels.map((label, index) => {
      const x = 30 + index * 180;
      return `<rect x="${x}" y="49" width="160" height="62" rx="10" fill="${index === 0 ? "#e7f0e8" : "#fffefa"}" stroke="#d2dfd5"/><circle cx="${x + 16}" cy="65" r="9" fill="#245d58"/>${svgText(x + 16, 68, String(index + 1), 8, "white", 700)}${wrappedSvgText(x + 88, 83, label, 24, 10, "#245d58", 650, 2, 13)}`;
    }).join("");
    const studyArrows = [0, 1, 2].map((index) => {
      const x = 30 + index * 180 + 162;
      return `<path d="M${x} 80 H${x + 16}" fill="none" stroke="#98b2a2" stroke-width="2" marker-end="url(#arrow-book-study-path)"/>`;
    }).join("");
    const studyGuide = `<section class="book-guide"><div class="book-volume-number">A CLEAR WAY THROUGH THE ATLAS</div><h1>How to use this book</h1><p class="book-guide-lede">Each lesson follows a steady path from the idea to practical work and a careful conclusion. Use the map and headings to choose your pace; pause at examples and checks instead of trying to memorize every tool at once.</p><figure class="book-guide-figure"><figcaption>Four moves for each lesson</figcaption>${svgWrap("book-study-path", `${studyArrows}${studyBoxes}`, "0 0 760 155", "A four-step lesson path: preview objectives and map, learn concepts and figures, work through examples, then check limits and evidence.")}<p class="figure-caption">Follow the arrows in order. If an exercise or quality check fails, return to the concept or input that needs attention.</p></figure><div class="book-guide-grid"><article><h2>1 · Preview</h2><p>Read the objectives and chapter map. Note unfamiliar terms, then skim the section headings before beginning.</p></article><article><h2>2 · Learn</h2><p>Read the explanation beside its diagram. Captions explain what the figure shows and where a schematic has limits.</p></article><article><h2>3 · Apply</h2><p>Work through each example with the inputs visible. For software tasks, compare your output with the stated expected result.</p></article><article><h2>4 · Check</h2><p>Use the quality checks and exercises to separate a measured observation, a model output and the conclusion supported by the evidence.</p></article></div><p class="book-guide-key"><strong>Reading visual diagrams:</strong> arrows show the direction of a labelled process; numbered panels follow the lesson order; a loop signals review or iteration. Dashed lines are explained in the nearby caption. Unless a figure says otherwise, treat it as a teaching schematic rather than a scale drawing.</p></section>`;
    const volumes = D.VOLUMES.map((volume) => {
      const prerequisites = volume.prereq.length ? volume.prereq.map((number) => { const prior=D.VOLUMES[number-1]; return `<a href="#book-volume-${prior.no}">Volume ${esc(prior.roman)} · ${esc(prior.title)}</a>`; }).join("; ") : "No earlier Atlas volume is listed; this is an entry point.";
      const chapters = volume.chapters.map((chapter) => {
        const lines = String(D.content[chapter.slug] || "").replace(/\r/g, "").split("\n");
        const first = lines.findIndex((line) => line.trim());
        if (first >= 0) {
          const title = lines[first].match(/^#\s+(.+)$/);
          if (title && slugify(title[1].replace(/\s+#+\s*$/, "")) === slugify(chapter.title)) lines.splice(first, 1);
        }
        return `<section class="book-chapter" id="book-chapter-${attr(chapter.slug)}"><div class="book-kicker">VOLUME ${esc(volume.roman)} · CHAPTER ${chapter.no} · LEVEL ${chapter.level}</div><h1>${esc(chapter.title)}</h1><article class="markdown">${renderMarkdown(lines.join("\n"))}</article></section>`;
      }).join("");
      return `<section class="book-volume" id="book-volume-${volume.no}"><div class="book-volume-number">VOLUME ${esc(volume.roman)}</div><h1>${esc(volume.title)}</h1><p class="book-volume-tagline">${esc(volume.tagline)}</p><div class="book-volume-prerequisites"><strong>Before you begin:</strong> ${prerequisites}</div><h2>Volume scope</h2><ul>${volume.scope.map((item) => `<li>${esc(item)}</li>`).join("")}</ul><p class="book-volume-guide"><strong>Study route:</strong> Follow the chapter order, preview each lesson with its map, work the examples, and complete the exercises and quality checks before moving ahead. Return to a listed prerequisite when a foundational idea is unfamiliar.</p>${chapters}</section>`;
    }).join("");
    const glossary = D.GLOSSARY.map((item) => `<div class="book-glossary-entry"><strong>${esc(item.term)}${item.abbr ? ` (${esc(item.abbr)})` : ""}.</strong> ${esc(item.def)}</div>`).join("");
    const directory = D.DIRECTORY.map((item) => `<tr><td><strong>${esc(item.name)}</strong><br><span class="book-small">${esc(item.kind)} · ${esc(item.area)}</span></td><td>${esc(item.note)}<br><span class="book-small">Access: ${esc(item.access)}</span></td><td>${item.url ? `<a href="${attr(item.url)}">${esc(item.url)}</a>` : "—"}</td></tr>`).join("");
    const versions = D.SOFTWARE_VERSIONS.map((item) => `<tr><td>${esc(item.name)}</td><td>${esc(item.version)}</td><td>${esc(item.checked)}</td><td>${esc(item.note)}</td></tr>`).join("");
    const sources = D.SOURCES.map((source) => `<div class="book-source" id="${attr(sourceAnchor(source.id))}"><span class="book-source-id">[${esc(source.id)}]</span> ${esc(vancouver(source))}</div>`).join("");
    bookMode = false;
    const output = `<div class="book-page">
      <div class="book-actions noprint"><div><strong>Complete textbook · 20 volumes · ${D.TOTAL_CHAPTERS} full lessons</strong><p>Print this complete edition or download the ready-made PDF.</p></div><a class="button" href="downloads/BioInformatics-Atlas-Complete.pdf" download>Download complete PDF</a><button class="button secondary" data-action="print">Print / Save as PDF</button></div>
      <header class="book-cover"><div class="book-cover-mark">THE BIOINFORMATICS ATLAS</div><h1>Bioinformatics,<br>taught step by step</h1><p class="book-cover-subtitle">A complete 20-volume learning edition</p><div class="book-cover-rule"></div><p>${D.TOTAL_CHAPTERS} full lessons · ${D.figures.length} teaching diagrams</p><p class="book-cover-date">Research cutoff: ${esc(D.RESEARCH_CUTOFF)}</p><p class="book-cover-note">An educational reference for learning computational biology. Chapters have not been independently scientifically reviewed.</p></header>
      ${studyGuide}
      <nav class="book-contents" id="book-contents"><h1>Contents</h1><p class="book-small">Select a chapter in the digital edition to jump to its lesson. Printed page numbers appear in the footer.</p>${tableOfContents}</nav>
      ${volumes}
      <section class="book-appendix"><div class="book-volume-number">REFERENCE APPENDIX</div><h1>Glossary</h1>${glossary}</section>
      <section class="book-appendix"><div class="book-volume-number">REFERENCE APPENDIX</div><h1>Software and database directory</h1><table class="book-table"><thead><tr><th>Resource</th><th>Description and access</th><th>Official link</th></tr></thead><tbody>${directory}</tbody></table><h2>Software versions checked</h2><p>Versions were checked on the dates shown; software changes over time.</p><table class="book-table"><thead><tr><th>Software</th><th>Version</th><th>Checked</th><th>Note</th></tr></thead><tbody>${versions}</tbody></table></section>
      <section class="book-appendix"><div class="book-volume-number">REFERENCE APPENDIX</div><h1>Source register</h1><p>Citations in the lessons link to the corresponding entry in this register.</p>${sources}</section>
      </div>`;
    return output.replace(/[\u2010-\u2015\u2212]/g, "-");
  }

  function tierFor(volume, cache = {}) {
    if (cache[volume.no] !== undefined) return cache[volume.no];
    cache[volume.no] = volume.prereq.length ? 1 + Math.max(...volume.prereq.map((number) => tierFor(D.VOLUMES[number - 1], cache))) : 0;
    return cache[volume.no];
  }
  function prerequisiteMap() {
    const cache = {};
    D.VOLUMES.forEach((volume) => tierFor(volume, cache));
    const maxTier = Math.max(...Object.values(cache));
    const tiers = Array.from({ length: maxTier + 1 }, (_, tier) => D.VOLUMES.filter((volume) => cache[volume.no] === tier));
    const colWidth = 174, rowHeight = 68, top = 48, left = 20;
    const height = Math.max(...tiers.map((group) => group.length)) * rowHeight + 70;
    const positions = {};
    tiers.forEach((group, tier) => group.forEach((volume, row) => { positions[volume.no] = { x: left + tier * colWidth, y: top + row * rowHeight }; }));
    const edges = D.VOLUMES.flatMap((volume) => volume.prereq.map((number) => {
      const a = positions[number], b = positions[volume.no];
      return `<path d="M${a.x+144} ${a.y+17} C${a.x+160} ${a.y+17} ${b.x-18} ${b.y+17} ${b.x} ${b.y+17}" fill="none" stroke="#abc0b2" stroke-width="1.4" marker-end="url(#mapArrow)"/>`;
    })).join("");
    const boxes = D.VOLUMES.map((volume) => { const pos = positions[volume.no]; return `<a href="#${volPath(volume.no)}"><rect x="${pos.x}" y="${pos.y}" width="144" height="37" rx="7" fill="#fffefa" stroke="#cfded3"/><text x="${pos.x+10}" y="${pos.y+15}" fill="#205d58" font-family="Georgia,serif" font-size="10">Vol. ${esc(volume.roman)}</text><text x="${pos.x+10}" y="${pos.y+29}" fill="#526967" font-family="system-ui" font-size="8">${esc(volume.title.slice(0,20))}${volume.title.length>20?"…":""}</text></a>`; }).join("");
    return `<div class="table-wrap" style="padding:12px"><svg viewBox="0 0 ${left*2+maxTier*colWidth+144} ${height}" style="display:block;width:100%;min-width:850px" role="img" aria-label="Prerequisite diagram for all twenty volumes"><defs><marker id="mapArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#abc0b2"/></marker></defs>${tiers.map((_,tier)=>`<text x="${left+tier*colWidth}" y="25" fill="#7d9187" font-family="system-ui" font-size="9" letter-spacing="1">TIER ${tier+1}</text>`).join("")}${edges}${boxes}</svg></div>`;
  }
  function architecturePage() {
    const levels = D.LEVELS.map((level) => `<article class="card level-card"><div class="level-top"><span class="level-no">${level.n}</span><h3>${esc(level.name)}</h3></div><p>${esc(level.desc)}</p></article>`).join("");
    const outline = D.VOLUMES.map((volume) => `<details class="card architecture-volume" ${volume.no === 11 ? "open" : ""}><summary>Volume ${esc(volume.roman)} — ${esc(volume.title)} <small>· ${volume.chapters.length} chapters</small></summary><div class="architecture-volume-content"><p class="small muted">${esc(volume.tagline)} · Prerequisites: ${volume.prereq.length ? volume.prereq.map((number) => `Vol. ${D.VOLUMES[number-1].roman}`).join(", ") : "none"}.</p><ol class="toc-columns">${volume.chapters.map((chapter) => `<li><a href="#${chapterPath(chapter.slug)}">${chapter.no}. ${esc(chapter.title)}</a> <span class="mono-label">L${chapter.level}</span>${D.content[chapter.slug] ? ` ${chip("full", "teal")}` : ""}</li>`).join("")}</ol></div></details>`).join("");
    const phases = D.PHASES.map((phase) => `<div class="phase-row"><strong>Phase ${phase.n} · ${esc(phase.name)}</strong><span>${esc(phase.status)}</span></div>`).join("");
    return `${pageHeading("Master architecture · phase 1", "The whole learning map", "The collection structure, prerequisite flow, chapter template, visual plan, editorial boundaries and delivery phases — all in one place.")}
      <section>${sectionHead("Seven learning levels", "Every chapter outline is tagged with the level at which its material belongs.")}<div class="grid grid-4">${levels}</div></section>
      <section class="section">${sectionHead("Prerequisite map", "Arrows run from a volume’s prerequisites to the volume that builds on them. Select any box.")}${prerequisiteMap()}</section>
      <section class="section">${sectionHead("Complete table of contents", "All volume scopes, prerequisites, chapter titles and level tags are retained here.")}${outline}</section>
      <section class="section">${sectionHead(`Mandatory chapter template · ${D.CHAPTER_TEMPLATE.length} parts`, "Sections that do not apply are omitted rather than padded; the register records known gaps.")}<div class="card card-pad"><ol class="toc-columns">${D.CHAPTER_TEMPLATE.map((item) => `<li>${esc(item)}</li>`).join("")}</ol></div></section>
      <section class="section">${sectionHead("Visual-illustration plan", "Current build status from the project’s authoring plan.")}<div class="table-wrap"><table class="data-table"><thead><tr><th>Category</th><th>Planned material</th><th>Status</th></tr></thead><tbody>${D.VISUAL_PLAN.map((item) => `<tr><td><strong>${esc(item.cat)}</strong></td><td>${esc(item.items)}</td><td>${esc(item.status)}</td></tr>`).join("")}</tbody></table></div></section>
      <section class="section">${sectionHead("Proposed companion volumes", "Ideas for additional specialist books beyond the 20-volume master outline.")}<div class="card card-pad"><ol>${D.PROPOSED_EXTRA_VOLUMES.map((item) => `<li>${esc(item)}</li>`).join("")}</ol></div></section>
      <section class="section">${sectionHead("Delivery phases", "Status recorded in the source plan.")}<div class="card">${phases}</div></section>
      <section class="section">${sectionHead("Boundaries and exclusions", "How the series describes scope, limitations and evidence.")}<div class="card card-pad"><ul>${D.BOUNDARIES.map((item) => `<li>${esc(item)}</li>`).join("")}</ul><p class="small muted">The series does not claim that every possible topic is covered. Emerging areas and unresolved research questions are identified as such.</p></div></section>
      <section class="section"><div class="card card-pad"><div class="eyebrow">Complete learning edition</div><h3>Download or print the whole textbook</h3><p class="small muted">The formatted PDF includes all 20 volumes, 276 lessons, inline diagrams, glossary, software and database directory, checked software versions, and source register.</p><a class="button" href="downloads/BioInformatics-Atlas-Complete.pdf" download>Download complete textbook PDF</a> <a class="button secondary" href="#/print-book">Open print-ready edition</a></div></section>
      <section class="section"><div class="card card-pad"><div class="eyebrow">Take the source bundle with you</div><h3>Download the complete materials</h3><p class="small muted">The JSON bundle contains all metadata and manuscripts. A combined Markdown export gathers every full chapter into one portable document.</p><button class="button secondary small-button" data-action="export-bundle">Download complete bundle JSON</button> <button class="button secondary small-button" data-action="export-manuscripts">Download all manuscripts</button></div></section>`;
  }

  function figuresPage() {
    const figures = D.figures.map((figure) => `<figure class="card figure-card"><figcaption class="figure-title">${esc(figure.title)}</figcaption>${drawFigure(figure.id)}<p class="figure-caption">${inlineMarkdown(figure.caption)}</p><p class="figure-source">${esc(figure.source)}</p><p class="mono-label">FIG. ${esc(figure.id)}</p></figure>`).join("");
    const shots = Object.values(D.SHOTS).map((shot) => `<details class="card architecture-volume"><summary>${esc(shot.title)} <small>· ${esc(shot.software)}</small></summary><div class="architecture-volume-content">${shotCard(shot.id)}</div></details>`).join("");
    return `${pageHeading("Illustration library", "Figures & capture guide", `${D.figures.length} topic-specific SVG teaching diagrams are available offline. The screenshot entries remain explicit capture instructions; no fabricated software screenshots are shown.`)}
      <div class="grid grid-2">${figures}</div><section class="section">${sectionHead(`Screenshot capture specifications · ${Object.keys(D.SHOTS).length}`, "Each entry lists the software version context, operating system, steps, callouts and what a successful real capture should show.")}${shots}</section>`;
  }

  function getLogs() { return readLocal("instalments", []); }
  function logPage() {
    const rows = getLogs();
    const entries = rows.length ? rows.map((row,index) => `<article class="card log-entry"><div class="eyebrow">Local instalment ${index + 1} · ${esc(row.date || "date not recorded")}</div><h3>${esc(row.title)}</h3><p class="mono-label">Stopping point: Volume ${esc(row.volumeNo || "—")}, Chapter ${esc(row.chapterNo || "—")}</p><div class="log-grid"><strong>Section completed</strong><span>${esc(row.sectionCompleted || "—")}</span><strong>Next section to write</strong><span>${esc(row.nextSection || "—")}</span><strong>Figures completed</strong><span>${esc(row.figuresCompleted || "—")}</span><strong>References verified</strong><span>${esc(row.referencesVerified || "—")}</span><strong>Outstanding material</strong><span>${esc(row.outstanding || "—")}</span></div></article>`).join("") : `<div class="empty-state card">No local instalments recorded yet.</div>`;
    return `${pageHeading("Authoring notes", "Local writing log", "Record the exact stopping point between writing sessions. Notes are saved in this browser only and are never uploaded or synced.")}
      <div class="filter-bar"><button class="button secondary small-button" data-action="export-log">Download log</button>${rows.length ? `<button class="button ghost small-button" data-action="clear-log">Clear local log</button>` : ""}</div><div class="grid">${entries}</div>
      <section class="section"><div class="card card-pad"><div class="eyebrow">New entry</div><h2>Record a writing instalment</h2><form data-log-form><div class="form-grid"><label class="form-field">Title<input class="text-input" name="title" required placeholder="e.g. Volume XI · chapter review"></label><label class="form-field">Volume and chapter<div style="display:flex;gap:7px"><select class="text-input" name="volumeNo"><option value="">Volume</option>${D.VOLUMES.map((v)=>`<option value="${v.no}">${esc(v.roman)}</option>`).join("")}</select><input class="text-input" type="number" min="1" max="40" name="chapterNo" placeholder="Chapter"></div></label><label class="form-field">Section completed<input class="text-input" name="sectionCompleted"></label><label class="form-field">Next section to write<input class="text-input" name="nextSection"></label><label class="form-field">Figures completed<input class="text-input" name="figuresCompleted"></label><label class="form-field">References verified<input class="text-input" name="referencesVerified"></label><label class="form-field wide">Outstanding material<textarea class="text-area" name="outstanding"></textarea></label></div><div style="margin-top:14px"><button class="button" type="submit">Save this entry on this computer</button></div></form></div></section>`;
  }

  function searchResults(query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return `${pageHeading("Search the collection", "Find a topic", "Search the full chapter text, all chapter outlines, definitions, tools, databases and references.")}<form class="global-search" data-search-page style="width:min(620px,100%);padding:12px 14px"><span>⌕</span><input name="q" value="" placeholder="Try “RMSD”, “FDR”, “GROMACS” or a chapter title"><button class="button small-button">Search</button></form>`;
    const result = [];
    for (const chapter of allChapters()) {
      if (`${chapter.title} ${chapter.volume.title}`.toLowerCase().includes(q)) result.push({ title: `${chapter.volume.roman}.${chapter.no} · ${chapter.title}`, detail: `${chapter.volume.title} · ${D.content[chapter.slug] ? "Full manuscript" : "Outline"}`, path: chapterPath(chapter.slug), type: "Chapter outline" });
      const body = D.content[chapter.slug];
      if (body && body.toLowerCase().includes(q) && !`${chapter.title} ${chapter.volume.title}`.toLowerCase().includes(q)) {
        const pos = body.toLowerCase().indexOf(q), snippet = body.slice(Math.max(0,pos-95), Math.min(body.length,pos+190)).replace(/\s+/g," ");
        result.push({ title: `Inside ${chapter.volume.roman}.${chapter.no} · ${chapter.title}`, detail: `“…${snippet}…”`, path: chapterPath(chapter.slug), type: "Manuscript text" });
      }
    }
    for (const item of D.GLOSSARY) if (`${item.term} ${item.abbr||""} ${item.def}`.toLowerCase().includes(q)) result.push({ title: item.term, detail: item.def, path: "/glossary", type: "Glossary" });
    for (const item of D.DIRECTORY) if (`${item.name} ${item.area} ${item.note} ${item.access}`.toLowerCase().includes(q)) result.push({ title: item.name, detail: `${item.area} · ${item.access}`, path: `/directory?q=${encodeURIComponent(q)}`, type: "Tool / database" });
    for (const item of D.SOURCES) if (`${item.id} ${item.authors} ${item.title} ${item.doi||""}`.toLowerCase().includes(q)) result.push({ title: item.title, detail: `${item.authors} · ${item.year} · ${item.id}`, path: `/sources?q=${encodeURIComponent(q)}`, type: "Source" });
    const groups = ["Chapter outline", "Manuscript text", "Glossary", "Tool / database", "Source"];
    return `${pageHeading("Search the collection", `Results for “${esc(query)}”`, `${result.length} results across the atlas.`)}${groups.map((group) => { const matches = result.filter((item)=>item.type===group); return matches.length ? `<section class="search-section"><div class="eyebrow">${esc(group)} · ${matches.length}</div><div class="card">${matches.slice(0,100).map((item)=>`<a class="search-result" href="#/${item.path.startsWith("/")?item.path.slice(1):item.path}"><strong>${esc(item.title)}</strong><span>${esc(item.detail)}</span></a>`).join("")}</div></section>` : ""; }).join("")}${result.length > 300 ? `<p class="small muted">Showing the first 100 matches in each section.</p>` : ""}`;
  }

  function notFoundPage() { return `${pageHeading("Page not found", "This path is not in the atlas", "Use the collection map to find a volume or chapter.")}<a class="button" href="#/">Return to the atlas home</a>`; }
  function renderRoute() {
    const { pathname, query } = getRoute();
    const q = query.get("q") || "";
    let html = "", title = "";
    if (pathname === "/") { html = homePage(); title = "Home"; }
    else if (pathname === "/volumes") { html = volumesPage(); title = "All volumes"; }
    else if (pathname.startsWith("/volumes/")) { const volume = D.VOLUMES.find((item) => item.no === Number(pathname.split("/")[2])); title = volume ? `Volume ${volume.roman}` : "Volume"; html = volumePage(pathname.split("/")[2]); }
    else if (pathname.startsWith("/chapters/")) { const chapter = chapterBySlug(pathname.split("/")[2]); title = chapter ? chapter.title : "Chapter"; html = chapterPage(pathname.split("/")[2]); }
    else if (pathname === "/coverage") { html = coveragePage(); title = "Coverage register"; }
    else if (pathname === "/glossary") { html = glossaryPage(q); title = "Glossary"; }
    else if (pathname === "/directory") { html = directoryPage(q, query.get("kind") || "all"); title = "Tools & databases"; }
    else if (pathname === "/sources") { html = sourcesPage(q); title = "Source register"; }
    else if (pathname === "/architecture") { html = architecturePage(); title = "Architecture & plans"; }
    else if (pathname === "/figures") { html = figuresPage(); title = "Figures & captures"; }
    else if (pathname === "/print-book") { html = printBookPage(); title = "Complete textbook PDF"; }
    else if (pathname === "/instalments") { html = logPage(); title = "Local writing log"; }
    else if (pathname === "/search") { html = searchResults(q); title = q ? `Search: ${q}` : "Search"; }
    else { html = notFoundPage(); title = "Not found"; }
    app.innerHTML = chrome(html, pathname, title);
    document.title = title === "Home" ? "The BioInformatics Atlas" : `${title} · The BioInformatics Atlas`;
    const section = pathname.startsWith("/chapters/") ? query.get("section") : null;
    if (section) window.requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    if (pathname === "/coverage") coverageRows();
    if (pathname === "/glossary") bindLiveFilter("glossary-query", (value) => { const scroll = window.scrollY; app.querySelector("#page").innerHTML = glossaryPage(value); app.querySelector("#glossary-query")?.focus(); const input=app.querySelector("#glossary-query"); if(input){input.setSelectionRange(value.length,value.length);} window.scrollTo(0,scroll); });
    if (pathname === "/directory") {
      bindLiveFilter("directory-query", (value) => rerenderFilteredPage("directory", value, app.querySelector("#directory-kind")?.value || "all"));
      app.querySelector("#directory-kind")?.addEventListener("change", (event) => rerenderFilteredPage("directory", app.querySelector("#directory-query")?.value || "", event.target.value));
    }
    if (pathname === "/sources") bindLiveFilter("sources-query", (value) => rerenderFilteredPage("sources", value));
  }
  function bindLiveFilter(id, callback) {
    const input = app.querySelector(`#${id}`);
    if (!input) return;
    let pending;
    input.addEventListener("input", () => { clearTimeout(pending); const value = input.value; pending = setTimeout(() => callback(value), 100); });
  }
  function rerenderFilteredPage(kind, query, selectValue) {
    const page = app.querySelector("#page"), scroll = window.scrollY;
    if (!page) return;
    page.innerHTML = kind === "directory" ? directoryPage(query, selectValue) : kind === "sources" ? sourcesPage(query) : "";
    if (kind === "directory") {
      bindLiveFilter("directory-query", (value) => rerenderFilteredPage("directory", value, app.querySelector("#directory-kind")?.value || "all"));
      app.querySelector("#directory-kind")?.addEventListener("change", (event) => rerenderFilteredPage("directory", app.querySelector("#directory-query")?.value || "", event.target.value));
    }
    if (kind === "sources") bindLiveFilter("sources-query", (value) => rerenderFilteredPage("sources", value));
    window.scrollTo(0, scroll);
  }

  app.addEventListener("submit", (event) => {
    const form = event.target;
    if (form.matches("[data-global-search], [data-search-page]")) {
      event.preventDefault(); const query = new FormData(form).get("q")?.toString().trim() || "";
      go(`/search?q=${encodeURIComponent(query)}`);
    } else if (form.matches("[data-log-form]")) {
      event.preventDefault(); const formData = Object.fromEntries(new FormData(form).entries());
      const row = { ...formData, date: new Date().toISOString().slice(0,16).replace("T"," ") };
      const rows = getLogs(); rows.unshift(row); writeLocal("instalments", rows); renderRoute();
    }
  });
  app.addEventListener("input", (event) => {
    if (event.target.matches("#coverage-query")) coverageRows();
    if (event.target.matches("#coverage-volume, #coverage-status")) coverageRows();
  });
  app.addEventListener("change", (event) => {
    const select = event.target;
    if (select.matches("#coverage-volume, #coverage-status")) { coverageRows(); return; }
    const slug = select.getAttribute("data-cov-status");
    if (slug) {
      const coverage = readLocal("coverage", {}); coverage[slug] ||= {}; coverage[slug].status = select.value; writeLocal("coverage", coverage); coverageRows();
    }
  });
  app.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action],button[data-cov-flag]");
    if (!button) return;
    if (button.hasAttribute("data-cov-flag")) {
      const slug = button.getAttribute("data-cov-flag"), flag = button.getAttribute("data-flag"), coverage = readLocal("coverage", {});
      const current = baseCoverage().find((item) => item.slug === slug)?.[flag] || false;
      coverage[slug] ||= {}; coverage[slug][flag] = !current; writeLocal("coverage", coverage); coverageRows(); return;
    }
    const action = button.getAttribute("data-action");
    if (action === "menu") { app.querySelector("#sidebar")?.classList.toggle("open"); }
    if (action === "print") window.print();
    if (action === "export-coverage") {
      const columns = ["volume", "chapter", "slug", "title", "level", "subtopics", "status", "practical", "figures", "references verified", "exercises", "quality control", "gaps"];
      const rows = baseCoverage().map((item) => [item.volume.roman,item.no,item.slug,item.title,item.level,item.subtopics,STATUS_LABEL[item.status]||item.status,item.practical,item.figures,item.refsVerified,item.exercises,item.qc,item.gaps]);
      const csv = [columns,...rows].map((row)=>row.map((cell)=>`"${String(cell??"").replace(/"/g,'""')}"`).join(",")).join("\r\n");
      download("bioinformatics-atlas-coverage.csv", csv, "text/csv;charset=utf-8");
    }
    if (action === "export-sources") download("bioinformatics-atlas-references.txt", D.SOURCES.map((source)=>`${source.id}\t${vancouver(source)}`).join("\n"));
    if (action === "export-bundle") download("bioinformatics-atlas-bundle.json", JSON.stringify(D,null,2), "application/json;charset=utf-8");
    if (action === "export-manuscripts") {
      const manuscript = Object.entries(D.content).map(([slug, text]) => `<!-- ${slug} -->\n\n${text.trim()}`).join("\n\n\n---\n\n\n");
      download("bioinformatics-atlas-all-manuscripts.md", manuscript, "text/markdown;charset=utf-8");
    }
    if (action === "export-log") download("bioinformatics-atlas-writing-log.json", JSON.stringify(getLogs(),null,2), "application/json;charset=utf-8");
    if (action === "clear-log" && confirm("Clear the writing log saved in this browser?")) { writeLocal("instalments", []); renderRoute(); }
  });
  app.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (link?.getAttribute("href")?.startsWith("#/")) app.querySelector("#sidebar")?.classList.remove("open");
    if (link?.id === "download-chapter" || link?.id === "download-chapter-toc") {
      event.preventDefault(); const slug = getRoute().pathname.split("/")[2];
      if (D.content[slug]) download(`${slug}.md`, D.content[slug], "text/markdown;charset=utf-8");
    }
  });

  window.addEventListener("hashchange", () => {
    // A section fragment is not an atlas route. Let the browser keep the
    // current lesson instead of replacing it with a not-found page.
    if (location.hash && !location.hash.startsWith("#/")) return;
    renderRoute();
    window.scrollTo(0, 0);
  });
  renderRoute();
})();
