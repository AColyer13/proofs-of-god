# Arguments for the existence of God

A source-driven account of classical and contemporary arguments for the existence of God. The site records what named authors state as premises and conclusions, what named critics state as objections, and what the 2020 PhilPapers Survey measured. It does not decide whether God exists.

The published monograph is a zero-dependency static site compiled from the real research files:

- `research/research-brief.md`
- `research/findings.tsv` (ledger rows F001–F065)
- `research/findings-log.md`
- `research/wiki/` (9 syntheses, 21 sources, 16 entities, 13 concepts, plus the wiki index)

## Build

Node.js is the only requirement. No npm packages are used.

```bash
node scripts/build.js
```

The compiler writes `_site/` with an allowlist of site assets, `_site/.nojekyll`, relative `./` asset paths, and hash routing (`#/...`) so the same files work at the repository root or under `https://acolyer13.github.io/proofs-of-god/`.

Open `_site/index.html` through a local static server, for example:

```bash
python3 -m http.server 4173 --directory _site
```

Then visit `http://localhost:4173/#/`.

## Site map

| Hash route | Page |
| --- | --- |
| `#/` | Home, with the eight questions and the 2020 survey figures |
| `#/q/q1` … `#/q/q8` | One page per brief question, with named authors beside named critics |
| `#/findings` | Filterable explorer of every `findings.tsv` row |
| `#/findings/F001` | One ledger row |
| `#/wiki` | Wiki index |
| `#/wiki/syntheses/q1-anselm-proslogion-2-3` | A compiled wiki page |
| `#/search?q=Anselm` | Full-text search with type filters |
| `#/brief` | Research brief |
| `#/log` | Cycle log |

## GitHub Pages

`.github/workflows/pages.yml` builds on every push to `main`, on pull requests, and on manual dispatch. Pull-request runs compile and verify `_site/` without calling the Pages deploy actions, so checks can pass before Pages is enabled. After Pages is enabled, a push to `main` publishes `_site/`.
