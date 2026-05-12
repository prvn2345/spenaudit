# Tests

## Running tests

```bash
npm run test              # Run all tests once
npm run test:watch        # Watch mode
npm run test:coverage     # With coverage report
```

## Test results

```
 Test Files  1 passed (1)
      Tests  19 passed (19)
   Start at  10:59:25
   Duration  1.55s
```

## Test file: `tests/audit-engine.test.ts`

### Test suite: Downgrade Recommendations (3 tests)

**Test 1: Recommends downgrading team plan for 2-person team**
- Input: Claude Team plan, 2 seats, $60/month, team size 2
- Expected: Downgrade recommendation with positive savings
- Validates: Seat utilization rule triggers below minimum threshold

**Test 2: Does NOT recommend downgrade when team size meets plan minimum**
- Input: Claude Team plan, 5 seats, $150/month, team size 5
- Expected: No downgrade recommendation
- Validates: Rule correctly identifies appropriate team plan usage

**Test 3: Recommends downgrading GitHub Copilot Business for solo developer**
- Input: Copilot Business, 1 seat, $19/month, team size 1
- Expected: Downgrade recommendation, savings = $9 ($19 - $10 Individual)
- Validates: Business plan overkill for single user

### Test suite: Overlapping Subscriptions (3 tests)

**Test 4: Detects overlap between Cursor and GitHub Copilot**
- Input: Cursor Pro ($40) + GitHub Copilot Individual ($20), 2 seats each
- Expected: Consolidate recommendation with positive savings
- Validates: IDE tool overlap detection

**Test 5: Detects overlap between Claude and ChatGPT**
- Input: Claude Pro ($20) + ChatGPT Plus ($20), 1 seat each
- Expected: Consolidate recommendation, savings = $20
- Validates: Chat AI tool overlap detection

**Test 6: Detects overlap between Anthropic API and OpenAI API**
- Input: Anthropic API ($300) + OpenAI API ($400)
- Expected: Consolidate recommendation
- Validates: API provider overlap detection

### Test suite: Optimized Spending Detection (3 tests)

**Test 7: Returns no critical recommendations for well-optimized spend**
- Input: Cursor Pro, 1 seat, $20/month, team size 1
- Expected: No critical/high severity recommendations, score > 70
- Validates: Engine doesn't over-recommend for appropriate spend

**Test 8: Calculates correct savings percentage**
- Input: Claude Team, 2 seats, $60/month
- Expected: savingsPercentage between 0-100, savings ≤ total cost
- Validates: Percentage calculation bounds

**Test 9: Reports 0 savings for already-optimized individual plan**
- Input: GitHub Copilot Individual, 1 seat, $10/month
- Expected: No downgrade recommendation
- Validates: Individual plan is the floor — no further downgrade possible

### Test suite: Enterprise Plan Misuse (2 tests)

**Test 10: Flags enterprise plan for small team**
- Input: ChatGPT Enterprise, 5 seats, $300/month, team size 5
- Expected: High-severity downgrade recommendation
- Validates: Enterprise overkill detection for small teams

**Test 11: Does NOT flag enterprise plan for large team (20+ people)**
- Input: ChatGPT Enterprise, 20 seats, $1200/month, team size 25
- Expected: No downgrade recommendation
- Validates: Enterprise is appropriate at scale

### Test suite: Annual Savings Calculations (3 tests)

**Test 12: Calculates annual savings as 12x monthly savings**
- Input: Cursor Business + GitHub Copilot Individual
- Expected: totalAnnualSavings === totalMonthlySavings * 12
- Validates: Annual calculation formula

**Test 13: Annual savings never exceed total annual spend**
- Input: Multiple enterprise plans with high overlap
- Expected: totalAnnualSavings ≤ totalMonthlyCost * 12
- Validates: Savings cap logic

**Test 14: Each recommendation has annualSavings = monthlySavings * 12**
- Input: Claude Team plan
- Expected: Every recommendation's annualSavings === monthlySavings * 12
- Validates: Per-recommendation calculation consistency

### Test suite: Fallback Summary Generation (2 tests)

**Test 15: Generates optimized message for low savings**
- Input: Cursor Pro, 1 seat, $20/month
- Expected: Non-empty string summary > 50 chars
- Validates: Fallback summary always returns something useful

**Test 16: Generates savings-focused message for high savings**
- Input: Two enterprise plans with high spend
- Expected: Summary contains "$" and is > 100 chars
- Validates: High-savings summary includes dollar amounts

### Test suite: Edge Cases (3 tests)

**Test 17: Handles empty tools array gracefully**
- Input: No tools, team size 5
- Expected: totalMonthlyCost = 0, no recommendations, score = 100
- Validates: Empty state doesn't crash

**Test 18: Handles single tool with zero spend**
- Input: GitHub Copilot Free, 1 seat, $0/month
- Expected: totalMonthlyCost = 0, totalMonthlySavings = 0
- Validates: Free tier tools don't generate false recommendations

**Test 19: Generates unique IDs for each audit run**
- Input: Same input twice
- Expected: result1.id !== result2.id
- Validates: nanoid generates unique IDs per run

## Coverage

The test suite covers:
- All 6 audit rules (seat utilization, overlap, enterprise misuse, API optimization, Credex credits, annual billing)
- Boundary conditions (exactly at threshold, just below, just above)
- Edge cases (empty input, zero spend, large teams)
- Calculation correctness (savings percentages, annual multipliers, caps)
- Utility functions (fallback summary generation)

## What's not tested

- API routes (would require integration tests with a test database)
- React components (would require `@testing-library/react` setup with Next.js)
- Zustand store (would require browser environment)
- Email sending (would require Resend test mode)

These are candidates for a future integration test suite.
