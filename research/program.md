# Research program

Status: DRAFT

Lab: BLOCKED

## Human gate

The lab stays blocked until a human approves every row below. `lab/prepare.py` and `lab/train.py` exit 2 with status UNCONFIGURED while any row is unapproved. They do not treat a phrase in this file as a switch.

| Gate | State |
| --- | --- |
| Objective | UNAPPROVED |
| Metric | UNAPPROVED |
| Dataset | UNAPPROVED |
| Harness | UNAPPROVED |
| Time | UNAPPROVED |
| Memory | UNAPPROVED |

## Objective

UNAPPROVED. No lab objective is authorized.

The eight questions in `research/research-brief.md` are the legacy scope of the immutable ledger. They are a record of what the ledger asked. They are not an approved experiment objective.

## Metric

UNAPPROVED. No metric is defined. No metric value is recorded in `lab/results.tsv`.

## Dataset

UNAPPROVED. `research/raw/` contains no primary source. The cited works are missing raw. This program does not authorize acquiring or altering raw sources.

## Harness

UNAPPROVED. `lab/prepare.py` is the human read-only harness. The checked-in harness is fail-closed and exits 2.

## Time

UNAPPROVED. No time budget is set.

## Memory

UNAPPROVED. No memory ceiling is set. The `memory_gb` column has no value.

## Results schema

`lab/results.tsv` is append-only and untracked. The header is tab-separated, with five columns in this order and no others:

```text
commit	metric	memory_gb	status	description
```

This draft writes no data row.

## Wiki disposition of the legacy ledger

Rows F001–F065 are seeded into `research/wiki/` as LEGACY-UNVERIFIED. A legacy status of `kept` waits until the original is opened again. The evidence rules are in `research/AGENTS.md`.
