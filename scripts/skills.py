"""The collection's one tool: pin, vendor, check and install agent skills.

Standard library only, so it runs with any Python 3.11+ and nothing to install.

    python scripts/skills.py setup                 # install for every agent on this computer
    python scripts/skills.py update [--latest]     # refresh everything installed from here
    python scripts/skills.py add OWNER/REPO --pack ui   # take in new skills from GitHub
    python scripts/skills.py mcp [NAME --to PROJECT]    # MCP servers: list, show or add
    python scripts/skills.py list [--pack motion] [--author mattpocock]
    python scripts/skills.py install --pack ui --pack motion --to ../my-site
    python scripts/skills.py check
    python scripts/skills.py sync [name ...]      # re-vendor from the pinned commits
    python scripts/skills.py outdated             # which pins are behind upstream
    python scripts/skills.py index                # regenerate docs/catalog.md and the plugin manifest
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import zipfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.request import Request, urlopen

import skills_extras as extras

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "catalog" / "skills.json"
LOCK = ROOT / "catalog" / "lock.json"
SKILLS = ROOT / "skills"
INDEX = ROOT / "docs" / "catalog.md"
README = ROOT / "README.md"
MARKETPLACE = ROOT / ".claude-plugin" / "marketplace.json"

# Which folder each agent reads, under the home folder or a project. From their docs, 2026-12-22.
AGENTS = {
    "claude": ".claude", "codex": ".agents", "cursor": ".agents", "gemini": ".agents",
    "copilot": ".agents", "other": ".agents",
}  # fmt: skip
DEFAULT_PACKS = ["ui", "sites", "engineering"]
ROUTER = "pick-skill"  # setup always adds it: it says which skill fits a job
SOURCE = "https://github.com/Faizullah9181/ai-agent-skills-collection.git"
CREDITS = ("<!-- credits:start -->", "<!-- credits:end -->")
PLACES = ROOT / ".installed.json"  # skill folders this clone has filled; not committed
RECORD = ".agent-skills.json"  # in each such folder: what we put there, by hash

NAME = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
SHA = re.compile(r"^[0-9a-f]{40}$")
DIGEST = re.compile(r"^[0-9a-f]{64}$")
REPO = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")
LICENSE_FILE = re.compile(r"^(licen[cs]e|notice|copying)([.-].*)?$", re.IGNORECASE)
TEXT_SUFFIXES = {
    ".css", ".html", ".js", ".json", ".jsx", ".md", ".mdx", ".mjs", ".ps1", ".py",
    ".sh", ".svg", ".toml", ".ts", ".tsx", ".txt", ".yaml", ".yml",
}  # fmt: skip
MAX_SKILL_BYTES = 8 * 1024 * 1024

# Characters that can hide an instruction from a human reviewer: zero-width and
# bidirectional controls, and the Unicode tag block. ZWJ/ZWNJ are left out
# because emoji and several scripts need them.
HIDDEN = re.compile("[\u200b\u2060\u202a-\u202e\u2066-\u2069\U000e0000-\U000e007f]")
# A download piped straight into an interpreter.
PIPE_TO_SHELL = re.compile(
    r"(curl|wget|iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^\n|]*\|\s*"
    r"(sudo\s+)?(ba|z|da)?(sh|iex|python3?|node|Invoke-Expression)\b",
    re.IGNORECASE,
)


class SkillsError(Exception):
    """A problem the user can act on; printed without a traceback."""


def load_catalog() -> dict:
    return json.loads(CATALOG.read_text(encoding="utf-8"))


def load_lock() -> dict:
    return json.loads(LOCK.read_text(encoding="utf-8")) if LOCK.exists() else {}


def write_json(path: Path, data: object) -> None:
    text = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
    path.write_text(text, encoding="utf-8", newline="\n")


def is_own(entry: dict) -> bool:
    return entry["repo"] == "this-repo"


def author_of(entry: dict) -> str:
    """The author's GitHub login, or "own". Each author has one folder in skills/."""
    return "own" if is_own(entry) else entry.get("author") or entry["repo"].split("/")[0]


def author_url(catalog: dict, login: str) -> str:
    """Their GitHub profile, unless they publish somewhere else."""
    return catalog.get("links", {}).get(login, f"https://github.com/{login}")


def skill_dir(entry: dict) -> Path:
    return SKILLS / author_of(entry).lower() / entry["name"]


def is_fetched(entry: dict) -> bool:
    """Free to use but not to redistribute: never stored here, fetched at install."""
    return entry.get("fetch", False)


def files_in(folder: Path) -> list[Path]:
    return sorted(
        (p for p in folder.rglob("*") if p.is_file() and "__pycache__" not in p.parts),
        key=lambda p: p.relative_to(folder).as_posix(),
    )


def tree_hash(folder: Path) -> str:
    """One hash over every path and its bytes, so any edit or stray file shows."""
    digest = hashlib.sha256()
    for path in files_in(folder):
        digest.update(path.relative_to(folder).as_posix().encode() + b"\0")
        digest.update(hashlib.sha256(path.read_bytes()).digest())
    return digest.hexdigest()


def frontmatter(text: str) -> dict[str, str]:
    """Top-level keys of a SKILL.md header. Enough YAML for name and description."""
    match = re.match(r"^\ufeff?---\r?\n(.*?)\r?\n---", text, re.DOTALL)
    if not match:
        return {}
    found: dict[str, str] = {}
    key = ""
    for line in match[1].splitlines():
        top = re.match(r"^([A-Za-z][\w-]*):\s*(.*)$", line)
        if top:
            key = top[1]
            value = top[2].strip()
            found[key] = "" if value in {">", "|", ">-", "|-", ">+", "|+"} else value
        elif key and line.startswith((" ", "\t")):
            found[key] = f"{found[key]} {line.strip()}".strip()
    return {k: v.strip("\"'") for k, v in found.items()}


# --- validation -------------------------------------------------------------


