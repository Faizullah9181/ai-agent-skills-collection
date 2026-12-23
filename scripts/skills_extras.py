"""MCP servers and references: the two parts of the collection that are not skills.

Both are lists in catalog/. The pages under mcps/ and references/ are generated from them.
"""

from __future__ import annotations

import json
import os
from pathlib import Path

# Where each agent keeps a project's MCP servers. Codex uses TOML, so it is only printed.
MCP_FILES = {
    "claude": ".mcp.json",
    "cursor": ".cursor/mcp.json",
    "gemini": ".gemini/settings.json",
    "codex": ".codex/config.toml",
}


def load(root: Path, name: str) -> dict:
    path = root / "catalog" / name
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def cell(text: str) -> str:
    return text.replace("|", "\\|")


def row(*cells: str) -> str:
    return "| " + " | ".join(cell(c) for c in cells) + " |"


# --- MCP servers ------------------------------------------------------------


def mcp_folder(server: dict) -> str:
    return f"mcps/{server['author'].lower()}/{server['name']}"


def agent_config(server: dict, agent: str, windows: bool = False) -> dict:
    """One server in the shape an agent expects. Keys are named, never written out."""
    config = server["config"]
    if "url" in config:
        return {
            "claude": {"type": "http", "url": config["url"]},
            "gemini": {"httpUrl": config["url"]},
        }.get(agent, {"url": config["url"]})
    out = {"command": config["command"], "args": list(config["args"])}
    if windows and config["command"] == "npx":  # npx is a .cmd file, which needs a shell
        out = {"command": "cmd", "args": ["/c", "npx", *config["args"]]}
    env = dict(config.get("env", {}))
    form = {"claude": "${%s}", "cursor": "${env:%s}", "gemini": "$%s"}
    for key in config.get("keys", []) if agent in form else []:
        env[key] = form[agent] % key
    if env:
        out["env"] = env
    return out


def codex_config(server: dict, windows: bool = False) -> str:
    config = agent_config(server, "codex", windows)
    lines = [f"[mcp_servers.{server['name']}]"]
    for key in ("url", "command", "args"):
        if key in config:
            lines.append(f"{key} = {json.dumps(config[key])}")
    if server["config"].get("keys"):
        lines.append(f"env_vars = {json.dumps(server['config']['keys'])}")
    if config.get("env"):
        lines += ["", f"[mcp_servers.{server['name']}.env]"]
        lines += [f"{k} = {json.dumps(v)}" for k, v in config["env"].items()]
    return "\n".join(lines) + "\n"


def show_config(server: dict, agent: str, windows: bool = False) -> str:
    if agent == "codex":
        return codex_config(server, windows)
    config = {"mcpServers": {server["name"]: agent_config(server, agent, windows)}}
    return json.dumps(config, indent=2) + "\n"


def write_config(server: dict, agent: str, project: Path) -> str:
    """Add one server to a project's settings, leaving everything else in the file alone."""
    if agent == "codex":
        raise ValueError(f"add this to {MCP_FILES['codex']} yourself:\n\n{codex_config(server)}")
    path = project / MCP_FILES[agent]
    try:
        data = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
        servers = data.setdefault("mcpServers", {})
        taken = server["name"] in servers
    except (ValueError, AttributeError, TypeError) as error:
        raise ValueError(f"{path} is not in the expected form, so it was not changed") from error
    if taken:
        return f"skip  {server['name']}: already in {path}"
    servers[server["name"]] = agent_config(server, agent, os.name == "nt")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return f"add  {server['name']}: {path}"


def notes(server: dict) -> list[str]:
    keys = ", ".join(f"`{k}`" for k in server.get("config", {}).get("keys", []))
    return [
        f"- **Needs:** {server['needs']}",
        *(
            [f"- **Key:** set {keys} in your environment. It is never written to a file."]
            * bool(keys)
        ),
        f"- **Take care:** {server['care']}",
    ]


def render_mcp(server: dict) -> str:
    out = [
        f"# {server['title']}",
        "",
        f"{server['what']}.",
        "",
        (
            f"By [{server['author_name']}]({server['author_url']}), {server['license']}. "
            f"Original: <{server['source']}>."
        ),
        "",
        *notes(server),
        "",
        "## Set up",
        "",
    ]
    if "config" not in server:
        return "\n".join([*out, server["manual"], ""])
    if server.get("manual"):
        out += [server["manual"], ""]
    out += [
        "In a project:",
        "",
        "```powershell",
        f"agent-skills mcp {server['name']} --to ../my-site",
        "```",
        "",
        "Add `--agent cursor` or `--agent gemini` for those. Or paste it yourself:",
    ]
    for agent, file in MCP_FILES.items():
        kind = "toml" if agent == "codex" else "json"
        out += ["", f"`{file}`", "", f"```{kind}", show_config(server, agent).rstrip(), "```"]
    out += [
        "",
        "On Windows the command above starts `npx` through `cmd /c`, which it needs there.",
    ] * (server["config"].get("command") == "npx")
    return "\n".join(out) + "\n"


def mcp_table(servers: list[dict], link: str) -> list[str]:
    out = ["| Server | Author | What it does | Needs | Licence |", "|---|---|---|---|---|"]
    for s in servers:
        name = f"[`{s['name']}`]({link}{mcp_folder(s)}/README.md)" if link else f"`{s['name']}`"
        author = f"[{s['author_name']}]({s['author_url']})"
        out.append(row(name, author, s["what"], s["needs"], s["license"]))
    return out


