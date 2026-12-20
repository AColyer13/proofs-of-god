#!/usr/bin/env node
"use strict";

/**
 * Zero-dependency static compiler for the proofs-of-god GitHub Pages site.
 * Reads only allowlisted research files and site/ assets. Writes _site/.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SITE_SRC = path.join(ROOT, "site");
const OUT = path.join(ROOT, "_site");

const ALLOWLIST = {
  brief: "research/research-brief.md",
  findings: "research/findings.tsv",
  findingsLog: "research/findings-log.md",
  wikiIndex: "research/wiki/index.md",
  wikiLog: "research/wiki/log.md",
  wikiDirs: [
    "research/wiki/syntheses",
    "research/wiki/sources",
    "research/wiki/entities",
    "research/wiki/concepts",
  ],
  siteFiles: ["index.html", "css/site.css", "js/app.js"],
};

const EXPECTED = {
  syntheses: 9,
  sources: 21,
  entities: 16,
  concepts: 13,
  findings: 65,
};

const QUESTIONS = [
  {
    id: "q1",
    n: 1,
    slug: "q1-anselm-proslogion-2-3",
    short: "Anselm",
    title: "Anselm, Proslogion 2 and 3",
    authors: ["Anselm of Canterbury"],
    critics: ["Gaunilo", "Malcolm"],
    authorIds: ["F001", "F002", "F003", "F004", "F005", "F007", "F055"],
    criticIds: ["F006", "F064", "F065"],
    otherIds: ["F008", "F009"],
  },
  {
    id: "q2",
    n: 2,
    slug: "q2-aquinas-five-ways",
    short: "Aquinas",
    title: "Aquinas, the Five Ways",
    authors: ["Thomas Aquinas"],
    critics: ["David Hume (Cleanthes)"],
    authorIds: ["F010", "F011", "F012", "F013", "F014", "F015"],
    criticIds: ["F016", "F017"],
    otherIds: [],
  },
  {
    id: "q3",
    n: 3,
    slug: "q3-leibniz-sufficient-reason",
    short: "Leibniz",
    title: "Leibniz on sufficient reason",
    authors: ["Gottfried Wilhelm Leibniz"],
    critics: ["David Hume (Cleanthes)", "David Hume (Demea)"],
    authorIds: ["F018", "F019", "F020", "F021"],
    criticIds: ["F022", "F023"],
    otherIds: [],
  },
  {
    id: "q4",
    n: 4,
    slug: "q4-craig-ghazali-beginning",
    short: "Craig / Ghazālī",
    title: "Craig, al-Ghazālī, and a beginning",
    authors: ["William Lane Craig", "Abū Ḥāmid al-Ghazālī"],
    critics: ["Graham Oppy", "J. L. Mackie"],
    authorIds: ["F024", "F025", "F026", "F027", "F028", "F030"],
    criticIds: ["F029", "F061", "F062"],
    otherIds: ["F031", "F063"],
  },
  {
    id: "q5",
    n: 5,
    slug: "q5-paley-hume-design",
    short: "Paley / Hume",
    title: "Paley's watch and Hume's resemblance limit",
    authors: ["William Paley"],
    critics: ["David Hume (Philo)"],
    authorIds: ["F032", "F033", "F034"],
    criticIds: ["F035", "F036"],
    otherIds: ["F037"],
  },
  {
    id: "q6",
    n: 6,
    slug: "q6-kant-speculative-proofs",
    short: "Kant",
    title: "Kant on three speculative proofs",
    authors: ["Immanuel Kant", "Descartes"],
    critics: ["Immanuel Kant"],
    authorIds: ["F038", "F056", "F057", "F058"],
    criticIds: ["F039", "F040", "F041"],
    otherIds: ["F042"],
  },
  {
    id: "q7",
    n: 7,
    slug: "q7-plantinga-mackie-oppy",
    short: "Plantinga",
    title: "Plantinga's modal argument and objections",
    authors: ["Alvin Plantinga"],
    critics: ["J. L. Mackie", "Graham Oppy"],
    authorIds: ["F043", "F044", "F045"],
    criticIds: ["F047", "F059", "F060"],
    otherIds: ["F046"],
  },
  {
    id: "q8",
    n: 8,
    slug: "q8-philpapers-2020-theism",
    short: "PhilPapers 2020",
    title: "The 2020 PhilPapers Survey",
    authors: ["David Bourget", "David J. Chalmers"],
    critics: [],
    authorIds: ["F048", "F049", "F050", "F051", "F052"],
    criticIds: [],
    otherIds: ["F053", "F054"],
  },
];

function fail(message) {
  console.error("build failed: " + message);
  process.exit(1);
}

function readUtf8(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) fail("missing allowlisted file: " + rel);
  return fs.readFileSync(abs, "utf8");
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function rmrf(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function listMarkdown(relDir) {
  const abs = path.join(ROOT, relDir);
  if (!fs.existsSync(abs)) fail("missing wiki directory: " + relDir);
  return fs
    .readdirSync(abs)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => ({
      name,
      slug: name.replace(/\.md$/, ""),
      rel: path.posix.join(relDir, name),
    }));
}

function parseTsv(text) {
  const lines = text.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
  if (lines.length < 2) fail("findings.tsv has no data rows");
  const header = lines[0].split("\t");
  const expected = [
    "id",
    "cycle",
    "question_n",
    "status",
    "claim",
    "source_url",
    "locator",
    "source_tier",
    "note",
  ];
  if (header.join("\t") !== expected.join("\t")) {
    fail("findings.tsv header does not match the ledger schema");
  }
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split("\t");
    if (cols.length !== expected.length) {
      fail("findings.tsv row " + (i + 1) + " has " + cols.length + " columns");
    }
    const row = {};
    expected.forEach((key, idx) => {
      row[key] = cols[idx];
    });
    if (!/^F\d{3}$/.test(row.id)) fail("unexpected finding id: " + row.id);
    rows.push(row);
  }
  return rows;
}

function extractTitle(markdown, fallback) {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function stripMarkdown(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_>#|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wikiHref(slug, slugIndex) {
  const hit = slugIndex[slug];
  if (!hit) return null;
  return "#/wiki/" + hit.kind + "/" + slug;
}

function renderInline(text, ctx) {
  const slots = [];
  function stash(html) {
    const token = "@@SLOT" + slots.length + "@@";
    slots.push(html);
    return token;
  }

  let out = escapeHtml(text);

  out = out.replace(/`([^`]+)`/g, (_, code) => stash("<code>" + code + "</code>"));

  out = out.replace(/\[\[([^\]]+)\]\]/g, (_, slug) => {
    const href = wikiHref(slug.trim(), ctx.slugIndex);
    const label = escapeHtml(slug.trim());
    if (!href) return stash("<span class=\"missing-link\">" + label + "</span>");
    return stash("<a class=\"wiki-link\" href=\"" + href + "\">" + label + "</a>");
  });

  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const safe = href.replace(/&amp;/g, "&");
    if (/^https?:\/\//i.test(safe) || /^mailto:/i.test(safe)) {
      return stash(
        "<a href=\"" +
          escapeHtml(safe) +
          "\" rel=\"noopener noreferrer\" target=\"_blank\">" +
          label +
          "</a>"
      );
    }
    return stash(label);
  });

  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
  out = out.replace(/(^|[^_])_([^_]+)_/g, "$1<em>$2</em>");

  out = out.replace(/\b(F\d{3})\b/g, (_, id) => {
    if (!ctx.findingIds.has(id)) return id;
    return stash("<a class=\"finding-link\" href=\"#/findings/" + id + "\">" + id + "</a>");
  });

  out = out.replace(/@@SLOT(\d+)@@/g, (_, n) => slots[Number(n)]);
  return out;
}

function isTableSeparator(line) {
  return /^\s*\|?[\s:|-]+\|[\s:|-]*\|?\s*$/.test(line) && /---/.test(line);
}

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((cell) => cell.trim());
}

function renderMarkdown(markdown, ctx) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let i = 0;
  let para = [];

  function flushPara() {
    if (!para.length) return;
    html.push("<p>" + renderInline(para.join(" "), ctx) + "</p>");
    para = [];
  }

  while (i < lines.length) {
    const line = lines[i];

    if (/^```/.test(line)) {
      flushPara();
      const fence = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i])) {
        fence.push(lines[i]);
        i += 1;
      }
      html.push("<pre><code>" + escapeHtml(fence.join("\n")) + "</code></pre>");
      i += 1;
      continue;
    }

    if (/^\s*$/.test(line)) {
      flushPara();
      i += 1;
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushPara();
      const level = heading[1].length;
      const text = heading[2].trim();
      const id = slugify(text) || "section";
      html.push(
        "<h" +
          level +
          " id=\"" +
          escapeHtml(id) +
          "\">" +
          renderInline(text, ctx) +
          "</h" +
          level +
          ">"
      );
      i += 1;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      flushPara();
      html.push("<hr>");
      i += 1;
      continue;
    }

    if (line.trim().startsWith("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      flushPara();
      const headers = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      let table = "<div class=\"table-wrap\"><table><thead><tr>";
      headers.forEach((cell) => {
        table += "<th>" + renderInline(cell, ctx) + "</th>";
      });
      table += "</tr></thead><tbody>";
      rows.forEach((row) => {
        table += "<tr>";
        headers.forEach((_, idx) => {
          table += "<td>" + renderInline(row[idx] || "", ctx) + "</td>";
        });
        table += "</tr>";
      });
      table += "</tbody></table></div>";
      html.push(table);
      continue;
    }

    if (/^>\s?/.test(line)) {
      flushPara();
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      html.push("<blockquote><p>" + renderInline(quote.join(" "), ctx) + "</p></blockquote>");
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      flushPara();
      html.push("<ul>");
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        html.push("<li>" + renderInline(lines[i].replace(/^\s*[-*]\s+/, ""), ctx) + "</li>");
        i += 1;
      }
      html.push("</ul>");
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      flushPara();
      html.push("<ol>");
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        html.push("<li>" + renderInline(lines[i].replace(/^\s*\d+\.\s+/, ""), ctx) + "</li>");
        i += 1;
      }
      html.push("</ol>");
      continue;
    }

    para.push(line.trim());
    i += 1;
  }
  flushPara();
  return html.join("\n");
}

function parseBriefQuestions(brief) {
  const questions = [];
  const block = brief.split("## Prioritized questions")[1] || "";
  const lines = block.split("\n");
  for (const line of lines) {
    const match = line.match(/^(\d+)\.\s+(.+)$/);
    if (match) questions.push({ n: Number(match[1]), text: match[2].trim() });
    if (line.startsWith("## ") && questions.length) break;
  }
  return questions;
}

function collectWiki() {
  const pages = [];
  const kinds = [
    ["syntheses", "synthesis"],
    ["sources", "source"],
    ["entities", "entity"],
    ["concepts", "concept"],
  ];
  for (const [dir, kind] of kinds) {
    const files = listMarkdown("research/wiki/" + dir);
    for (const file of files) {
      const markdown = readUtf8(file.rel);
      pages.push({
        kind,
        dir,
        slug: file.slug,
        rel: file.rel,
        title: extractTitle(markdown, file.slug),
        markdown,
      });
    }
  }
  return pages;
}

function buildSearchDoc(entry) {
  return {
    id: entry.id,
    type: entry.type,
    title: entry.title,
    href: entry.href,
    text: entry.text,
  };
}

function copyAllowlistedSiteFile(rel) {
  const src = path.join(SITE_SRC, rel);
  if (!fs.existsSync(src)) fail("missing site asset: site/" + rel);
  const dest = path.join(OUT, rel);
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function assertRelativeAssets(html) {
  const bad = html.match(/(?:href|src)=["']\/(?!\/)/g);
  if (bad) fail("index.html contains a root-absolute asset path");
  if (!html.includes('href="./css/site.css"')) fail("stylesheet path is not relative");
  if (!html.includes('src="./js/app.js"')) fail("script path is not relative");
}

function main() {
  const brief = readUtf8(ALLOWLIST.brief);
  const findingsText = readUtf8(ALLOWLIST.findings);
  const findingsLog = readUtf8(ALLOWLIST.findingsLog);
  const wikiIndex = readUtf8(ALLOWLIST.wikiIndex);
  const wikiLog = readUtf8(ALLOWLIST.wikiLog);
  const findings = parseTsv(findingsText);
  const wikiPages = collectWiki();

  const counts = {
    syntheses: wikiPages.filter((p) => p.kind === "synthesis").length,
    sources: wikiPages.filter((p) => p.kind === "source").length,
    entities: wikiPages.filter((p) => p.kind === "entity").length,
    concepts: wikiPages.filter((p) => p.kind === "concept").length,
    findings: findings.length,
  };

  Object.keys(EXPECTED).forEach((key) => {
    if (counts[key] !== EXPECTED[key]) {
      fail(key + " count is " + counts[key] + ", expected " + EXPECTED[key]);
    }
  });

  const ids = findings.map((row) => row.id);
  if (new Set(ids).size !== ids.length) fail("duplicate finding ids");
  for (let n = 1; n <= 65; n++) {
    const id = "F" + String(n).padStart(3, "0");
    if (!ids.includes(id)) fail("missing ledger row " + id);
  }

  const slugIndex = {};
  wikiPages.forEach((page) => {
    if (slugIndex[page.slug]) fail("duplicate wiki slug: " + page.slug);
    slugIndex[page.slug] = { kind: page.dir, title: page.title };
  });

  const findingIds = new Set(ids);
  const ctx = { slugIndex, findingIds };
  const briefQuestions = parseBriefQuestions(brief);
  if (briefQuestions.length !== 8) fail("research brief does not list eight questions");

  const renderedWiki = wikiPages.map((page) => ({
    kind: page.kind,
    dir: page.dir,
    slug: page.slug,
    title: page.title,
    href: "#/wiki/" + page.dir + "/" + page.slug,
    html: renderMarkdown(page.markdown, ctx),
    text: stripMarkdown(page.markdown),
  }));

  const documents = {
    brief: {
      title: extractTitle(brief, "Research brief"),
      html: renderMarkdown(brief, ctx),
      text: stripMarkdown(brief),
    },
    wikiIndex: {
      title: extractTitle(wikiIndex, "Wiki index"),
      html: renderMarkdown(wikiIndex, ctx),
      text: stripMarkdown(wikiIndex),
    },
    wikiLog: {
      title: extractTitle(wikiLog, "Wiki log"),
      html: renderMarkdown(wikiLog, ctx),
      text: stripMarkdown(wikiLog),
    },
    findingsLog: {
      title: extractTitle(findingsLog, "Findings log"),
      html: renderMarkdown(findingsLog, ctx),
      text: stripMarkdown(findingsLog),
    },
  };

  const questions = QUESTIONS.map((q) => {
    const briefQ = briefQuestions.find((item) => item.n === q.n);
    const synthesis = renderedWiki.find((page) => page.slug === q.slug);
    if (!synthesis) fail("missing synthesis page " + q.slug);
    return {
      ...q,
      question: briefQ ? briefQ.text : "",
      synthesisHref: synthesis.href,
      synthesisTitle: synthesis.title,
    };
  });

  const search = [];
  search.push(
    buildSearchDoc({
      id: "brief",
      type: "brief",
      title: documents.brief.title,
      href: "#/brief",
      text: documents.brief.text,
    })
  );
  search.push(
    buildSearchDoc({
      id: "wiki-index",
      type: "index",
      title: documents.wikiIndex.title,
      href: "#/wiki",
      text: documents.wikiIndex.text,
    })
  );
  renderedWiki.forEach((page) => {
    search.push(
      buildSearchDoc({
        id: page.slug,
        type:
          page.kind === "synthesis"
            ? "syntheses"
            : page.kind === "entity"
              ? "entities"
              : page.kind + "s",
        title: page.title,
        href: page.href,
        text: page.text,
      })
    );
  });
  findings.forEach((row) => {
    search.push(
      buildSearchDoc({
        id: row.id,
        type: "findings",
        title: row.id + " · " + row.claim.slice(0, 96),
        href: "#/findings/" + row.id,
        text: [row.id, row.claim, row.locator, row.note, row.source_tier, row.status].join(" "),
      })
    );
  });

  const corpus = {
    generatedAt: new Date().toISOString(),
    site: {
      title: "Arguments for the existence of God",
      repository: "AColyer13/proofs-of-god",
      pagesUrl: "https://acolyer13.github.io/proofs-of-god/",
    },
    counts,
    questions,
    findings,
    wiki: renderedWiki,
    documents,
    search,
    legacyIndexSlug: "legacy-claim-index",
  };

  rmrf(OUT);
  ensureDir(OUT);
  ensureDir(path.join(OUT, "css"));
  ensureDir(path.join(OUT, "js"));
  ensureDir(path.join(OUT, "data"));

  ALLOWLIST.siteFiles.forEach(copyAllowlistedSiteFile);
  fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
  fs.writeFileSync(path.join(OUT, "data", "corpus.json"), JSON.stringify(corpus));

  const indexHtml = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
  assertRelativeAssets(indexHtml);
  if (!indexHtml.includes("hash") && !fs.readFileSync(path.join(OUT, "js", "app.js"), "utf8").includes("#/")) {
    fail("hash routing is missing from the client");
  }

  const written = [];
  function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
      const abs = path.join(dir, name);
      if (fs.statSync(abs).isDirectory()) walk(abs);
      else written.push(path.relative(OUT, abs));
    }
  }
  walk(OUT);

  const allowedOut = new Set([
    "index.html",
    ".nojekyll",
    "css/site.css",
    "js/app.js",
    "data/corpus.json",
  ]);
  written.forEach((rel) => {
    if (!allowedOut.has(rel.split(path.sep).join("/"))) {
      fail("unexpected output file: " + rel);
    }
  });

  console.log(
    "built _site: " +
      counts.findings +
      " findings, " +
      counts.syntheses +
      " syntheses, " +
      counts.sources +
      " sources, " +
      counts.entities +
      " entities, " +
      counts.concepts +
      " concepts"
  );
}

main();