def catalog_problems(catalog: dict) -> list[str]:
    problems = []
    packs = catalog["packs"]
    seen: set[str] = set()
    for entry in catalog["skills"]:
        name = entry.get("name", "?")
        for field in ("name", "pack", "repo", "path", "license", "tier", "use_when"):
            if field not in entry:
                problems.append(f"{name}: catalog entry has no '{field}'")
        if not NAME.match(name):
            problems.append(f"{name}: names are lowercase words joined by hyphens")
        if name in seen:
            problems.append(f"{name}: listed twice; skills install into one flat folder")
        seen.add(name)
        if entry.get("pack") not in packs:
            problems.append(f"{name}: unknown pack '{entry.get('pack')}'")
        if entry.get("tier") not in {"core", "extra"}:
            problems.append(f"{name}: tier must be core or extra")
        if entry.get("repo") == "this-repo":
            continue
        if entry.get("archive"):
            if not all(entry[k].startswith("https://") for k in ("repo", "archive")):
                problems.append(f"{name}: repo and archive must be https addresses")
            if not entry.get("author") or not is_fetched(entry):
                problems.append(f"{name}: an archive needs an author and fetch: true")
        elif not REPO.match(entry.get("repo", "")):
            problems.append(f"{name}: repo must be owner/name")
        if author_of(entry) not in catalog["authors"]:
            problems.append(f"{name}: '{author_of(entry)}' is missing from authors, so uncredited")
        if not (DIGEST if entry.get("archive") else SHA).match(entry.get("sha", "")):
            problems.append(f"{name}: sha must be a full commit id, not a branch or tag")
        if entry.get("license", "none").lower() in {"", "none", "proprietary"}:
            problems.append(f"{name}: no licence that allows copying; link it from docs instead")
    return problems


def content_problems(entry: dict, folder: Path) -> list[str]:
    name, allowed = entry["name"], entry.get("reviewed", [])
    problems = []
    skill_md = folder / "SKILL.md"
    if not skill_md.exists():
        return [f"{name}: {folder} has no SKILL.md"]
    header = frontmatter(skill_md.read_text(encoding="utf-8"))
    if header.get("name") != name:
        problems.append(f"{name}: SKILL.md calls itself '{header.get('name')}'")
    if not header.get("description"):
        problems.append(f"{name}: SKILL.md has no description, so no agent will pick it")
    size = 0
    for path in files_in(folder):
        size += path.stat().st_size
        if path.suffix.lower() not in TEXT_SUFFIXES:
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        where = path.relative_to(folder).as_posix()
        if HIDDEN.search(text.removeprefix("\ufeff")) and f"hidden:{where}" not in allowed:
            problems.append(f"{name}: {where} contains hidden characters")
        if PIPE_TO_SHELL.search(text) and f"pipe:{where}" not in allowed:
            problems.append(f"{name}: {where} pipes a download into an interpreter")
    if size > MAX_SKILL_BYTES and not is_fetched(entry):
        problems.append(f"{name}: {size / 1e6:.1f} MB is over the 8 MB limit")
    return problems


def cmd_check(_: argparse.Namespace) -> int:
    catalog, lock = load_catalog(), load_lock()
    problems = catalog_problems(catalog)
    for entry in catalog["skills"]:
        name, folder = entry["name"], skill_dir(entry)
        if is_fetched(entry):
            if folder.exists():
                problems.append(f"{name}: its licence forbids redistribution; delete {folder}")
            if lock.get(name, {}).get("sha") != entry.get("sha"):
                problems.append(f"{name}: the pin changed; run sync {name}")
            continue
        problems += content_problems(entry, folder)
        if is_own(entry) or not folder.exists():
            continue
        locked = lock.get(name)
        if not locked or locked["sha"] != entry.get("sha"):
            problems.append(f"{name}: the pin changed; run sync {name}")
        elif locked["hash"] != tree_hash(folder):
            problems.append(f"{name}: vendored files differ from upstream; run sync {name}")
        if not any(LICENSE_FILE.match(p.name) for p in folder.iterdir()):
            problems.append(f"{name}: the upstream licence text is missing")
    folders = {skill_dir(e).parent for e in catalog["skills"]}
    for folder in SKILLS.iterdir() if SKILLS.exists() else []:
        if folder not in folders:
            problems.append(
                f"{folder.relative_to(ROOT).as_posix()}: no skill in the catalog uses it"
            )
    listed = {skill_dir(e) for e in catalog["skills"]}
    for skill_md in SKILLS.glob("*/*/SKILL.md"):
        if skill_md.parent not in listed:
            problems.append(f"{skill_md.parent.relative_to(ROOT)}: not in the catalog")
    problems += extras.problems(ROOT, {e["name"] for e in catalog["skills"]})
    for path, text in generated(catalog).items():
        if not path.exists() or path.read_text(encoding="utf-8") != text:
            problems.append(f"{path.relative_to(ROOT).as_posix()} is out of date; run index")
    for problem in problems:
        print(f"FAIL {problem}")
    if not problems:
        print(f"ok: {len(catalog['skills'])} skills in {len(catalog['packs'])} packs")
    return 1 if problems else 0


# --- vendoring --------------------------------------------------------------


def git(*args: str, cwd: Path) -> str:
    # No LFS downloads and no prompts: a missing repo should fail, not hang.
    env = {**os.environ, "GIT_LFS_SKIP_SMUDGE": "1", "GIT_TERMINAL_PROMPT": "0"}
    done = subprocess.run(
        ["git", *args], check=False, cwd=cwd, env=env, capture_output=True, encoding="utf-8"
    )
    if done.returncode:
        raise SkillsError(f"git {' '.join(args[:3])} failed: {done.stderr.strip()[-400:]}")
    return done.stdout


def remove_tree(folder: Path) -> None:
    def make_writable(func, path, _):  # git marks its objects read-only on Windows
        os.chmod(path, stat.S_IWRITE)
        func(path)

    if folder.exists():
        shutil.rmtree(folder, onerror=make_writable)


