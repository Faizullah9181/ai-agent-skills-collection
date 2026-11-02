.PHONY: help check test lint sync index outdated

help: ## Show the targets
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | sed 's/:.*##/:/'

check: lint test ## Everything CI runs, offline
	python scripts/skills.py check

lint: ## Lint and format check of the tool
	uvx ruff@0.17.6 check .
	uvx ruff@0.17.6 format --check .

test: ## Unit tests of the tool
	python -m unittest discover -s tests

sync: ## Re-vendor every skill from its pinned commit
	python scripts/skills.py sync

index: ## Regenerate docs/catalog.md and the plugin manifest
	python scripts/skills.py index

outdated: ## List pins that are behind upstream
	python scripts/skills.py outdated
