# Vouch — Project Status

Living status doc, updated as work lands. Branch: `feature/react-frontend`
(51 commits ahead of/diverged from `main`). Last updated after the P2/P3
audit-remediation pass below.

**A note on provenance**: an earlier, much longer version of this file (a
full 34-section audit) was written to disk in a prior session but never
committed — it was lost before this pass began and could not be recovered.
Anything below that isn't from this session's own verified work is marked
**[reconstructed]**: recalled from that earlier audit's conversation
context, not re-derived from the current tree. Treat those lines as
lower-confidence pointers to re-check, not settled findings.

## What's verified as of this pass

**Backend**: `./mvnw clean verify` — 47/47 tests pass, BUILD SUCCESS.
JDK 17.0.20 (Temurin) at `~/tools/jdk-17.0.20+8`, not on this shell's
default PATH — export `JAVA_HOME`/`PATH` before running Maven here.

**Frontend**: `npm run typecheck`, `lint`, `format:check`, `test:run`
(35/35 vitest), and `npm run build` all pass clean. Production bundle's
largest chunk is `index-*.js` at 95.6 kB gzipped; everything else is
well under that — no bundle-size red flags.

**Frontend E2E (Playwright, 34 specs incl. axe-core a11y, hero-contrast,
keyboard, responsive)**: **cannot run in this sandbox** — every test
fails in the browser-launch step with
`chrome-headless-shell: error while loading shared libraries: libnspr4.so:
cannot open shared object file`. Confirmed `libnspr4` is genuinely absent
system-wide (`ldconfig -p`, `dpkg -l` both empty). This is a missing OS
package, unrelated to any code change and unrelated to the merge-conflict
resolution from the previous session (which an earlier version of this
doc had incorrectly framed as the blocker). **To unblock**: run
`sudo npx playwright install-deps chromium` from `frontend/` (needs a
password this session can't supply), then re-run `npx playwright test`.
This is the one concretely-open item from the "a11y/bundle-size
currently unverifiable" P2 finding.

## P0 — none outstanding on this branch

The one P0 from the original audit — a real plaintext DB password
committed at `main`'s HEAD/history — lives on `main`, not this branch,
and this session's work has not touched `main`. Flagging it here because
it's more urgent than "P0 on a branch nobody's on": **this repository is
public** (`gh repo view` → `visibility: PUBLIC`), so that credential is a
live, publicly-exposed secret, not a theoretical one. Needs an explicit
decision from the repo owner (rotate the credential, and decide whether
to purge it from `main`'s history or accept it as already-compromised)
— out of scope for autonomous action per this session's own rules on
credential exposure/rotation.

## P1 — closed

- **F-01, concurrent purchase → false 401**: fixed (`6d8585d`).
  `OptimisticLockingFailureException` on a raced last-unit purchase now
  maps to a clean 409 (`CouponPurchaseConflictException`) instead of
  falling through to Spring Boot's default `/error` handling, which used
  to re-run the security filter chain as an anonymous request and reject
  the *valid* losing session with a 401.
- **F-02, concurrent registration → duplicate accounts**: fixed
  (`1cb8d75`). `Customer.email`/`Company.email` now carry a real DB-level
  `unique = true` constraint (previously app-side-only, with a TOCTOU
  race window); `DataIntegrityViolationException` on the racing insert
  maps to the existing 409 `EmailAlreadyInUseException` path.

Both verified via real concurrent `MockMvc` requests (`CyclicBarrier` +
`ExecutorService`, real minted JWTs) and, in the prior session, live
against a real local MariaDB 10.11 instance.

## P2 — this pass

| Item | Status |
|---|---|
| a11y/bundle-size re-verification | **Partially closed** — bundle size and unit-level checks verified clean this pass; full a11y/contrast/responsive E2E blocked on the `libnspr4` sandbox gap above, not a code issue |
| `main`-branch exposure (plaintext credential, public repo) | **Flagged, not acted on** — credential rotation/history-rewrite is explicitly outside this session's autonomous scope |
| Spring Boot 3.1.1 staleness **[reconstructed]** | **Deliberately deferred** — no confirmed active CVE, real behavior risk against pinned Spring Security 6.1.1/Hibernate 6.2.5/jjwt 0.12.6 for a version bump that isn't urgent. Left alone per "no unnecessary rewrites." |

## P3 — this pass

Fixed, one commit each:

- `677cf13` — real personal Gmail address removed from `CustomerDto`'s
  Swagger `@Schema` example (`RegisterCustomerRequest` already used a
  fictional one). **Note**: this stops *future* exposure only — the real
  address is still in git history on this and other branches, same
  category of issue as the `main`-branch password above, just lower
  severity (an email address, not a credential).
- `21f3e96` — removed a 28-line dead, commented-out dependency block from
  `backend/pom.xml` (duplicate `springdoc-openapi` + obsolete
  pre-Jakarta `springfox-swagger2`/`javax.servlet-api`).
- `1e1a3b1` — removed a three-year-stale, contextless
  `// TODO: 03/08/2023 checkout the above` comment on
  `CustomerProjectServiceImpl` (present since the project's initial
  commit; no recoverable context for what "the above" meant).
- `43ddf0c` — `CouponNotBelongToCompanyException` now maps to 404, not
  409 (deliberate multi-tenant info-hiding, matching the sibling
  `CouponNotFoundException`; also corrects a pre-existing mismatch
  against `CompanyController`'s own `@ApiResponse` docs, which already
  only documented 404 for both affected endpoints). Verified no test or
  frontend code depended on 409 before changing it; added
  `updatingQuantityOnAnotherCompanysCoupon_isNotFound` to
  `UpdateCouponQuantityTest` to pin the new contract.
- `a22be0d` — `backend/db/migration/001_add_unique_email_constraints.sql`:
  a plain, versioned, idempotent (`CREATE UNIQUE INDEX IF NOT EXISTS`)
  SQL script for the F-02 constraint, since `ddl-auto=update` can't add
  it retroactively and this project has no migration tool. **Not
  executed against any database by this work** — the user runs it
  manually, per project convention this session was told to follow.
  Untested syntax in a real run (only reasoned about, not executed);
  budget for a possible adjustment. Root README now points at
  `backend/db/migration/` from its Configuration section.

Explicitly **not** changed, evaluated and skipped as not worth the churn:

- **`"Sunny"`/`"Sunny Press"` filler test-data names** across ~9 backend
  test files — cosmetic only, touches many files for zero behavior
  change.
- **`purchaseCoupon` returning `Optional<CouponDto>` + HTTP 200** instead
  of a bare `CouponDto` + 201 despite creating a resource — a style nit;
  changing the response shape/status of a working, tested endpoint isn't
  worth it against "no unnecessary rewrites."
- **Root README's secrets wording** ("Nothing secret is committed... going
  forward") — already reasonably accurate; the real issue is substantive
  (the `main`-branch credential, flagged above), not the wording.

## Known pre-existing gap, noticed in passing

Root `README.md` tells readers "See [backend's] own README for setup" —
`backend/README.md` doesn't exist. Not fixed this pass (out of scope for
the findings being worked through); worth a follow-up.

## Test results (this pass)

- Backend: `./mvnw clean verify` → 47/47 passed, BUILD SUCCESS.
- Frontend: typecheck ✅, lint ✅, format:check ✅, vitest 35/35 ✅,
  production build ✅. Playwright E2E: blocked on sandbox environment gap
  (see above), not run to completion.

## Commits this pass (newest first)

```
a22be0d docs(backend): add manual migration for the email unique constraints
43ddf0c fix(backend): return 404, not 409, when a coupon isn't the company's
1e1a3b1 chore(backend): remove stale, contextless TODO comment
21f3e96 chore(backend): remove dead commented-out dependency block from pom.xml
677cf13 fix(backend): remove real personal email from Swagger example
```

(P1 fixes `6d8585d`/`1cb8d75` and the merge resolution `a8f3289` landed in
the prior session; listed here for continuity, not part of this pass.)

## Git state

Working tree clean. No push/merge/rebase/force-push performed — all
commits are local-only on `feature/react-frontend`, per this session's
constraints.
