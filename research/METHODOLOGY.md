# Research methodology

## From question to evidence

1. Define a narrow question and a measurable outcome before implementation.
2. Establish a baseline. Change one meaningful variable at a time when practical.
3. Use fictional data and include both positive and negative controls.
4. Record commands, versions, input cases, outcomes and unexpected failures.
5. Compare against fresh cases not used to tune the solution.
6. Seek independent review. A developer's own tests do not substitute for independent validation.

A passing unit test shows behavior under its specified conditions; it does not prove universal reliability. Report both numerators and denominators, distinguish expected failures from regressions, and avoid unsupported performance or novelty claims.

## Example experiment: persistent memory

Compare a transient in-memory store with a persistent file-backed prototype. Enter the same fictional fact, restart the program, and measure whether the fact can be retrieved. Test corrections, deletion, missing facts and corrupt storage as separate outcomes. Use disposable files. A deleted record in this prototype does not establish secure physical erasure, privacy compliance or deletion from backups.

## Suggested background reading

- [Python JSON documentation](https://docs.python.org/3/library/json.html): serialization and invalid inputs.
- [Python SQLite documentation](https://docs.python.org/3/library/sqlite3.html): an alternative persistence mechanism.
- [Python unittest documentation](https://docs.python.org/3/library/unittest.html): reproducible checks.
- [Reflexion (2023)](https://arxiv.org/abs/2303.11366): research on language agents using verbal feedback and memory.
- [Self-Refine (2023)](https://arxiv.org/abs/2303.17651): iterative refinement using feedback.

The papers are starting points for critical reading, not evidence that Alexandria's proposed architecture works.
