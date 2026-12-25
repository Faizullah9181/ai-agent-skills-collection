# Contributing

This collection has one owner. Changes arrive on short-lived branches and need the owner's review.

## Setup

Python 3.11 or later, git, and `uv` for the linter. Install the hooks once with
`uvx pre-commit install`.

## Add a skill

1. **Is there room?** Look in `docs/catalog.md` for one that does the same job. A new core skill
   should replace one, not sit beside it.
2. **Read it all:** SKILL.md, every script, every reference that contains commands. Look for
   network calls, installs, hooks, telemetry, sign-ins, paid services and self-promotion.
3. **Check the licence** of the repository *and* of the skill folder. They can differ.
   - Allows copying: vendor it.
   - Allows use only, or no licence file: add `"fetch": true`.
   - Non-commercial, AGPL or none stated: leave it out, or link it in `catalog/references.json`.
4. **Add it:** `python scripts/skills.py add OWNER/REPO --pack PACK --skill NAME`. This pins the
   commit, scans the files, reads the licence, copies the skill to `skills/<author>/` and credits the
   author. A licence it does not recognise means the skill is fetched on install, not stored.
   If skills read a folder beside them, such as `../references/`, name it with `--shared PATH`.
   A new kind of skill gets its own pack: `--pack model-training --about "Training and tuning models"`.
5. Improve the entry in `catalog/skills.json`: `use_when` finishes the sentence "use it when";
   put keys, paid services and tools in `requires`. Then run `index` and `check`.
6. **Try it** on a small real job. Update the router if it changes which skill wins.

A skill offered as a zip on a web page gets `author`, `archive` (the zip) and its sha256 as `sha`,
always with `fetch: true`. Copy the entry of `map-story-collage`. Put the author's page in `links`.

## Add an MCP server or a reference

Add it to `catalog/mcps.json` or `catalog/references.json`, then run `index` and `check`. Take the
command from the author's own page, pin the version, switch off usage tracking where the server
allows it, and say in `care` what it can reach. Name keys in `keys`; never write one down.

## Update a skill

`python scripts/skills.py outdated` prints a compare link for each pin that is behind. Read the
diff, change `sha`, then `sync NAME`, `index`, `check`. Never move a pin without reading the diff:
that review is what this repository is for.

## Write our own

Only for a gap. Keep SKILL.md under 500 lines, prefer values and rules to adjectives, and ship a
working example that has been opened in a browser. Set `"repo": "this-repo"`.

## Checks before a change

`powershell -ExecutionPolicy Bypass -File scripts/check.ps1`, or `make check`. CI runs the same.