def render_mcps(servers: list[dict]) -> str:
    ready = [s for s in servers if "config" in s]
    manual = [s for s in servers if "config" not in s]
    return "\n".join(
        [
            "# MCP servers",
            "",
            "A skill tells an agent how to do something. An MCP server gives it a tool to do it with,",
            "such as control of Blender or a browser. Folders are by author, as in `skills/`.",
            "",
            "Generated from `catalog/mcps.json` by `python scripts/skills.py index`. Do not edit.",
            "",
            "## Ready to use",
            "",
            *mcp_table(ready, "../"),
            "",
            "```powershell",
            "agent-skills mcp blender --to ../my-project",
            "```",
            "",
            "This adds the server to one project. Nothing is added to your whole computer, and `setup`",
            "never adds a server: each one runs a program or sends data somewhere, so choose them one by",
            "one. Versions are pinned.",
            "",
            "## Set up by hand",
            "",
            *mcp_table(manual, "../"),
            "",
        ]
    )


# --- references -------------------------------------------------------------


def reference_tables(data: dict, level: str) -> list[str]:
    out = []
    for group, title in data["groups"].items():
        out += ["", f"{level} {title}", "", "| Project | Author | Use it for | Licence |"]
        out.append("|---|---|---|---|")
        for item in (i for i in data["items"] if i["group"] == group):
            owner = item["repo"].split("/")[0]
            use = item["use"] + (f". Skill here: `{item['skill']}`" if item.get("skill") else "")
            link = f"[{item['repo'].split('/')[1]}](https://github.com/{item['repo']})"
            author = f"[{item['author']}](https://github.com/{owner})"
            out.append(row(link, author, use, item["license"]))
    return out


def render_references(data: dict) -> str:
    out = [
        "# References",
        "",
        "Libraries, apps and prompt collections worth knowing. These are not skills, so nothing here",
        "is copied or installed: every row links to its author.",
        "",
        "Generated from `catalog/references.json` by `python scripts/skills.py index`. Do not edit.",
        *reference_tables(data, "##"),
        "",
        "## Where these came from",
        "",
    ]
    out += [f"- [{p['by']}]({p['url']}): {p['about']}" for p in data["posts"]]
    return "\n".join(out) + "\n"


def render_tools(servers: list[dict], data: dict) -> str:
    """The same lists for the router skill, which is installed without the rest of this repo."""
    out = [
        "# Tools to build with",
        "",
        "Read this when choosing a library, a prompt collection or an MCP server. Prefer what the",
        "project already uses. Ask before adding a dependency or connecting a server.",
        *(reference_tables(data, "##") if data else []),
        "",
        "## MCP servers",
        "",
        *mcp_table(servers, ""),
    ]
    return "\n".join(out) + "\n"


# --- together ---------------------------------------------------------------


def render_site(root: Path, catalog: dict) -> str:
    """The catalog as the web page in site/ reads it."""
    links, skills = catalog.get("links", {}), []
    for e in catalog["skills"]:
        own = e["repo"] == "this-repo"
        login = "own" if own else e.get("author") or e["repo"].split("/")[0]
        url = e["repo"] if e.get("archive") else f"https://github.com/{e['repo']}"
        core = int(e["tier"] == "core")
        skills.append([e["name"], e["pack"], login, e["use_when"], "" if own else url, core])
    authors = {
        login: [name, links.get(login, f"https://github.com/{login}")]
        for login, name in catalog["authors"].items()
    }
    servers = [
        [s["name"], s["author_name"], s["what"], s["source"], "config" in s]
        for s in load(root, "mcps.json").get("mcps", [])
    ]
    references = load(root, "references.json")
    groups = [
        [title, [[i["repo"], i["use"]] for i in references["items"] if i["group"] == group]]
        for group, title in references.get("groups", {}).items()
    ]
    data = {"packs": catalog["packs"], "authors": authors, "skills": skills}
    data |= {"mcps": servers, "references": groups}
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    return (
        f"// Generated by `python scripts/skills.py index`. Do not edit.\nwindow.DATA = {text};\n"
    )


def pages(root: Path) -> dict[Path, str]:
    servers, data = load(root, "mcps.json").get("mcps", []), load(root, "references.json")
    out = {}
    if servers:
        out[root / "mcps" / "README.md"] = render_mcps(servers)
        for server in servers:
            out[root / mcp_folder(server) / "README.md"] = render_mcp(server)
            if "config" in server:
                out[root / mcp_folder(server) / "mcp.json"] = show_config(server, "claude")
    if data:
        out[root / "references" / "README.md"] = render_references(data)
    router = root / "skills" / "own" / "pick-skill"
    if (servers or data) and router.is_dir():
        out[router / "references" / "tools.md"] = render_tools(servers, data)
    return out


def problems(root: Path, skills: set[str]) -> list[str]:
    found = []
    servers, data = load(root, "mcps.json").get("mcps", []), load(root, "references.json")
    for server in servers:
        for field in ("name", "title", "author", "author_name", "author_url", "source", "license"):
            if not server.get(field):
                found.append(f"MCP {server.get('name', '?')}: no '{field}'")
        for field in ("what", "needs", "care"):
            if not server.get(field):
                found.append(f"MCP {server.get('name', '?')}: no '{field}'")
        if "config" not in server and not server.get("manual"):
            found.append(f"MCP {server['name']}: needs a config or manual steps")
        if "@latest" in json.dumps(server.get("config", {})):
            found.append(f"MCP {server['name']}: pin a version instead of @latest")
    for item in data.get("items", []):
        if item["group"] not in data["groups"] or not item.get("author"):
            found.append(f"reference {item['repo']}: unknown group or no author")
        if item.get("skill") and item["skill"] not in skills:
            found.append(f"reference {item['repo']}: no skill called {item['skill']}")
    known = {root / mcp_folder(s) for s in servers}
    for page in root.glob("mcps/*/*/README.md"):
        if page.parent not in known:
            found.append(f"{page.parent.relative_to(root).as_posix()}: not in catalog/mcps.json")
    return found