def open_commit(repo: str, sha: str, into: Path) -> None:
    """Fetch one commit without its file contents or history."""
    git("init", "-q", cwd=into)
    for key, value in {
        "core.autocrlf": "false",
        "core.longpaths": "true",
        "core.symlinks": "false",
        "core.hooksPath": "no-hooks",
    }.items():
        git("config", key, value, cwd=into)
    git("remote", "add", "origin", f"https://github.com/{repo}.git", cwd=into)
    git("fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", sha, cwd=into)


def fetch_commit(repo: str, sha: str, paths: list[str], into: Path) -> None:
    """Check out only the wanted folders of one commit. Nothing in it is run."""
    open_commit(repo, sha, into)
    if "" not in paths:
        patterns = [f"/{p}/" for p in paths] + ["/LICENSE*", "/LICENCE*", "/NOTICE*", "/COPYING*"]
        git("sparse-checkout", "set", "--no-cone", *patterns, cwd=into)
    git("checkout", "-q", "FETCH_HEAD", cwd=into)


def download(url: str) -> bytes:
    try:
        with urlopen(Request(url, headers={"User-Agent": "skills"}), timeout=60) as response:
            data = response.read(MAX_SKILL_BYTES + 1)
    except OSError as error:
        raise SkillsError(f"could not download {url}: {error}") from error
    if len(data) > MAX_SKILL_BYTES:
        raise SkillsError(f"{url} is over the 8 MB limit")
    return data


def unpack(data: bytes, into: Path) -> None:
    """Unzip, refusing anything that could write outside the folder or fill the disk."""
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            items = archive.infolist()
            for item in items:
                parts = item.filename.replace("\\", "/").split("/")
                link = stat.S_ISLNK(item.external_attr >> 16)
                if link or ".." in parts or not parts[0] or ":" in item.filename:
                    raise SkillsError(f"the download has an unsafe path: {item.filename}")
            if sum(item.file_size for item in items) > MAX_SKILL_BYTES:
                raise SkillsError("the download unpacks to more than 8 MB")
            archive.extractall(into)
    except zipfile.BadZipFile as error:
        raise SkillsError("the download is not a zip file") from error


def fetch_source(entries: list[dict], sha: str, into: Path) -> None:
    """Fetch skills that share a source: one commit on GitHub, or one zip on a web page."""
    first = entries[0]
    if not first.get("archive"):
        shared = {e["shared"] for e in entries if e.get("shared")}
        fetch_commit(first["repo"], sha, [e["path"] for e in entries] + sorted(shared), into)
        return
    data = download(first["archive"])
    if hashlib.sha256(data).hexdigest() != sha:
        raise SkillsError(f"{first['name']}: the download is not the version that was reviewed")
    unpack(data, into)


def newest(entry: dict) -> str:
    """The id of the author's current version: a commit, or the hash of a zip."""
    if entry.get("archive"):
        return hashlib.sha256(download(entry["archive"])).hexdigest()
    head = git("ls-remote", f"https://github.com/{entry['repo']}.git", "HEAD", cwd=ROOT).split()
    if not head:
        raise SkillsError(f"{entry['repo']} has no commits")
    return head[0]


def copy_skill(entry: dict, checkout: Path, target: Path) -> None:
    source = checkout / entry["path"] if entry["path"] else checkout
    if not (source / "SKILL.md").exists():
        raise SkillsError(f"{entry['name']}: no SKILL.md at {entry['repo']}/{entry['path']}")
    remove_tree(target)
    target.parent.mkdir(parents=True, exist_ok=True)
    # A nested .gitattributes or .gitignore would override ours: files would change or go missing.
    skip = shutil.ignore_patterns(".git*", "__pycache__", *entry.get("exclude", []))
    shutil.copytree(source, target, ignore=skip)
    if entry.get("shared"):
        copy_shared(entry, checkout / entry["shared"], target)
    if entry.get("renamed"):
        rename_skill(target, entry["name"])
    if not any(LICENSE_FILE.match(p.name) for p in target.iterdir()):
        for path in checkout.iterdir():
            if path.is_file() and LICENSE_FILE.match(path.name):
                shutil.copy2(path, target / path.name)


def uses_shared(folder: Path, shared: str) -> bool:
    """Whether SKILL.md reads the shared folder beside the skill, such as ../references/."""
    return f"../{Path(shared).name}/" in (folder / "SKILL.md").read_text(encoding="utf-8")


def copy_shared(entry: dict, shared: Path, target: Path) -> None:
    """Give a skill its own copy of files its author keeps beside all the skills."""
    if not shared.is_dir():
        raise SkillsError(f"{entry['name']}: no shared folder at {entry['shared']}")
    for path in files_in(shared):
        own = target / shared.name / path.relative_to(shared)
        if own.exists():
            raise SkillsError(f"{entry['name']}: {own.name} is both its own and a shared file")
        own.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, own)
    skill_md, link = target / "SKILL.md", f"{shared.name}/".encode()
    skill_md.write_bytes(skill_md.read_bytes().replace(b"../" + link, link))


def sync_group(repo: str, sha: str, entries: list[dict]) -> dict[str, dict]:
    """Fetch one commit and return the lock rows of its skills."""
    temp = Path(tempfile.mkdtemp(prefix="skills-"))
    try:
        checkout = temp / "checkout"
        checkout.mkdir()
        fetch_source(entries, sha, checkout)
        rows = {}
        for entry in entries:
            target = temp / "fetched" / entry["name"] if is_fetched(entry) else skill_dir(entry)
            copy_skill(entry, checkout, target)
            if is_fetched(entry):  # never reaches cmd_check, so it is scanned here
                problems = content_problems(entry, target)
                if problems:
                    raise SkillsError("; ".join(problems))
            rows[entry["name"]] = {"repo": repo, "sha": sha, "hash": tree_hash(target)}
        return rows
    finally:
        remove_tree(temp)


