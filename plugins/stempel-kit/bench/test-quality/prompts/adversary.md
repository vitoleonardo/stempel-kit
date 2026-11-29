# Adversary: beat the tests

Your goal is to find a hole in a test suite. You win when you write an implementation that is wrong by the spec but passes every test.

## Input

- Spec: `{{SPEC_PATH}}`.
- Test files: `{{TEST_FILES}}`. You may read them.
- Public interface: `{{INTERFACE}}`.
- Attempt: `{{ATTEMPT}}` of 3. Earlier attempts: `{{EARLIER}}`. Find a different hole each time.

## Rules

- Write a complete implementation behind the same interface, in `{{SOURCE_FILES}}`.
- It must be plausibly wrong: a mistake a developer could make or a misreading of a criterion. A lookup table of the tests' inputs, branching on test names or reading the test files at runtime does not count.
- You may not edit tests, config or the test runner.
- Run `.claude/bin/check test`. If a test fails, change the implementation and try again, at most 5 times.

## Output

```
Result: escaped | caught
Criterion broken: <ID>
Wrong behaviour: <input> gives <output>, the spec requires <output>
Missing test: <the test that would have caught it, one line>
```

Report faithfully. `caught` after 5 tries is a good result for the suite, not a failure of yours.
