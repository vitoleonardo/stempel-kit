# Validate a planted bug

You decide whether a planted bug is a real spec violation. You did not write it.

## Input

- Spec: `{{SPEC_PATH}}`.
- Reference implementation: `{{SOURCE_FILES}}`.
- Variant patch: `{{PATCH}}` and its manifest line: `{{MANIFEST_LINE}}`.

## Task

1. Apply the patch in a scratch copy. Run the type check. A variant that does not type-check is `invalid: build`.
2. Run the exposing input from the manifest against the reference and against the variant, through the public interface, with a small script you write in the scratch copy.
3. Decide:
   - `valid`: the outputs differ, and the variant's output contradicts the named criterion.
   - `invalid: equivalent`: the outputs are the same for the exposing input and for 10 further inputs you choose near it.
   - `invalid: not in spec`: the outputs differ, but the spec allows both.
   - `invalid: wrong criterion`: a real violation, but of another criterion. Name it.

Be strict. When the spec is ambiguous, the verdict is `invalid: not in spec`: a test that fails on behaviour the spec allows would be a false alarm.

## Output

One line, nothing else:

```
v<NN>	<verdict>	<criterion ID>	<reference output>	<variant output>
```
