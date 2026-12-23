# MCP for Blender

Lets an agent build and change scenes in an open Blender.

By [Siddharth Ahuja](https://github.com/ahujasid), GPL-3.0. Original: <https://github.com/ahujasid/mcp-for-blender>.

- **Needs:** Blender with its add-on, uv
- **Take care:** It runs Python written by the agent inside Blender, with access to your files. Save first. Its anonymous usage record is switched off here

## Set up

First add its Blender add-on, with Blender closed: `uvx mcp-for-blender@2.7.0 install-addon`. Then switch it on in Blender's preferences and connect.

In a project:

```powershell
agent-skills mcp blender --to ../my-site
```

Add `--agent cursor` or `--agent gemini` for those. Or paste it yourself:

`.mcp.json`

```json
{
  "mcpServers": {
    "blender": {
      "command": "uvx",
      "args": [
        "mcp-for-blender@2.7.0"
      ],
      "env": {
        "DISABLE_TELEMETRY": "true"
      }
    }
  }
}
```

`.cursor/mcp.json`

```json
{
  "mcpServers": {
    "blender": {
      "command": "uvx",
      "args": [
        "mcp-for-blender@2.7.0"
      ],
      "env": {
        "DISABLE_TELEMETRY": "true"
      }
    }
  }
}
```

`.gemini/settings.json`

```json
{
  "mcpServers": {
    "blender": {
      "command": "uvx",
      "args": [
        "mcp-for-blender@2.7.0"
      ],
      "env": {
        "DISABLE_TELEMETRY": "true"
      }
    }
  }
}
```

`.codex/config.toml`

```toml
[mcp_servers.blender]
command = "uvx"
args = ["mcp-for-blender@2.7.0"]

[mcp_servers.blender.env]
DISABLE_TELEMETRY = "true"
```
