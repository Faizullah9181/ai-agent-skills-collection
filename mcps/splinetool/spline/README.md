# Spline MCP

Builds editable 3D scenes and sites in Spline.

By [Spline](https://github.com/splinetool), MIT. Original: <https://github.com/splinetool/spline-skills>.

- **Needs:** A Spline account
- **Take care:** It works in your Spline account in their cloud. The first use asks you to sign in. Pair it with the `spline` skill

## Set up

In a project:

```powershell
agent-skills mcp spline --to ../my-site
```

Add `--agent cursor` or `--agent gemini` for those. Or paste it yourself:

`.mcp.json`

```json
{
  "mcpServers": {
    "spline": {
      "type": "http",
      "url": "https://mcp.spline.design/mcp"
    }
  }
}
```

`.cursor/mcp.json`

```json
{
  "mcpServers": {
    "spline": {
      "url": "https://mcp.spline.design/mcp"
    }
  }
}
```

`.gemini/settings.json`

```json
{
  "mcpServers": {
    "spline": {
      "httpUrl": "https://mcp.spline.design/mcp"
    }
  }
}
```

`.codex/config.toml`

```toml
[mcp_servers.spline]
url = "https://mcp.spline.design/mcp"
```
