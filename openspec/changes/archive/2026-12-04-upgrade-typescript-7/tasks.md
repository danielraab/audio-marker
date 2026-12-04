## 1. Upgrade

- [x] 1.1 Bump `typescript` to `^7.0.2` and update the lockfile (from Dependabot PR #43, merged with master)
- [x] 1.2 Remove `baseUrl` from `tsconfig.json`

## 2. Documentation

- [x] 2.1 Add decision record `docs/decisions/0007-upgrade-typescript-7.md`
- [x] 2.2 Add a changelog entry

## 3. Verification

- [x] 3.1 `make check` and `make test-ci` pass
- [x] 3.2 `pnpm build` passes
- [x] 3.3 `make test-e2e` passes