def cmd_sync(args: argparse.Namespace) -> int:
    catalog, lock = load_catalog(), load_lock()
    wanted = [e for e in catalog["skills"] if not is_own(e)]
    if args.names:
        unknown = set(args.names) - {e["name"] for e in wanted}
        if unknown:
            raise SkillsError(f"not a vendored skill: {', '.join(sorted(unknown))}")
        wanted = [e for e in wanted if e["name"] in args.names]
    groups: dict[tuple[str, str], list[dict]] = {}
    for entry in wanted:
        groups.setdefault((entry["repo"], entry["sha"]), []).append(entry)
    failed = 0
    # Each group writes to its own folders. Six at a time is quick without
    # leaning on GitHub or the disk.
    with ThreadPoolExecutor(max_workers=6) as pool:
        jobs = {pool.submit(sync_group, *key, group): key for key, group in groups.items()}
        for job in as_completed(jobs):
            repo, sha = jobs[job]
            try:
                rows = job.result()
            except SkillsError as error:
                failed += 1
                print(f"FAIL {repo}@{sha[:7]}: {error}")
            else:
                lock.update(rows)
                print(f"ok   {repo}@{sha[:7]}: {', '.join(rows)}", flush=True)
    known = {e["name"] for e in catalog["skills"]}
    write_json(LOCK, {k: lock[k] for k in sorted(lock) if k in known})
    return 1 if failed else 0


def cmd_outdated(_: argparse.Namespace) -> int:
    pins = {(e["repo"], e["sha"]): e for e in load_catalog()["skills"] if not is_own(e)}
    for (repo, sha), entry in sorted(pins.items()):
        try:
            head = newest(entry)
        except SkillsError:
            print(f"{repo}: unreachable")
            continue
        if head != sha and entry.get("archive"):
            print(f"{repo}: the download changed")
        elif head != sha:
            print(f"{repo}: https://github.com/{repo}/compare/{sha[:12]}...{head[:12]}")
    return 0


# --- using the library ------------------------------------------------------


def select(catalog: dict, args: argparse.Namespace, packs: list[str]) -> list[dict]:
    """--pack gives a pack's core skills (all of them with --all); --author gives all of theirs."""
    packs = list(catalog["packs"]) if "all" in packs else packs
    authors = {a.lower() for a in args.author}
    unknown = set(packs) - set(catalog["packs"])
    unknown |= set(args.skill) - {e["name"] for e in catalog["skills"]}
    unknown |= authors - {author_of(e).lower() for e in catalog["skills"]}
    if unknown:
        raise SkillsError(f"unknown pack, author or skill: {', '.join(sorted(unknown))}")
    # A pack nobody has rated yet has no core skills, so all of it is meant.
    rated = {e["pack"] for e in catalog["skills"] if e["tier"] == "core"}
    return [
        e
        for e in catalog["skills"]
        if e["name"] in args.skill
        or author_of(e).lower() in authors
        or (e["pack"] in packs and (args.all or e["tier"] == "core" or e["pack"] not in rated))
    ]


def rename_skill(folder: Path, name: str) -> None:
    """Give a skill its catalog name. The only change made to upstream files."""
    path = folder / "SKILL.md"
    data = path.read_bytes()
    path.write_bytes(re.sub(rb"(?m)^name:[^\r\n]*", b"name: " + name.encode(), data, count=1))


def fetch_into(entry: dict, target: Path) -> None:
    """Install a skill this repo may not store, and refuse it if it is not the pinned one."""
    temp = Path(tempfile.mkdtemp(prefix="skills-"))
    try:
        checkout, staged = temp / "checkout", temp / "staged"
        checkout.mkdir()
        fetch_source([entry], entry["sha"], checkout)
        copy_skill(entry, checkout, staged)
        if tree_hash(staged) != load_lock().get(entry["name"], {}).get("hash"):
            raise SkillsError(f"{entry['name']}: the download does not match catalog/lock.json")
        remove_tree(target)
        shutil.copytree(staged, target)
    finally:
        remove_tree(temp)


def wanted_hash(entry: dict) -> str:
    if is_fetched(entry):
        return load_lock().get(entry["name"], {}).get("hash", "")
    return tree_hash(skill_dir(entry))


def read_json(path: Path, default: dict | list) -> dict | list:
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def put_skill(entry: dict, root: Path) -> None:
    """Copy one skill into an agent's folder and remember what was put there."""
    target = root / entry["name"]
    if is_fetched(entry):
        fetch_into(entry, target)
    else:
        remove_tree(target)
        shutil.copytree(skill_dir(entry), target)
    record = read_json(root / RECORD, {})
    record[entry["name"]] = tree_hash(target)
    write_json(root / RECORD, dict(sorted(record.items())))
    places = set(read_json(PLACES, []))
    if str(root) not in places:
        write_json(PLACES, sorted(places | {str(root)}))


def install_into(root: Path, chosen: list[dict], force: bool, dry_run: bool) -> int:
    """Install the chosen skills. Returns how many failed; one failure does not stop the rest."""
    personal = Path.home() / ".claude" / "skills"
    record = read_json(root / RECORD, {})
    failed = 0
    for entry in chosen:
        name, target = entry["name"], root / entry["name"]
        if target.exists() and not force:
            ours = " by this collection; update refreshes it" if name in record else ""
            print(f"skip  {name}: already installed{ours or ' (--force replaces it)'}")
        elif root.parent.name == ".claude" and (personal / name).exists() and not force:
            print(f"skip  {name}: already in {personal}, which would win anyway")
        else:
            try:
                if not dry_run:
                    put_skill(entry, root)
                print(f"{'would add' if dry_run else 'add'}  {name}")
            except SkillsError as error:
                failed += 1
                print(f"FAIL  {name}: {error}")
                continue
        if entry.get("requires", "none") != "none":
            print(f"      needs: {entry['requires']}")
    return failed


def cmd_install(args: argparse.Namespace) -> int:
    chosen = select(load_catalog(), args, args.pack)
    if not chosen:
        raise SkillsError("choose something: --pack, --author or --skill NAME (see list)")
    project = Path(args.to).resolve()
    if not project.is_dir():
        raise SkillsError(f"{project} is not a folder")
    root = project / AGENTS[args.agent] / "skills"
    return 2 if install_into(root, chosen, args.force, args.dry_run) else 0


