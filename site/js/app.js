(function () {
  "use strict";

  var state = {
    corpus: null,
    theme: "light",
  };

  var TYPE_LABELS = {
    all: "All",
    syntheses: "Syntheses",
    findings: "Findings",
    sources: "Sources",
    entities: "Entities",
    concepts: "Concepts",
  };

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderSimpleMarkdown(text) {
    return escapeHtml(text).replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }

  function parseHash() {
    var raw = (location.hash || "#/").replace(/^#/, "");
    if (!raw.startsWith("/")) raw = "/" + raw;
    var qIndex = raw.indexOf("?");
    var path = qIndex === -1 ? raw : raw.slice(0, qIndex);
    var query = {};
    if (qIndex !== -1) {
      raw
        .slice(qIndex + 1)
        .split("&")
        .forEach(function (pair) {
          if (!pair) return;
          var parts = pair.split("=");
          query[decodeURIComponent(parts[0])] = decodeURIComponent(parts[1] || "");
        });
    }
    var parts = path.split("/").filter(Boolean);
    return { path: path, parts: parts, query: query };
  }

  function findingById(id) {
    return state.corpus.findings.find(function (row) {
      return row.id === id;
    });
  }

  function wikiBySlug(slug) {
    return state.corpus.wiki.find(function (page) {
      return page.slug === slug;
    });
  }

  function statusClass(status) {
    if (!status) return "";
    if (status.indexOf("supersedes:") === 0) return "supersedes";
    return status;
  }

  function badge(text, cls) {
    return '<span class="badge ' + escapeHtml(cls || "") + '">' + escapeHtml(text) + "</span>";
  }

  function renderClaim(row) {
    if (!row) return "";
    return (
      '<article class="claim-card">' +
      '<div class="claim-meta">' +
      '<a class="finding-link" href="#/findings/' +
      escapeHtml(row.id) +
      '">' +
      escapeHtml(row.id) +
      "</a>" +
      badge(row.status, statusClass(row.status)) +
      badge(row.source_tier, "") +
      badge("Q" + row.question_n, "") +
      "</div>" +
      "<p>" +
      escapeHtml(row.claim) +
      "</p>" +
      '<p class="locator">' +
      escapeHtml(row.locator) +
      "</p>" +
      '<p class="note">' +
      escapeHtml(row.note) +
      "</p>" +
      "</article>"
    );
  }

  function renderHome() {
    var c = state.corpus;
    var cards = c.questions
      .map(function (q) {
        return (
          '<a class="card" href="#/q/' +
          q.id +
          '">' +
          '<p class="kicker">Question ' +
          q.n +
          "</p>" +
          "<h2>" +
          escapeHtml(q.title) +
          "</h2>" +
          "<p>" +
          renderSimpleMarkdown(q.question) +
          "</p>" +
          "</a>"
        );
      })
      .join("");

    var f048 = findingById("F048");
    var f050 = findingById("F050");

    return (
      '<section class="hero">' +
      '<p class="kicker">Research monograph</p>' +
      "<h1>Arguments for the existence of God</h1>" +
      '<p class="lede">A source-driven account of what named authors state as premises and conclusions, what named critics state as objections, and what the 2020 PhilPapers Survey measured. The site does not decide whether God exists, and it does not rank the arguments.</p>' +
      "</section>" +
      '<div class="stats">' +
      stat(c.counts.findings, "Ledger rows") +
      stat(c.counts.syntheses, "Syntheses") +
      stat(c.counts.sources, "Sources") +
      stat(c.counts.entities, "Entities") +
      stat(c.counts.concepts, "Concepts") +
      "</div>" +
      "<h2>The eight questions</h2>" +
      '<div class="card-grid">' +
      cards +
      "</div>" +
      "<h2>2020 PhilPapers Survey</h2>" +
      '<div class="survey-grid">' +
      '<article class="survey-card"><span class="muted">F048 · God: theism or atheism?</span><strong>18.93% theism</strong><p>Inclusive accept or lean toward theism; 18.64% exclusive. Atheism 66.95% inclusive (66.72% exclusive). N = 1770.</p><p><a href="#/findings/F048">Read F048</a></p></article>' +
      '<article class="survey-card"><span class="muted">F050 · Strongest argument for theism</span><strong>N = 1025</strong><p>Cosmological 20.88% (16.59%), design 17.66% (13.85%), ontological 8.88% (6.83%), pragmatic 14.24% (11.61%), moral 9.37% (6.34%). Remainder 44.78%.</p><p><a href="#/findings/F050">Read F050</a></p></article>' +
      "</div>" +
      '<p class="muted">The figures above are the claim texts of the ledger rows, not a second measurement. ' +
      (f048 && f050 ? "Both rows are present in findings.tsv." : "") +
      "</p>" +
      '<p><a href="#/q/q8">Open question 8</a> · <a href="#/findings">Browse the ledger</a> · <a href="#/brief">Read the research brief</a></p>'
    );
  }

  function stat(value, label) {
    return '<div class="stat"><strong>' + escapeHtml(value) + "</strong><span>" + escapeHtml(label) + "</span></div>";
  }

  function renderQuestion(id) {
    var q = state.corpus.questions.find(function (item) {
      return item.id === id;
    });
    if (!q) return "<p>Question not found.</p>";

    function cards(ids) {
      return ids
        .map(function (fid) {
          return renderClaim(findingById(fid));
        })
        .join("");
    }

    var html =
      '<article class="question-head">' +
      '<p class="kicker">Question ' +
      q.n +
      "</p>" +
      "<h1>" +
      escapeHtml(q.title) +
      "</h1>" +
      '<p class="lede">' +
      renderSimpleMarkdown(q.question) +
      "</p>" +
      "<p>Named authors: " +
      escapeHtml(q.authors.join(", ")) +
      (q.critics.length ? ". Named critics: " + escapeHtml(q.critics.join(", ")) + "." : ".") +
      "</p>" +
      '<p><a href="' +
      escapeHtml(q.synthesisHref) +
      '">Open the synthesis page</a></p>' +
      "</article>";

    if (q.id === "q8") {
      html +=
        "<h2>Survey record</h2>" +
        '<div class="two-col">' +
        '<section class="panel"><h2>Official results and methods</h2>' +
        cards(q.authorIds) +
        "</section>" +
        '<section class="panel"><h2>Limits retained in the ledger</h2>' +
        cards(q.otherIds) +
        "</section>" +
        "</div>";
    } else {
      html +=
        '<div class="two-col">' +
        '<section class="panel"><h2>Premises and conclusions</h2>' +
        cards(q.authorIds) +
        "</section>" +
        '<section class="panel"><h2>Objections and counter-statements</h2>' +
        cards(q.criticIds) +
        "</section>" +
        "</div>";
      if (q.otherIds.length) {
        html +=
          '<section class="panel"><h2>Dropped, superseded, or placement rows</h2>' +
          cards(q.otherIds) +
          "</section>";
      }
    }

    html +=
      '<p class="muted">Cards quote the real rows in <code>research/findings.tsv</code>. Wiki disposition after later reopening is on the synthesis and source pages.</p>';
    return html;
  }

  function uniqueValues(rows, key) {
    var seen = {};
    rows.forEach(function (row) {
      seen[row[key]] = true;
    });
    return Object.keys(seen).sort();
  }

  function renderFindings(query) {
    var rows = state.corpus.findings.slice();
    var q = (query.q || "").toLowerCase();
    var question = query.question || "";
    var status = query.status || "";
    var tier = query.tier || "";

    var filtered = rows.filter(function (row) {
      if (question && String(row.question_n) !== question) return false;
      if (status && row.status !== status && !(status === "supersedes" && row.status.indexOf("supersedes:") === 0)) {
        return false;
      }
      if (tier && row.source_tier !== tier) return false;
      if (!q) return true;
      var hay = [row.id, row.claim, row.locator, row.note, row.source_url, row.source_tier, row.status]
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var statuses = uniqueValues(rows, "status");
    var tiers = uniqueValues(rows, "source_tier");

    var html =
      '<p class="kicker">Legacy ledger</p>' +
      "<h1>Findings explorer</h1>" +
      "<p class=\"lede\">Every row below is a real line from <code>research/findings.tsv</code>. There are " +
      rows.length +
      " rows, F001 through F065. Later wiki claims that are not ledger rows are on the wiki pages, not here.</p>" +
      '<form class="explorer-controls" id="findings-form">' +
      '<input type="search" name="q" placeholder="Filter claims, locators, notes…" value="' +
      escapeHtml(query.q || "") +
      '">' +
      '<select name="question"><option value="">All questions</option>' +
      [1, 2, 3, 4, 5, 6, 7, 8]
        .map(function (n) {
          return (
            '<option value="' +
            n +
            '"' +
            (question === String(n) ? " selected" : "") +
            ">Question " +
            n +
            "</option>"
          );
        })
        .join("") +
      "</select>" +
      '<select name="status"><option value="">All statuses</option>' +
      statuses
        .map(function (value) {
          return (
            '<option value="' +
            escapeHtml(value) +
            '"' +
            (status === value ? " selected" : "") +
            ">" +
            escapeHtml(value) +
            "</option>"
          );
        })
        .join("") +
      "</select>" +
      '<select name="tier"><option value="">All tiers</option>' +
      tiers
        .map(function (value) {
          return (
            '<option value="' +
            escapeHtml(value) +
            '"' +
            (tier === value ? " selected" : "") +
            ">" +
            escapeHtml(value) +
            "</option>"
          );
        })
        .join("") +
      "</select>" +
      '<button class="icon-btn" type="submit">Apply</button>' +
      "</form>" +
      "<p>" +
      filtered.length +
      " matching rows.</p>" +
      '<div class="table-wrap findings-desktop"><table class="findings-table"><thead><tr>' +
      "<th>Id</th><th>Q</th><th>Status</th><th>Tier</th><th>Claim</th>" +
      "</tr></thead><tbody>";

    filtered.forEach(function (row) {
      html +=
        "<tr>" +
        '<td><a href="#/findings/' +
        escapeHtml(row.id) +
        '">' +
        escapeHtml(row.id) +
        "</a></td>" +
        "<td>" +
        escapeHtml(row.question_n) +
        "</td>" +
        "<td>" +
        badge(row.status, statusClass(row.status)) +
        "</td>" +
        "<td>" +
        escapeHtml(row.source_tier) +
        "</td>" +
        '<td class="claim-cell">' +
        escapeHtml(row.claim) +
        "</td>" +
        "</tr>";
    });

    html += '</tbody></table></div><div class="finding-cards">';
    filtered.forEach(function (row) {
      html +=
        '<a class="finding-row" href="#/findings/' +
        escapeHtml(row.id) +
        '">' +
        '<div class="claim-meta">' +
        "<strong>" +
        escapeHtml(row.id) +
        "</strong>" +
        badge(row.status, statusClass(row.status)) +
        badge("Q" + row.question_n, "") +
        badge(row.source_tier, "") +
        "</div>" +
        "<p>" +
        escapeHtml(row.claim) +
        "</p>" +
        "</a>";
    });
    html += "</div>";
    return html;
  }

  function renderFinding(id) {
    var row = findingById(id);
    if (!row) return "<p>No ledger row named " + escapeHtml(id) + ".</p>";
    return (
      '<article class="finding-detail">' +
      '<p class="kicker">Ledger row</p>' +
      "<h1>" +
      escapeHtml(row.id) +
      "</h1>" +
      '<div class="claim-meta">' +
      badge(row.status, statusClass(row.status)) +
      badge(row.source_tier, "") +
      badge("cycle " + row.cycle, "") +
      badge("question " + row.question_n, "") +
      "</div>" +
      "<blockquote><p>" +
      escapeHtml(row.claim) +
      "</p></blockquote>" +
      '<dl class="meta-list">' +
      "<dt>Locator</dt><dd>" +
      escapeHtml(row.locator) +
      "</dd>" +
      "<dt>Source</dt><dd><a href=\"" +
      escapeHtml(row.source_url) +
      "\" rel=\"noopener noreferrer\" target=\"_blank\">" +
      escapeHtml(row.source_url) +
      "</a></dd>" +
      "<dt>Note</dt><dd>" +
      escapeHtml(row.note) +
      "</dd>" +
      "</dl>" +
      '<p><a href="#/q/q' +
      escapeHtml(row.question_n) +
      '">Question ' +
      escapeHtml(row.question_n) +
      '</a> · <a href="#/findings">Back to explorer</a></p>' +
      "</article>"
    );
  }

  function renderWikiIndex() {
    return (
      '<p class="kicker">Wiki</p>' +
      '<div class="prose wide">' +
      state.corpus.documents.wikiIndex.html +
      "</div>"
    );
  }

  function renderWikiList(dir) {
    var pages = state.corpus.wiki.filter(function (page) {
      return page.dir === dir;
    });
    var title = dir.charAt(0).toUpperCase() + dir.slice(1);
    var items = pages
      .map(function (page) {
        return (
          "<li><a href=\"" +
          escapeHtml(page.href) +
          "\">" +
          escapeHtml(page.title) +
          "</a><p>" +
          escapeHtml(page.slug) +
          "</p></li>"
        );
      })
      .join("");
    return (
      '<p class="kicker">Wiki</p><h1>' +
      escapeHtml(title) +
      "</h1><p>" +
      pages.length +
      " pages, compiled from <code>research/wiki/" +
      escapeHtml(dir) +
      "/</code>.</p><ul class=\"wiki-list\">" +
      items +
      "</ul>"
    );
  }

  function renderWikiPage(dir, slug) {
    var page = state.corpus.wiki.find(function (item) {
      return item.dir === dir && item.slug === slug;
    });
    if (!page) return "<p>Wiki page not found.</p>";
    return (
      '<p class="kicker">' +
      escapeHtml(page.kind) +
      "</p>" +
      '<article class="prose wide">' +
      page.html +
      "</article>"
    );
  }

  function snippet(text, query) {
    var hay = text || "";
    var idx = hay.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return hay.slice(0, 180);
    var start = Math.max(0, idx - 60);
    return (start ? "…" : "") + hay.slice(start, start + 200) + (start + 200 < hay.length ? "…" : "");
  }

  function searchCorpus(query, type) {
    var q = (query || "").trim().toLowerCase();
    var docs = state.corpus.search;
    if (type && type !== "all") {
      docs = docs.filter(function (doc) {
        return doc.type === type;
      });
    }
    if (!q) return docs.slice(0, 40);
    return docs.filter(function (doc) {
      return (doc.title + " " + doc.text).toLowerCase().indexOf(q) !== -1;
    });
  }

  function renderSearch(query) {
    var q = query.q || "";
    var type = query.type || "all";
    var results = searchCorpus(q, type);
    var pills = Object.keys(TYPE_LABELS)
      .map(function (key) {
        var href = "#/search?q=" + encodeURIComponent(q) + "&type=" + encodeURIComponent(key);
        return (
          '<button type="button" class="' +
          (type === key ? "active" : "") +
          '" data-search-type="' +
          key +
          '">' +
          TYPE_LABELS[key] +
          "</button>"
        );
      })
      .join("");

    var items = results
      .map(function (doc) {
        return (
          "<li><a href=\"" +
          escapeHtml(doc.href) +
          "\">" +
          escapeHtml(doc.title) +
          "</a> " +
          badge(doc.type, "") +
          "<p>" +
          escapeHtml(snippet(doc.text, q)) +
          "</p></li>"
        );
      })
      .join("");

    return (
      '<p class="kicker">Full-text search</p>' +
      "<h1>Search the corpus</h1>" +
      '<form class="explorer-controls" id="search-form">' +
      '<input type="search" name="q" value="' +
      escapeHtml(q) +
      '" placeholder="Search syntheses, findings, sources, entities, concepts">' +
      '<button class="icon-btn" type="submit">Search</button>' +
      "</form>" +
      '<div class="type-pills" id="type-pills">' +
      pills +
      "</div>" +
      "<p>" +
      results.length +
      " results.</p>" +
      '<ul class="search-results">' +
      items +
      "</ul>"
    );
  }

  function renderDocument(key, kicker) {
    var doc = state.corpus.documents[key];
    return (
      '<p class="kicker">' +
      escapeHtml(kicker) +
      "</p>" +
      '<article class="prose wide">' +
      doc.html +
      "</article>"
    );
  }

  function setActiveNav(route) {
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("data-nav") === route);
    });
    document.querySelectorAll("#question-nav a").forEach(function (link) {
      var href = link.getAttribute("href") || "";
      link.classList.toggle("active", href === "#/q/" + route);
    });
  }

  function render() {
    if (!state.corpus) return;
    var route = parseHash();
    var parts = route.parts;
    var html = "";
    var nav = "home";

    if (parts.length === 0) {
      html = renderHome();
      nav = "home";
    } else if (parts[0] === "q" && parts[1]) {
      html = renderQuestion(parts[1]);
      nav = parts[1];
    } else if (parts[0] === "findings" && parts[1]) {
      html = renderFinding(parts[1]);
      nav = "findings";
    } else if (parts[0] === "findings") {
      html = renderFindings(route.query);
      nav = "findings";
    } else if (parts[0] === "wiki" && parts[1] && parts[2]) {
      html = renderWikiPage(parts[1], parts[2]);
      nav = parts[1];
    } else if (parts[0] === "wiki" && parts[1]) {
      html = renderWikiList(parts[1]);
      nav = parts[1];
    } else if (parts[0] === "wiki") {
      html = renderWikiIndex();
      nav = "wiki";
    } else if (parts[0] === "brief") {
      html = renderDocument("brief", "Research brief");
      nav = "brief";
    } else if (parts[0] === "log") {
      html = renderDocument("findingsLog", "Cycle log");
      nav = "log";
    } else if (parts[0] === "wiki-log") {
      html = renderDocument("wikiLog", "Wiki log");
      nav = "wiki";
    } else if (parts[0] === "search") {
      html = renderSearch(route.query);
      nav = "search";
    } else {
      html = "<h1>Page not found</h1><p><a href=\"#/\">Return home</a></p>";
    }

    $("app").innerHTML = html;
    setActiveNav(nav);
    bindPageForms();
    closeSearchPanel();
    closeMobileNav();
    window.scrollTo(0, 0);
  }

  function closeMobileNav() {
    $("sidenav").classList.remove("open");
    $("nav-toggle").setAttribute("aria-expanded", "false");
  }

  function bindPageForms() {
    var findingsForm = $("findings-form");
    if (findingsForm) {
      function applyFindingsFilters() {
        var data = new FormData(findingsForm);
        var params = [];
        ["q", "question", "status", "tier"].forEach(function (key) {
          var value = String(data.get(key) || "").trim();
          if (value) params.push(encodeURIComponent(key) + "=" + encodeURIComponent(value));
        });
        location.hash = "#/findings" + (params.length ? "?" + params.join("&") : "");
      }
      findingsForm.addEventListener("submit", function (event) {
        event.preventDefault();
        applyFindingsFilters();
      });
      findingsForm.querySelectorAll("select").forEach(function (select) {
        select.addEventListener("change", applyFindingsFilters);
      });
    }

    var searchForm = $("search-form");
    if (searchForm) {
      searchForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var q = String(new FormData(searchForm).get("q") || "").trim();
        var current = parseHash();
        location.hash =
          "#/search?q=" + encodeURIComponent(q) + "&type=" + encodeURIComponent(current.query.type || "all");
      });
    }

    var pills = $("type-pills");
    if (pills) {
      pills.addEventListener("click", function (event) {
        var button = event.target.closest("button[data-search-type]");
        if (!button) return;
        var current = parseHash();
        location.hash =
          "#/search?q=" +
          encodeURIComponent(current.query.q || "") +
          "&type=" +
          encodeURIComponent(button.getAttribute("data-search-type"));
      });
    }
  }

  function fillQuestionNav() {
    $("question-nav").innerHTML = state.corpus.questions
      .map(function (q) {
        return (
          "<li><a href=\"#/q/" +
          q.id +
          '"><span class="q-num">Q' +
          q.n +
          "</span>" +
          escapeHtml(q.short) +
          "</a></li>"
        );
      })
      .join("");
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    var label = document.querySelector("#theme-toggle .theme-label");
    if (label) label.textContent = theme === "dark" ? "Light" : "Dark";
    try {
      localStorage.setItem("proofs-theme", theme);
    } catch (err) {}
  }

  function closeSearchPanel() {
    var panel = $("search-panel");
    panel.hidden = true;
    panel.innerHTML = "";
  }

  function updateSearchPanel(value) {
    var panel = $("search-panel");
    var q = value.trim();
    if (q.length < 2) {
      closeSearchPanel();
      return;
    }
    var results = searchCorpus(q, "all").slice(0, 8);
    if (!results.length) {
      panel.innerHTML = "<p class=\"muted\">No matches.</p>";
      panel.hidden = false;
      return;
    }
    panel.innerHTML = results
      .map(function (doc) {
        return (
          "<a href=\"" +
          escapeHtml(doc.href) +
          "\"><strong>" +
          escapeHtml(doc.title) +
          "</strong><div class=\"muted\">" +
          escapeHtml(doc.type) +
          "</div></a>"
        );
      })
      .join("");
    panel.hidden = false;
  }

  function bindChrome() {
    $("theme-toggle").addEventListener("click", function () {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    $("nav-toggle").addEventListener("click", function () {
      var open = $("sidenav").classList.toggle("open");
      $("nav-toggle").setAttribute("aria-expanded", open ? "true" : "false");
    });

    $("sidenav").addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMobileNav();
    });

    $("global-search").addEventListener("input", function (event) {
      updateSearchPanel(event.target.value);
    });

    $("global-search").addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        var q = event.target.value.trim();
        location.hash = "#/search?q=" + encodeURIComponent(q) + "&type=all";
      }
      if (event.key === "Escape") closeSearchPanel();
    });

    document.addEventListener("click", function (event) {
      if (!event.target.closest(".search-wrap") && !event.target.closest("#search-panel")) {
        closeSearchPanel();
      }
    });

    window.addEventListener("hashchange", render);
  }

  function boot() {
    var stored = "light";
    try {
      stored = localStorage.getItem("proofs-theme") || "";
    } catch (err) {}
    if (stored !== "dark" && stored !== "light") {
      stored = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    applyTheme(stored);
    bindChrome();

    fetch("./data/corpus.json")
      .then(function (response) {
        if (!response.ok) throw new Error("Could not load corpus.json");
        return response.json();
      })
      .then(function (corpus) {
        state.corpus = corpus;
        fillQuestionNav();
        if (!location.hash) location.hash = "#/";
        else render();
      })
      .catch(function (err) {
        $("app").innerHTML = '<p class="error">' + escapeHtml(err.message) + "</p>";
      });
  }

  boot();
})();
