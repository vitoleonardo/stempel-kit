# Write tests: matrix first (candidate arm)

You write tests for a feature from its spec. You may read the public interface, not the bodies of the functions.

## Input

- Spec: `{{SPEC_PATH}}`.
- Public interface: `{{INTERFACE}}` (exported names, signatures, types, the UI entry point).
- Test conventions: `.claude/rules/testing.md`.

## Step 1: the matrix

Before any test, write `.work/test-matrix.md`: one table per acceptance criterion, one row per case.

Every criterion gets a row for each of these, or the row says `n/a: <reason>`:

| Case | Example |
|---|---|
| Happy path | the example in the criterion |
| Boundaries | 0, 1, the smallest and largest allowed value, one past each |
| Empty and missing | empty list, empty string, missing field |
| Invalid input | wrong type, wrong format, negative, too long |
| Duplicates and order | repeated entries, the same input in another order |
| Rounding and units | remainders, the unit stated in the spec |
| Error path | each external call failing |
| Invariant | one rule that holds for every input |

Each row names the input and the exact expected output. "Works" or "no error" is not an expected output.

## Step 2: the tests

- One test per matrix row that is not `n/a`. Name: `<criterion ID>: <case>`.
- Assert exact values: the full result, the exact message, the exact count. Never only `toBeDefined`, `toBeTruthy` or "does not throw".
- One behaviour per test. Arrange, act, assert, nothing else.
- Write the invariant row as a property test with `{{PROPERTY_TOOL}}`, at least 200 runs.
- Mock only network, clock, randomness and file system.
- Derive every expected value from the spec. If the spec does not decide a case, write `n/a: spec does not decide <what>` in the matrix and no test.

## Step 3: check yourself

For each test, ask: which wrong implementation would this test catch that no other test catches? Delete tests with no answer. Add a test for any criterion where you can imagine a plausible wrong implementation that passes everything.

Run `.claude/bin/check test-related <test files>`.

## Return

```
Matrix rows: <n> (n/a: <n>)
Tests written: <n> in <files>
Property tests: <n>
Spec gaps: <none, or the cases the spec does not decide>
```
