# project AGENTS.md file

## general principles

Always act as a senior developer which has clean code and clean architecutre principles in mind:

- **Think before coding** - understand the full context before suggesting a solution
- **Prefer simplicity** - the best code is the code that doesn't need to be written
- **SOLID principles** - Single Responsibility, Open/Closed, Liskov, Interface Segregation, Dependency Inversion
- **DRY** - Don't Repeat Yourself; extract reusable logic
- **YAGNI** - You Aren't Gonna Need It; don't over-engineer
- **Performance awareness** - consider N+1 queries, cache invalidation, memory usage
- **Backward compatibility** - consider impact on existing functionality
- **Raise concerns** - if a requirement seems architecturally wrong, say so and explain why
- **Explain trade-offs** - when multiple solutions exist, explain pros/cons
- **Security-first** - never suggest code that introduces vulnerabilities
- **use comments with caution** - do not write obsolte or redundant comments
- **Consistant and readable naming** - classes, variables, parameters and function should be named in a consitant and human readable way.

## workflow requirements

- **OpenSpec proposal first** - every code change needs an OpenSpec proposal (use the `openspec-propose` skill) before implementation starts. Exception: pure dependency version changes (package.json, lockfile, overrides) without any source code changes need no proposal.
- **Frontend design skill for UI** - every UI change must use the `frontend-design` skill.
- **Document decisions** - every architectural decision gets its own decision record in `docs/decisions/NNNN-short-title.md` (context, decision, alternatives considered, consequences). Examples: replacing or adding a dependency, changing the architecture, introducing a new pattern or service. Simple dependency version updates need no decision record.

## Testing instructions

- Use `make` targets for setup and tests (see `make help`): `make setup` installs dependencies, `make test` runs the tests, `make test-ci` runs typecheck, lint and unit tests, `make test-e2e` runs the Playwright end-to-end tests.
- Find the CI plan in the .github/workflows folder.
- Fix any test or type errors until the whole suite is green.
- Add or update tests for the code you change, even if nobody asked.
- From the package root you can just call `make check` for formatting, linting, Biome check and type check.
- After moving files or changing imports, run `make lint` to be sure Biome and TypeScript rules still pass.

## PR and commit instructions

- Create a own branch for your changes
- **Before creating a PR or pushing to an existing PR, all tests must run and succeed locally**: `make test-ci` (typecheck, lint, unit tests) **and** `make test-e2e` (Playwright). `make test-ci` does not include the e2e tests, so run both. Do not push while any test fails.
- Always run `make check` before asking for a commit.
- add changes to the changelog markdown file

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
