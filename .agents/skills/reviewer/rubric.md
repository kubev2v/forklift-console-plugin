# PR review evidence rubric

Use this rubric to review AI-generated and human-written changes. Strictness
controls breadth, not proof: even `light` findings need concrete evidence.

## Evidence levels

- **0 — Not checked:** the perspective did not inspect the dimension.
- **1 — Asserted:** the review says the area is fine without evidence.
- **2 — Verified:** the finding points to exact code, behavior, or test evidence.

Only level-2 findings may be posted. Prefer this inline shape:

```text
**[Perspective]** <impact>. Evidence: <path:line or observed behavior>. Fix: <testable change>.
```

If a concern cannot be verified from the diff and available context, ask a
question or omit it. `findings: []` is valid; do not invent findings to satisfy
strictness.

## Forklift dimensions

### Resource lifecycle

**Question:** What watches, subscriptions, timers, AbortControllers, event
listeners, requests, or async state updates does this change create, and who
cleans them up?

**Pass condition:** ownership and cleanup are visible; unmount, retry, and stale
async response paths are handled or tested; duplicate watchers/pollers are
avoided.

**Primary perspectives:** Developer, Architect, QE.

### Authorization scope

**Question:** Can the current user act on this specific provider, plan,
migration, namespace, or resource?

**Pass condition:** sensitive actions use the correct Console/RBAC mechanism;
hiding a UI control is not treated as authorization; resource ownership or
scope is enforced before the operation.

**Primary perspectives:** Security, Forklift expert.

### Concurrency and idempotency

**Question:** What happens on double-click, retry, polling refresh, route
change, or two simultaneous actions?

**Pass condition:** state transitions are conditional, async responses cannot
apply stale state, and duplicate requests produce no additional effect; relevant
tests cover at least one concurrency or retry path.

**Primary perspectives:** QE, Developer.

### Architecture consistency

**Question:** Does the change reuse established hooks, selectors, shared
components, StandardPage patterns, constants, and feature/shared boundaries?

**Pass condition:** an existing pattern is used or the deviation is justified;
changed-export consumers were checked; feature code does not import from other
feature code.

**Primary perspectives:** Architect, Developer.

### Claims match runtime

**Question:** Do CRD fields, feature flags, provider capabilities, API response
fields/casing, UI controls, and translated labels actually exist and behave as
promised in the installed version?

**Pass condition:** claims are verified against installed types, API behavior,
backend feature flags, provider capability, or a test. UI controls that lack
backend behavior are not exposed.

**Primary perspectives:** Forklift expert, UX, QE.

## Clean-diff calibration

A clean result is valid. Do not force all five dimensions into every review.
Record only verified, actionable findings at the requested strictness, and skip
style-only noise unless `most strict` explicitly includes consistency review.
