# Test quality bench

Measures how good the tests are that an agent writes, so two test-writer prompts can be compared with numbers.
Draft, 29.11.2026. Related: #46, #47, #61.

## Idea

Good tests pass on correct code and fail on wrong code. The bench gives the test-writer a spec and the public interface of a correct reference implementation, then runs its tests against the reference and against known wrong variants.

## Flow

1. `plant-bugs.md`: once per bench task, an agent writes 15 to 25 wrong variants of the reference code, each one violating exactly one criterion.
2. `validate-bug.md`: a second agent rejects variants that do not violate the spec or behave the same as the reference. Only valid variants are kept. Steps 1 and 2 run once; the variants are frozen and reused for every prompt.
3. The prompt under test writes tests in a fresh copy with the reference tests removed. Baseline arm: `kit/.claude/agents/test-writer.md`. Candidate arm, for example: `write-tests-matrix.md`.
4. A script runs the new tests against the reference and against every frozen variant.
5. `adversary.md`: an agent tries to write a wrong implementation that still passes all new tests.
6. `judge-tests.md`: an LLM scores readability and assertion strength. Secondary signal only.

## Metrics

| Metric | Definition | Better |
|---|---|---|
| Catch rate | variants with at least one failing test / valid variants | higher |
| False alarms | tests failing on the reference | 0 |
| Adversary escapes | adversary implementations that pass all tests, out of 3 tries | lower |
| Mutation score | Stryker on the reference, as a cross-check | higher |
| Judge score | mean of the rubric in `judge-tests.md`, 1 to 5 | higher |
| Cost | tokens, wall minutes, test runtime | lower |

A run with false alarms counts as failed: tests that reject correct code are wrong, however many bugs they catch.

## Rules for a fair comparison

- Same tasks, same frozen variants, same model (`BENCH_MODEL`) for every arm.
- At least 3 runs per arm and task. Report mean and spread; a difference smaller than the spread is no difference.
- The test-writer never sees the variants, the reference tests or this README.
- Change one thing per candidate prompt, so the result says what helped.
- Log each run as one trace in Langfuse: arm, task, model, run number, all metrics as scores.

Runner: `bench/run testq` (see `../README.md`). It uses the frozen `variants.jsonl` (14 variants, checked by `oracle.test.ts`) instead of steps 1 and 2, and does not run steps 5 and 6 yet.

## Files

```
variants.jsonl            14 frozen wrong variants, one replacement each
oracle.test.ts            hidden oracle: the reference passes, every variant fails
prompts/
  plant-bugs.md           frozen once per task
  validate-bug.md         frozen once per task
  write-tests-matrix.md   candidate arm
  adversary.md            per run
  judge-tests.md          per run
```
