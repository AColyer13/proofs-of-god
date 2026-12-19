# Research agents

This file governs work under `research/`. Application code under `src/` is outside this workflow.

## Immutable provenance

Do not edit, reformat, rename, or regenerate these files:

- `research/research-brief.md`
- `research/findings.tsv`
- `research/findings-log.md`

They are the legacy ledger. Cite them from the wiki. Leave every existing line as it was written.

## Who may write

| Path | Writer | Rule |
| --- | --- | --- |
| `research/raw/` | Human | Agents read it only. Files here are immutable. Agents do not add, edit, rename, or delete them, and do not download or copy sources into this directory. The tracked `.gitkeep` only marks the empty directory. It is not a source. |
| `research/wiki/` | Agent | Agents may read and write pages, `index.md`, and append-only `log.md`. |
| `research/program.md` | Human | Agents read it only. |
| `research/lab/prepare.py` | Human | Agents read it only. This is the harness. |
| `research/lab/train.py` | Agent, after the human gate is approved | The only mutable experiment script. |
| `research/lab/results.tsv` | Agent, append only, after a real approved run | Untracked. Five columns. |

While `program.md` is DRAFT or BLOCKED, leave `lab/train.py` on the fail-closed guard. The initial seed of that file is the UNCONFIGURED script.

`research/.gitignore` ignores `lab/results.tsv`, `results.tsv`, `__pycache__/`, `*.py[cod]`, `.venv/`, `venv/`, `.env`, `.DS_Store`, `.idea/`, and `.vscode/`.

## Evidence

Link wiki pages as `[[page-slug]]`. The slug is the filename without `.md`.

A locator names the work, the edition or translation, and the page, section, or official table, together with the URL of the file that was opened. A KEEP requires that locator and a Tier-1 reading.

Tier-1 is the primary text, a scholarly translation of the cited section, a peer-reviewed results passage, or the official survey tables.

- KEEP a claim only when this ingest opened a Tier-1 source for the cited passage.
- CONTESTED: when two Tier-1 sources directly contradict each other, record both sides and keep both pages.
- DROP a claim that rests on an encyclopedia paraphrase, a lecture note, an SEO or apologetics summary, a search snippet, or a citation that was not opened. Leave a visible record of the dropped claim and its locator.
- SUPERSEDED: keep the earlier claim and the later row whose status is `supersedes:<id>`. Do not delete the earlier claim.

## Legacy ledger

Rows F001–F065 are LEGACY-UNVERIFIED. The status column in `findings.tsv` is provenance from the earlier cycles. A legacy status of `kept` is not a wiki KEEP. Promote a legacy claim only after the original is opened again and a new log line records that ingest.

F007 remains in the ledger with status `kept`. F055 records `supersedes:F007`. Both stay.

## Wiki

- `wiki/sources/` — one page per work
- `wiki/concepts/` — one page per idea
- `wiki/entities/` — one page per person
- `wiki/syntheses/` — ledger index and one page per legacy question
- `wiki/index.md` — sections Sources, Concepts, Entities, and Syntheses, each alphabetized by slug
- `wiki/log.md` — append-only

Log line format:

```text
YYYY-MM-DD HH:MM | [INGEST|QUERY|LINT] | target | summary
```

Write INGEST when a source is taken into the wiki, QUERY when the wiki is used to answer a question, and LINT when the wiki or lab is checked. Do not edit a log line after it is written.

When `research/raw/` has no file for a cited work, the source page says the raw file is missing.

## Program and lab

`program.md` stays DRAFT and BLOCKED until a human approves all six gates: objective, metric, dataset, harness, time, and memory.

Until that approval, `lab/prepare.py` and `lab/train.py` stay UNCONFIGURED and exit 2. Run no experiment. Invent no metric. Append no results row. Acquire no raw source, and alter none.

`lab/results.tsv` header, tab-separated:

```text
commit	metric	memory_gb	status	description
```

`commit` is the git commit of the run. `metric` is the approved metric. `memory_gb` is the measured gigabytes. `status` is the run outcome. `description` is one line on what changed in `train.py`. Append a row only after an approved run.

## Standing limits

- The legacy ledger stays byte-for-byte.
- Application files stay out of research edits.
- No destructive git reset, no shared-history rewrite, no push to `main`, and no merge from this workflow.
