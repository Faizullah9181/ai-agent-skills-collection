# Architecture

```text
catalog/skills.json --sync--> GitHub at a pinned commit --scan--> skills/<author>/<name>/
        |                                                          catalog/lock.json (hash)
        +--index--> docs/catalog.md, author READMEs, credits, .claude-plugin/marketplace.json
        +--install--> PROJECT/.claude/skills or PROJECT/.agents/skills
```

## The catalog entry

| Field | Meaning |
|---|---|
| `name` | Folder name, unique across the library |
| `pack` | The kind of work. A label, not a folder: packs can be added or changed freely |
| `repo`, `path`, `sha` | The repository, whose owner is the author; the folder in it and full commit id. `repo: "this-repo"` marks our own |
| `license` | What the author states |
| `tier` | `core` installs with the pack; `extra` needs `--all` or `--skill` |
| `use_when`, `requires` | Shown in the lists; `requires` names keys, tools and paid services |
| `author`, `archive` | For a skill offered as a zip on a web page: who made it and where. `sha` is then the zip's sha256 |
| `fetch` | Not stored here; downloaded from the author on install and compared with the lock |
| `renamed` | The `name:` line in SKILL.md is rewritten |
| `shared` | A folder the author keeps beside the skills. It is copied into the skill, and its links in SKILL.md follow. This and `renamed` are the only edits ever made to upstream text |
| `exclude` | File patterns left out, such as demo videos |
| `reviewed` | A scanner finding a person has read and accepted: `hidden:FILE` or `pipe:FILE` |

## How a skill moves

1. **Sync** checks out only the needed folders of one commit, with hooks, symlinks and LFS off.
   Nothing that is downloaded is run. The licence text is copied beside the skill.
2. **Check** recomputes every hash and scans the text. It needs no network.
3. **Install** and **setup** copy into an agent's skill folder. They never overwrite without
   `--force`, and skip skills already in `~/.claude/skills`. Each folder gets a small
   `.agent-skills.json` with the hashes of what was put there; this clone lists the folders in
   `.installed.json`, which is not committed.
4. **Update** pulls this repository and replaces only copies that still match their recorded hash.
   `--latest` first moves each pin to its author's newest commit, one skill at a time, and holds a
   skill back if the scan, the licence text or the path is not as before.

## MCP servers and references

`catalog/mcps.json` and `catalog/references.json` are the sources of `mcps/` and `references/`. The
same lists go into `pick-skill/references/tools.md`, because that skill is installed without the rest
of the repository. `mcp NAME --to PROJECT` edits one project's settings. `setup` never adds a server.

## The client

`agent-skills` is this repository's `scripts/skills.py`, installable on any computer. On first use it
clones the collection to `~/.agent-skills` (`AGENT_SKILLS_HOME` changes that), then hands every
command to the script in that clone. So the client itself never needs updating. `AGENT_SKILLS_REPO`
points it at a fork.

## Why packs and tiers

Claude Code always lists skill names, but shares about 1% of the context window between all
descriptions and drops the least used first
([docs](https://code.claude.com/docs/en/skills)). A pack's core descriptions are about 2,300 to
4,500 characters, so two or three packs fit comfortably and the whole library does not. Codex leaves
descriptions out of its first list by default, so a skill's name has to say what it does.
