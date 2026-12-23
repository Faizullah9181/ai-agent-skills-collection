# Nano Banana MCP

Makes and edits images with Google's Nano Banana.

By [ConEchoAI](https://github.com/ConechoAI), MIT. Original: <https://github.com/ConechoAI/Nano-Banana-MCP>.

- **Needs:** Node 18+, a Gemini API key (paid)
- **Key:** set `GEMINI_API_KEY` in your environment. It is never written to a file.
- **Take care:** Every image costs money and your prompts and pictures go to Google. Last updated in November 2025, so it may not offer the newest model; the `research-visuals` skill does

## Set up

In a project:

```powershell
agent-skills mcp nano-banana --to ../my-site
```

Add `--agent cursor` or `--agent gemini` for those. Or paste it yourself:

`.mcp.json`

```json
{
  "mcpServers": {
    "nano-banana": {
      "command": "npx",
      "args": [
        "-y",
        "nano-banana-mcp@1.0.3"
      ],
      "env": {
        "GEMINI_API_KEY": "${GEMINI_API_KEY}"
      }
    }
  }
}
```

`.cursor/mcp.json`

```json
{
  "mcpServers": {
    "nano-banana": {
      "command": "npx",
      "args": [
        "-y",
        "nano-banana-mcp@1.0.3"
      ],
      "env": {
        "GEMINI_API_KEY": "${env:GEMINI_API_KEY}"
      }
    }
  }
}
```

`.gemini/settings.json`

```json
{
  "mcpServers": {
    "nano-banana": {
      "command": "npx",
      "args": [
        "-y",
        "nano-banana-mcp@1.0.3"
      ],
      "env": {
        "GEMINI_API_KEY": "$GEMINI_API_KEY"
      }
    }
  }
}
```

`.codex/config.toml`

```toml
[mcp_servers.nano-banana]
command = "npx"
args = ["-y", "nano-banana-mcp@1.0.3"]
env_vars = ["GEMINI_API_KEY"]
```

On Windows the command above starts `npx` through `cmd /c`, which it needs there.
