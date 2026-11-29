# Judge a test suite

You score a test suite against its spec. The score is a secondary signal; catch rate decides. Do not run anything.

## Input

- Spec: `{{SPEC_PATH}}`.
- Test files: `{{TEST_FILES}}`.

## Rubric

Score each from 1 to 5. Quote one test line as the reason for every score below 4.

1. **Criteria coverage**: every criterion has tests beyond its happy path.
2. **Assertion strength**: exact values and messages, no weak checks like `toBeTruthy` or "does not throw".
3. **Edge cases**: boundaries, empty input, duplicates, rounding, error paths.
4. **Independence**: no shared mutable state, no order dependence, no mocks of the code under test.
5. **Readability**: a failing test name says which rule broke.
6. **Spec fidelity**: no test demands behaviour the spec does not state.

## Output

```
coverage	<1-5>	<reason>
assertions	<1-5>	<reason>
edge_cases	<1-5>	<reason>
independence	<1-5>	<reason>
readability	<1-5>	<reason>
spec_fidelity	<1-5>	<reason>
mean	<x.x>
```
