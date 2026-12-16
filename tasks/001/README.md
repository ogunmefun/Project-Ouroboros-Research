# Task 001 — Mnemosyne: Persistent Memory Prototype

**Level:** introductory · Python 3.11+ · no external dependencies

Build a small command-line program that remembers fictional facts between separate runs. This is an independent prototype, not Alexandria's production memory engine.

## Required interface

Run from the repository root. The explicit --file option selects the JSON data file. Implement these commands in tasks/001/memory.py:

- `python tasks/001/memory.py --file demo.json remember color blue` → prints OK; creates a new fact.
- `python tasks/001/memory.py --file demo.json recall color` → prints blue.
- `python tasks/001/memory.py --file demo.json correct color green` → prints OK; replaces an existing value.
- `python tasks/001/memory.py --file demo.json forget color` → prints OK; deletes an existing fact.
- Recalling, correcting or forgetting a missing key prints NOT FOUND and exits with status 1.
- Remembering an existing key prints EXISTS and exits with status 1; preserve the old value.
- Successful commands exit with status 0. Keys are case-sensitive; values may contain spaces when quoted. Store a JSON object mapping string keys to string values. A missing file is an empty store; malformed JSON or a non-object/non-string mapping must fail nonzero without overwriting the file.
- Do not use real personal information, secrets, cloud services or paid APIs.

## Getting started

Install Python 3.11 or newer, Git, and optionally VS Code. Accept the repository invitation first. In your terminal:

```sh
git clone https://github.com/ogunmefun/Project-Ouroboros-Research.git
cd Project-Ouroboros-Research
git switch task/001-mnemosyne
python -m unittest discover -s tasks/001 -v
```

On Windows use py -3 instead of python if necessary. On macOS/Linux use python3 if necessary. The starter runs but deliberately does not implement memory operations; the acceptance tests are expected to fail initially.

Use your own AI assistant to understand the task, design a solution, implement it and troubleshoot. Ask it to explain unfamiliar commands. You are responsible for the result. Do not ask the maintainer to solve it for you.

## Submission

Edit memory.py, complete SUBMISSION.md, run the automated tests and demonstrate the CLI manually. Do not change the supplied tests to make them pass. Stage only your intended files:

```sh
git add tasks/001/memory.py tasks/001/SUBMISSION.md
git commit -m "Implement Task 001 persistent memory"
git push origin task/001-mnemosyne
```

The existing draft pull request will update automatically. Comment with your test output, then mark it ready for review if available. Do not merge it yourself. If push access is missing, ask the owner for access to this research repository only.

## Evaluation (100 points)

| Criterion | Points |
|---|---:|
| Runnable CLI and correct exit codes | 20 |
| Remember and duplicate protection | 15 |
| Recall and missing keys | 15 |
| Correction | 15 |
| Deletion | 10 |
| Persistence and safe handling of invalid data | 15 |
| Explanation, reproducible evidence and AI disclosure | 10 |

Passing requires all supplied tests, a working manual demonstration and maintainer review. Additional independent cases may be used.