def agent_folders(agents: list[str]) -> list[str]:
    """The folders to fill: those asked for, else those of the agents found here, else both."""
    if not agents:
        agents = [a for a in AGENTS if (Path.home() / f".{a}").is_dir()] or list(AGENTS)
    return sorted({AGENTS[a] for a in agents})


def cmd_setup(args: argparse.Namespace) -> int:
    catalog = load_catalog()
    packs = args.pack or ([] if args.skill or args.author else DEFAULT_PACKS)
    if any(e["name"] == ROUTER for e in catalog["skills"]):
        args.skill.append(ROUTER)
    chosen = select(catalog, args, packs)
    base = Path(args.to).resolve() if args.to else Path.home()
    if not base.is_dir():
        raise SkillsError(f"{base} is not a folder")
    failed = 0
    for folder in agent_folders(args.agent):
        root = base / folder / "skills"
        print(f"\n{root}")
        failed += install_into(root, chosen, force=False, dry_run=args.dry_run)
    print("\nRestart your agent, then ask it to use pick-skill.")
    return 2 if failed else 0


# --- updating ---------------------------------------------------------------


def licence_text(folder: Path) -> dict[str, bytes]:
    if not folder.exists():
        return {}
    return {p.name: p.read_bytes() for p in folder.iterdir() if LICENSE_FILE.match(p.name)}


def advance_group(repo: str, sha: str, entries: list[dict], lock: dict) -> tuple[dict, list[str]]:
    """Move the skills of one repository to its newest commit, each only if it passes."""
    temp = Path(tempfile.mkdtemp(prefix="skills-"))
    rows, kept = {}, []
    try:
        checkout = temp / "checkout"
        checkout.mkdir()
        fetch_source(entries, sha, checkout)
        for entry in entries:
            name, staged, stored = entry["name"], temp / "staged" / entry["name"], skill_dir(entry)
            try:
                copy_skill(entry, checkout, staged)
            except SkillsError as error:
                kept.append(str(error))
                continue
            fresh = tree_hash(staged)
            if fresh == lock.get(name, {}).get("hash"):
                continue
            problems = content_problems(entry, staged)
            if not is_fetched(entry) and licence_text(staged) != licence_text(stored):
                problems.append(f"{name}: its licence text changed; read it first")
            if problems:
                kept += problems
                continue
            if not is_fetched(entry):
                remove_tree(stored)
                shutil.copytree(staged, stored)
            rows[name] = {"repo": repo, "sha": sha, "hash": fresh}
        return rows, kept
    finally:
        remove_tree(temp)


def advance_pins() -> int:
    """Take the newest version of every skill from its author. Returns how many were held back."""
    catalog, lock = load_catalog(), load_lock()
    groups: dict[str, list[dict]] = {}
    for entry in catalog["skills"]:
        if not is_own(entry):
            groups.setdefault(entry["repo"], []).append(entry)

    def advance(repo: str) -> tuple[dict, list[str]]:
        head = newest(groups[repo][0])
        behind = [e for e in groups[repo] if e["sha"] != head]
        return advance_group(repo, head, behind, lock) if behind else ({}, [])

    moved, held = {}, 0
    with ThreadPoolExecutor(max_workers=6) as pool:
        jobs = {pool.submit(advance, repo): repo for repo in groups}
        for job in as_completed(jobs):
            try:
                rows, kept = job.result()
            except SkillsError as error:
                rows, kept = {}, [f"{jobs[job]}: {error}"]
            moved.update(rows)
            held += len(kept)
            for name in rows:
                print(f"new   {name}", flush=True)
            for reason in kept:
                print(f"kept  {reason}", flush=True)
    for entry in catalog["skills"]:
        if entry["name"] in moved:
            entry["sha"] = moved[entry["name"]]["sha"]
    if moved:
        write_json(CATALOG, catalog)
        write_json(LOCK, dict(sorted((lock | moved).items())))
        cmd_index(argparse.Namespace())
    print(f"{len(moved)} skills moved to a newer version, {held} held back")
    return held


def refresh(root: Path, catalog: dict) -> None:
    """Bring one skill folder up to date, leaving anything the user edited or removed alone."""
    entries = {e["name"]: e for e in catalog["skills"]}
    changed = 0
    for name, installed in read_json(root / RECORD, {}).items():
        target = root / name
        if not target.exists():
            continue
        if name not in entries:
            print(f"keep  {name}: no longer in the collection")
        elif wanted_hash(entries[name]) == installed:
            continue
        elif tree_hash(target) != installed:
            print(f"keep  {name}: you changed it (install --force replaces it)")
        else:
            try:
                put_skill(entries[name], root)
            except SkillsError as error:
                print(f"FAIL  {name}: {error}")
                continue
            changed += 1
            print(f"updated  {name}")
    print(f"{root}: {changed} updated")


def pull() -> bool:
    """Get the newest collection. False when this copy has no remote to pull from."""
    try:
        git("rev-parse", "--abbrev-ref", "@{upstream}", cwd=ROOT)
    except SkillsError:
        return False
    git("pull", "-q", "--ff-only", cwd=ROOT)
    return True


def cmd_update(args: argparse.Namespace) -> int:
    if not args.no_pull and (ROOT / ".git").exists():
        if pull():
            # The pull may have replaced this very file, so let the new one finish the job.
            again = [sys.executable, str(ROOT / "scripts" / "skills.py"), "update", "--no-pull"]
            return subprocess.run(again + ["--latest"] * args.latest, check=False).returncode
        print("This copy has no remote to pull from; using the files that are here.")
    if args.latest:
        advance_pins()
    places = [Path(p) for p in read_json(PLACES, [])]
    catalog = load_catalog()
    for root in places:
        if root.exists():
            refresh(root, catalog)
    if not places:
        print("Nothing is installed from this copy yet; run setup.")
    return 0


