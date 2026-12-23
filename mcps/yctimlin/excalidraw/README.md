# Excalidraw MCP

Draws and edits whiteboard diagrams on a live canvas.

By [yctimlin](https://github.com/yctimlin), MIT. Original: <https://github.com/yctimlin/mcp_excalidraw>.

- **Needs:** Node
- **Take care:** It opens a canvas on local port 3000. The `excalidraw-skill` skill does the same through commands, so you rarely need both

## Set up

In a project:

```powershell
agent-skills mcp excalidraw --to ../my-site
```

Add `--agent cursor` or `--agent gemini` for those. Or paste it yourself:

`.mcp.json`

```json
{
  "mcpServers": {
    "excalidraw": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-excalidraw-server@2.2.0"
      ]
    }
  }
}
```

`.cursor/mcp.json`

```json
{
  "mcpServers": {
    "excalidraw": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-excalidraw-server@2.2.0"
      ]
    }
  }
}
```

`.gemini/settings.json`

```json
{
  "mcpServers": {
    "excalidraw": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-excalidraw-server@2.2.0"
      ]
    }
  }
}
```

`.codex/config.toml`

```toml
[mcp_servers.excalidraw]
command = "npx"
args = ["-y", "mcp-excalidraw-server@2.2.0"]
```

On Windows the command above starts `npx` through `cmd /c`, which it needs there.
