#!/usr/bin/env python3
"""Sole mutable experiment script. Fail-closed while the program is unconfigured.

Leave this guard in place until a human has approved objective, metric,
dataset, harness, time, and memory in research/program.md. This file does
not invent a metric and does not append to lab/results.tsv.
"""

from __future__ import annotations

import sys

STATUS = "UNCONFIGURED"

MESSAGE = (
    "UNCONFIGURED: research/program.md is DRAFT/BLOCKED. "
    "train.py exits 2. It does not run an experiment, write a metric, "
    "or append to lab/results.tsv until a human approves objective, metric, "
    "dataset, harness, time, and memory."
)


def main() -> int:
    sys.stderr.write(MESSAGE + "\n")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