# --- taking in new skills ---------------------------------------------------


def list_skills(repo: str, sha: str) -> list[str]:
    """Folders of a repository that hold a SKILL.md; "" is the repository itself."""
    temp = Path(tempfile.mkdtemp(prefix="skills-"))
    try:
        open_commit(repo, sha, temp)
        files = git("ls-tree", "-r", "--name-only", "-z", "FETCH_HEAD", cwd=temp).split("\0")
    finally:
        remove_tree(temp)
    found = [f[: -len("SKILL.md")].rstrip("/") for f in files if f.split("/")[-1] == "SKILL.md"]
    # Many repositories keep a copy per agent in .claude, .cursor and so on.
    visible = [p for p in found if not any(part.startswith(".") for part in p.split("/"))]
    return sorted(visible or found)


def licence_of(folder: Path) -> tuple[str, bool]:
    """The licence, and whether its files may be stored here. Unsure means no."""
    text = " ".join(b" ".join(licence_text(folder).values()).decode("utf-8", "replace").split())
    if not text:
        return "not stated", False
    restricted = r"noncommercial|non-commercial|all rights reserved|commons clause|sharealike"
    if re.search(restricted, text, re.IGNORECASE):
        return "restricted, read its licence file", False
    for name, phrase in {
        "Apache-2.0": "Apache License Version 2.0",
        "MIT": "Permission is hereby granted, free of charge",
        "ISC": "Permission to use, copy, modify, and/or distribute this software for any purpose",
        "BSD": "Redistribution and use in source and binary forms",
        "CC-BY-4.0": "Creative Commons Attribution 4.0",
        "CC0-1.0": "CC0 1.0 Universal",
    }.items():
        if phrase in text:
            return name, True
    return "unrecognised, read its licence file", False


def display_name(login: str) -> str:
    """The author's name on their GitHub profile, for the credits."""
    request = Request(f"https://api.github.com/users/{login}", headers={"User-Agent": "skills"})
    try:
        with urlopen(request, timeout=15) as response:
            name = json.load(response).get("name")
    except (OSError, ValueError):
        name = None
    return " ".join((name or login).split())


def cmd_add(args: argparse.Namespace) -> int:
    catalog, lock = load_catalog(), load_lock()
    repo = re.sub(r"^https://github\.com/|(\.git)?/?$", "", args.source)
    if not REPO.match(repo):
        raise SkillsError("give the repository as OWNER/REPO or its GitHub address")
    if args.pack not in catalog["packs"]:
        if not args.about:
            packs = ", ".join(catalog["packs"])
            raise SkillsError(f"no pack '{args.pack}' ({packs}); --about 'TEXT' creates it")
        catalog["packs"][args.pack] = args.about
    sha = newest({"repo": repo})
    found = {(path or repo).split("/")[-1]: path for path in list_skills(repo, sha)}
    wanted = args.skill or (list(found) if args.all or len(found) == 1 else [])
    if not wanted or set(wanted) - set(found):
        for name in found:
            print(f"  {name}")
        raise SkillsError(f"{repo} has {len(found)} skills; choose with --skill NAME or --all")
    if args.rename and len(wanted) != 1:
        raise SkillsError("--rename works with one skill at a time")
    author = repo.split("/")[0]
    temp = Path(tempfile.mkdtemp(prefix="skills-"))
    try:
        checkout = temp / "checkout"
        checkout.mkdir()
        shared = [args.shared.strip("/")] if args.shared else []
        fetch_commit(repo, sha, [found[w] for w in wanted] + shared, checkout)
        staged: list[tuple[dict, Path]] = []
        problems = []
        for number, folder in enumerate(wanted):
            target = temp / "staged" / str(number)
            entry = {"name": folder, "pack": args.pack, "repo": repo, "path": found[folder]}
            if args.exclude:
                entry["exclude"] = args.exclude
            if shared and uses_shared(checkout / found[folder], shared[0]):
                entry["shared"] = shared[0]
            copy_skill(entry, checkout, target)
            header = frontmatter((target / "SKILL.md").read_text(encoding="utf-8"))
            entry["name"] = args.rename or header.get("name", folder)
            if args.rename:
                rename_skill(target, args.rename)
                entry["renamed"] = True
            licence, storable = licence_of(target)
            about = args.use_when or re.split(r"(?<=[.!?])\s", header.get("description", ""))[0]
            entry |= {"sha": sha, "license": licence, "tier": "core" if args.core else "extra"}
            entry["use_when"] = about[:200]
            if args.requires:
                entry["requires"] = args.requires
            if not storable:
                entry["fetch"] = True
            problems += content_problems(entry, target)
            staged.append((entry, target))
        catalog["authors"].setdefault(author, display_name(author))
        catalog["authors"] = dict(sorted(catalog["authors"].items(), key=lambda a: a[0].lower()))
        catalog["skills"] += [entry for entry, _ in staged]
        problems += catalog_problems(catalog)
        if problems:
            raise SkillsError("nothing was added:\n  " + "\n  ".join(problems))
        for entry, target in staged:
            lock[entry["name"]] = {"repo": repo, "sha": sha, "hash": tree_hash(target)}
            if not is_fetched(entry):
                shutil.copytree(target, skill_dir(entry))
    finally:
        remove_tree(temp)
    write_json(CATALOG, catalog)
    write_json(LOCK, dict(sorted(lock.items())))
    cmd_index(args)
    for entry, _ in staged:
        how = "downloaded from the author on install" if is_fetched(entry) else "stored here"
        print(f"added {entry['name']} by {catalog['authors'][author]}: {entry['license']}, {how}")
    print("Read each SKILL.md, then: setup --skill NAME")
    return 0


