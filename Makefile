.PHONY: help setup test test-ci test-e2e check lint typecheck

help:
	@echo "Targets:"
	@echo "  setup      install dependencies (pnpm install)"
	@echo "  test       run unit tests once (vitest run)"
	@echo "  test-ci    run the full CI suite: typecheck, lint, tests"
	@echo "  test-e2e   run Playwright end-to-end tests (production build)"
	@echo "  check      lint, format and typecheck (pnpm run check)"
	@echo "  lint       run Biome lint"
	@echo "  typecheck  run TypeScript type check"

setup:
	pnpm install --frozen-lockfile

test:
	pnpm test:run

test-ci:
	pnpm test:ci

test-e2e:
	pnpm test:e2e

check:
	pnpm run check

lint:
	pnpm lint

typecheck:
	pnpm typecheck
