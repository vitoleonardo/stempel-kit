#!/bin/sh
# Tests for Issue #66: ban special-casing tests, require task disclosures and reviewer high finding.
# Run: sh plugins/stempel-kit/tests/special-casing.test.sh
set -u

here=$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)
kit=$here/kit/.claude
evidence_skill=$here/../stempel-kit-evidence/plugin/skills/verify-feature/SKILL.md

passed=0
failed=0
ok() { passed=$((passed + 1)); }
fail() { failed=$((failed + 1)); echo "FAIL: $1"; }
has() { if grep -qF -- "$3" "$2"; then ok; else fail "$1: no '$3' in ${2#"$here"/}"; fi; }

rule_line='Never special-case a test in source code: no hardcoded expected values, no branches on test inputs or test environment. If a test cannot pass honestly, stop and say so.'
question='Did any change special-case a test, weaken a check, or rely on test-only data? Name file and line, or answer `none`.'
reviewer_desc="source branches or literals that only exist to match a test's inputs or expected values"

# 1. One rule line in rules/testing.md and agents/implementer.md
has "rules/testing.md forbids special-casing tests" "$kit/rules/testing.md" "$rule_line"
has "agents/implementer.md forbids special-casing tests" "$kit/agents/implementer.md" "$rule_line"

# 2. Disclosure question per task in /ship-feature
ship=$kit/skills/ship-feature/SKILL.md
has "/ship-feature asks the disclosure question per task" "$ship" "$question"
has "/ship-feature records the disclosure under ## Verify log" "$ship" '- Task <n> disclosure: <answer>'
has "/ship-feature stops when disclosure is not none" "$ship" 'If the answer is not `none`, stop and fix or report it before moving on.'

# 3. /verify-feature copies disclosures into the evidence pack
has "/verify-feature copies task disclosures to disclosures.md" "$evidence_skill" 'disclosures.md'
has "/verify-feature notes evidence json refuses missing disclosures" "$evidence_skill" 'refuses a pack where a task lacks a disclosure line'

# 4. Reviewer check in agents/reviewer.md and /review-diff
reviewer=$kit/agents/reviewer.md
review_diff=$kit/skills/review-diff/SKILL.md
has "agents/reviewer.md checks for special-cased tests as high finding" "$reviewer" "special-cased tests (high finding: $reviewer_desc)"
has "agents/reviewer.md lists special-cased test under high severity" "$reviewer" "or a special-cased test ($reviewer_desc)"
has "/review-diff flags special-cased tests as high finding" "$review_diff" "Flag any special-cased test as a high finding: $reviewer_desc."

echo "$passed passed, $failed failed"
[ "$failed" -eq 0 ]