def cmd_list(args: argparse.Namespace) -> int:
    catalog = load_catalog()
    for pack, about in catalog["packs"].items():
        wanted = [a.lower() for a in args.author]
        entries = [
            e
            for e in catalog["skills"]
            if e["pack"] == pack and (not wanted or author_of(e).lower() in wanted)
        ]
        if not entries or (args.pack and pack not in args.pack):
            continue
        print(f"\n{pack}: {about}")
        for entry in entries:
            mark = "*" if entry["tier"] == "core" else " "
            print(f"  {mark} {entry['name']:<34} {author_of(entry):<20} {entry['use_when']}")
    print("\n* = core, installed by --pack; the rest need --all, --author or --skill NAME")
    return 0


def author_name(catalog: dict, entry: dict) -> str:
    return "This collection" if is_own(entry) else catalog["authors"][author_of(entry)]


def by_author(catalog: dict) -> dict[str, list[dict]]:
    groups: dict[str, list[dict]] = {}
    for entry in catalog["skills"]:
        groups.setdefault(author_of(entry), []).append(entry)
    return dict(sorted(groups.items(), key=lambda g: (g[0] == "own", -len(g[1]), g[0].lower())))


def repo_links(entries: list[dict]) -> str:
    repos = sorted({e["repo"] for e in entries}, key=str.lower)
    return ", ".join(
        f"[{r.removeprefix('https://')}]({r})"
        if r.startswith("https://")
        else f"[{r}](https://github.com/{r})"
        for r in repos
    )


def render_credits(catalog: dict) -> str:
    """The README table that credits every author and links to the original."""
    out = ["| Author | Skills | Original | Folder | Licence |", "|---|---|---|---|---|"]
    for login, entries in by_author(catalog).items():
        if login == "own":
            continue
        licences = "; ".join(sorted({e["license"] for e in entries}))
        out.append(
            f"| [{catalog['authors'][login]}]({author_url(catalog, login)}) | {len(entries)} | "
            f"{repo_links(entries)} | [`{login.lower()}`](skills/{login.lower()}) | {licences} |"
        )
    return "\n".join(out).replace(" (c) ", " © ")


def render_author(catalog: dict, login: str, entries: list[dict]) -> str:
    """The README of one author's folder."""
    if login == "own":
        out = ["# Made for this collection", "", "Written here because no good one was found."]
    else:
        out = [
            f"# Skills by {catalog['authors'][login]}",
            "",
            f"All credit goes to [{catalog['authors'][login]}]({author_url(catalog, login)}).",
            f"Original: {repo_links(entries)}. Copies are pinned. Nothing is edited but the",
            "`name:` line where noted, and some large demo files are left out. See the original for news, issues and support.",
        ]
    out += ["", "| Skill | Pack | Use it when | Licence |", "|---|---|---|---|"]
    for e in sorted(entries, key=lambda e: e["name"]):
        name = f"[`{e['name']}`]({e['name']}/SKILL.md)"
        if is_fetched(e):
            name = f"`{e['name']}` (downloaded from the author on install)"
        if e.get("renamed"):
            name += " (renamed here)"
        cells = [name, e["pack"], e["use_when"], e["license"]]
        out.append("| " + " | ".join(c.replace("|", "\\|") for c in cells) + " |")
    return "\n".join(out) + "\n"


def render_index(catalog: dict) -> str:
    out = [
        "# Catalog",
        "",
        "Generated from `catalog/skills.json` by `python scripts/skills.py index`. Do not edit.",
        "",
        "**Core** skills are what `install --pack` copies. **Extra** skills overlap with a core",
        "one or serve a narrower job; add them with `--skill NAME` or `--all`. **Fetched** skills",
        "may be used but not redistributed, so `install` downloads them from their author.",
    ]
    for pack, about in catalog["packs"].items():
        entries = [e for e in catalog["skills"] if e["pack"] == pack]
        out += ["", f"## {pack}", "", f"{about} ({len(entries)} skills)", ""]
        out += [
            "| Skill | Author | Tier | Use it when | Needs | Source | Licence |",
            "|---|---|---|---|---|---|---|",
        ]
        for e in sorted(entries, key=lambda e: (e["tier"] != "core", e["name"])):
            if is_own(e):
                source = "this repo"
            else:
                url = f"https://github.com/{e['repo']}/tree/{e['sha']}/{e['path']}".rstrip("/")
                source = repo_links([e]) if e.get("archive") else f"[{e['repo']}]({url})"
            local = f"../skills/{author_of(e).lower()}/{e['name']}/SKILL.md"
            cells = [
                f"`{e['name']}` (fetched)" if is_fetched(e) else f"[`{e['name']}`]({local})",
                author_name(catalog, e),
                e["tier"],
                e["use_when"],
                e.get("requires", "none"),
                source,
                e["license"],
            ]
            out.append("| " + " | ".join(c.replace("|", "\\|") for c in cells) + " |")
    return "\n".join(out) + "\n"


def render_marketplace(catalog: dict) -> str:
    """One Claude Code plugin per pack, holding its stored core skills."""
    plugins = []
    for pack, about in catalog["packs"].items():
        paths = [
            f"./skills/{author_of(e).lower()}/{e['name']}"
            for e in catalog["skills"]
            if e["pack"] == pack and e["tier"] == "core" and not is_fetched(e)
        ]
        if paths:
            plugins.append(
                {
                    "name": f"{pack}-skills",
                    "description": about,
                    "source": "./",
                    "strict": False,
                    "skills": paths,
                }
            )
    data = {
        "name": "ai-agent-skills-collection",
        "owner": {"name": "AI Agent Skills Collection"},
        "metadata": {"description": "Pinned, checked and credited skills for AI agents"},
        "plugins": plugins,
    }
    return json.dumps(data, indent=2, ensure_ascii=False) + "\n"


def generated(catalog: dict) -> dict[Path, str]:
    pages = {INDEX: render_index(catalog), MARKETPLACE: render_marketplace(catalog)}
    for login, entries in by_author(catalog).items():
        pages[SKILLS / login.lower() / "README.md"] = render_author(catalog, login, entries)
    if README.exists():
        text = README.read_text(encoding="utf-8")
        start, end = CREDITS
        if start in text and end in text:
            before, after = text.split(start)[0], text.split(end)[1]
            pages[README] = f"{before}{start}\n{render_credits(catalog)}\n{end}{after}"
    if (ROOT / "site").is_dir():
        pages[ROOT / "site" / "data.js"] = extras.render_site(ROOT, catalog)
    return pages | extras.pages(ROOT)


