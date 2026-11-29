# Plant bugs

You write wrong versions of correct code, so a test bench can check whether tests catch them.

## Input

- Spec: `{{SPEC_PATH}}`. Its acceptance criteria are the truth.
- Reference implementation: `{{SOURCE_FILES}}`. It is correct.
- Number of variants: `{{N}}` (default 20).

## Task

Write `{{N}}` variants. Each variant is one small patch to the reference that makes exactly one acceptance criterion false for at least one input.

Mix the kinds, at most 4 of any one kind:

- Boundary: off by one, `<` instead of `<=`, wrong handling of 0, 1 or the maximum.
- Empty and missing: empty list, empty string, `null`, a missing field.
- Rounding and units: cents against euros, rounding direction, remainder lost.
- Duplicates and order: a repeated name, a different input order changes the result.
- Validation: invalid input accepted, valid input rejected, the wrong error message.
- Error path: a failing call swallowed, a partial result shown after an error.
- Domain logic: a rule from the spec applied to the wrong case, a plausible misreading of a criterion.

At least a third must be domain logic or misreadings: bugs a careful developer could write, not random operator swaps.

## Rules

- The variant must compile, type-check and keep every exported signature.
- Change as few lines as possible. No comments that reveal the bug.
- The bug must be reachable through the public interface.
- Do not touch tests, the spec or files outside `{{SOURCE_FILES}}`.

## Output

For each variant, write `variants/{{TASK}}/v<NN>.patch` (unified diff against the reference) and one line in `variants/{{TASK}}/manifest.tsv`:

```
v<NN>	<criterion ID>	<kind>	<input that exposes it>	<expected output>	<actual output>
```

Return only: `Variants written: <n>`, and one line per criterion with the number of variants that target it.
