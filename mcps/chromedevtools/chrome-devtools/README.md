# Chrome DevTools MCP

Opens your page in Chrome, checks it and measures its speed.

By [Chrome DevTools](https://github.com/ChromeDevTools), BSD-3-Clause. Original: <https://github.com/ChromeDevTools/chrome-devtools-mcp>.

- **Needs:** Node, Chrome
- **Take care:** The agent can see everything in the browser it opens, so do not sign in to private accounts there. Google's usage statistics are switched off here

## Set up

In a project:

```powershell
agent-skills mcp chrome-devtools --to ../my-site
```

Add `--agent cursor` or `--agent gemini` for those. Or paste it yourself:

`.mcp.json`

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": [
        "-y",
        "chrome-devtools-mcp@1.17.0",
        "--no-usage-statistics"
      ]
    }
  }
}
```

`.cursor/mcp.json`

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": [
        "-y",
        "chrome-devtools-mcp@1.17.0",
        "--no-usage-statistics"
      ]
    }
  }
}
```

`.gemini/settings.json`

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": [
        "-y",
        "chrome-devtools-mcp@1.17.0",
        "--no-usage-statistics"
      ]
    }
  }
}
```

`.codex/config.toml`

```toml
[mcp_servers.chrome-devtools]
command = "npx"
args = ["-y", "chrome-devtools-mcp@1.17.0", "--no-usage-statistics"]
```

On Windows the command above starts `npx` through `cmd /c`, which it needs there.