def cmd_mcp(args: argparse.Namespace) -> int:
    servers = {s["name"]: s for s in extras.load(ROOT, "mcps.json").get("mcps", [])}
    if not args.name:
        for name, server in servers.items():
            print(f"  {name:<20} {server['author_name']:<18} {server['what']}")
        print("\nmcp NAME shows how to set one up; mcp NAME --to PROJECT adds it to a project")
        return 0
    if args.name not in servers:
        raise SkillsError(f"unknown server '{args.name}' ({', '.join(servers)})")
    server = servers[args.name]
    print("\n".join(extras.notes(server)) + "\n")
    if "config" not in server:
        print(server["manual"])
    elif not args.to:
        print(f"{extras.MCP_FILES[args.agent]}\n")
        print(extras.show_config(server, args.agent, os.name == "nt"))
    else:
        project = Path(args.to).resolve()
        if not project.is_dir():
            raise SkillsError(f"{project} is not a folder")
        try:
            print(extras.write_config(server, args.agent, project))
        except ValueError as error:
            raise SkillsError(str(error)) from error
    return 0


def cmd_index(_: argparse.Namespace) -> int:
    for path, text in generated(load_catalog()).items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8", newline="\n")
    print("updated the catalog page, the credits and the plugin manifest")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="skills", description=__doc__.splitlines()[0])
    commands = parser.add_subparsers(dest="command", required=True)

    listing = commands.add_parser("list", help="show packs and skills")
    listing.add_argument("--pack", action="append", default=[])
    listing.add_argument("--author", action="append", default=[])
    listing.set_defaults(run=cmd_list)

    setup = commands.add_parser("setup", help="install for every agent on this computer")
    setup.add_argument(
        "--pack",
        action="append",
        default=[],
        help="default: ui, sites and engineering; all takes every pack",
    )
    setup.add_argument("--author", action="append", default=[], help="all skills of one author")
    setup.add_argument("--skill", action="append", default=[])
    setup.add_argument("--all", action="store_true", help="include a pack's extra skills")
    setup.add_argument("--agent", action="append", choices=list(AGENTS), default=[])
    setup.add_argument("--to", help="a project folder instead of your home folder")
    setup.add_argument("--dry-run", action="store_true")
    setup.set_defaults(run=cmd_setup)

    update = commands.add_parser("update", help="refresh everything installed from here")
    update.add_argument("--latest", action="store_true", help="also take new upstream versions")
    update.add_argument("--no-pull", action="store_true", help="do not pull this repository")
    update.set_defaults(run=cmd_update)

    install = commands.add_parser("install", help="copy skills into a project")
    install.add_argument("--pack", action="append", default=[])
    install.add_argument("--author", action="append", default=[])
    install.add_argument("--skill", action="append", default=[])
    install.add_argument("--all", action="store_true", help="include a pack's extra skills")
    install.add_argument("--to", required=True, help="the project folder")
    install.add_argument("--agent", choices=list(AGENTS), default="claude")
    install.add_argument("--force", action="store_true")
    install.add_argument("--dry-run", action="store_true")
    install.set_defaults(run=cmd_install)

    add = commands.add_parser("add", help="take in new skills from a GitHub repository")
    add.add_argument("source", help="OWNER/REPO or its GitHub address")
    add.add_argument("--pack", required=True, help="the pack it belongs to")
    add.add_argument("--about", help="describe a new pack, which creates it")
    add.add_argument("--skill", action="append", default=[])
    add.add_argument("--all", action="store_true", help="every skill in the repository")
    add.add_argument("--core", action="store_true", help="install it with its pack")
    add.add_argument("--use-when", help="when to use it; default: its own description")
    add.add_argument("--requires", help="tools, keys and paid services it needs")
    add.add_argument("--exclude", action="append", help="files to leave out, such as *.mp4")
    add.add_argument("--shared", help="a folder beside the skills that some of them read")
    add.add_argument("--rename", help="a different name, if the name is taken")
    add.set_defaults(run=cmd_add)

    mcp = commands.add_parser("mcp", help="list, show or add MCP servers")
    mcp.add_argument("name", nargs="?")
    mcp.add_argument("--agent", choices=list(extras.MCP_FILES), default="claude")
    mcp.add_argument("--to", help="the project folder to add it to")
    mcp.set_defaults(run=cmd_mcp)

    sync = commands.add_parser("sync", help="re-vendor from the pinned commits")
    sync.add_argument("names", nargs="*")
    sync.set_defaults(run=cmd_sync)

    for name, func, text in (
        ("check", cmd_check, "verify the catalog and every vendored file"),
        ("outdated", cmd_outdated, "compare the pins with upstream"),
        ("index", cmd_index, "regenerate docs/catalog.md and the plugin manifest"),
    ):
        commands.add_parser(name, help=text).set_defaults(run=func)

    args = parser.parse_args(argv)
    try:
        return args.run(args)
    except SkillsError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2


def cli() -> int:
    """Entry point. Installed as a command, it keeps a copy of the collection and runs that."""
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if CATALOG.exists():
        return main()
    home = Path(os.environ.get("AGENT_SKILLS_HOME") or Path.home() / ".agent-skills")
    script = home / "scripts" / "skills.py"
    if not script.exists():
        source = os.environ.get("AGENT_SKILLS_REPO") or SOURCE
        print(f"Downloading the collection to {home} ...", flush=True)
        clone = ["git", "clone", "-q", "--depth", "1", "-c", "core.longpaths=true", source]
        if subprocess.run([*clone, str(home)], check=False).returncode:
            print(f"error: could not download {source}", file=sys.stderr)
            return 2
    return subprocess.run([sys.executable, str(script), *sys.argv[1:]], check=False).returncode


if __name__ == "__main__":
    raise SystemExit(cli())
