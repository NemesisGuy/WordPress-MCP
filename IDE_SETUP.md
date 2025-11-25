# WordPress MCP Server - IDE Configuration

## ✅ Connection Verified

Your WordPress MCP server successfully connected to your WordPress site!

## Using with MCP in Your IDE

Since you're using MCP agents in your IDE (not Claude Desktop), here's how to configure it:

### Configuration File

Create or update your MCP settings file. The location depends on your IDE:

**For most IDEs with MCP support**, add this to your MCP configuration:

```json
{
	"mcpServers": {
		"wordpress": {
			"command": "node",
			"args": ["C:\\Users\\<YourUser>\\Projects\\WordPress-MCP\\build\\index.js"]
		}
	}
}
```

> **Note**: Since your `.env` file is already configured with credentials, the server will automatically load them.

### Available Commands

Once configured, you can interact with WordPress through your IDE using natural language:

#### Creating Content
- "Create a WordPress post called 'My First AI Post' with some content"
- "Create a draft page titled 'About Us'"

#### Reading Content
- "List my recent WordPress posts"
- "Show me WordPress post with ID 123"
- "Get all pages from my WordPress site"

#### Updating Content
- "Update WordPress post 123 and change the title"
- "Publish draft post 456"

#### Managing Content
- "Delete WordPress post 789"
- "Show me all WordPress categories"
- "List all tags on my site"

# WordPress MCP Server · IDE Integration

The MCP server already talks to your WordPress site. This guide explains how to wire it into IDEs that speak the Model Context Protocol—VS Code extensions, Cursor, JetBrains, or custom MCP-aware tooling.

## 1. Prerequisites

- `npm run build` has been executed at least once so `build/index.js` exists.
- `.env` contains valid WordPress credentials (see `README.md`).
- Your IDE ships with an MCP client or plug-in (e.g., `vscode-mcp`, VibeType MCP bridge, Cursor MCP profiles).

## 2. Create or update the MCP settings file

Every host stores MCP configs a little differently:

| Environment | Where to edit |
| --- | --- |
| VS Code with the MCP extension | `settings.json` (workspace or user) → `"mcp.servers"` |
| Cursor | `~/.cursor/mcp.json` |
| JetBrains IDEs | Settings → Tools → MCP Servers |
| Custom hosts | Consult the plug-in docs (usually JSON or YAML) |

Add the WordPress server entry:

```json
{
  "mcpServers": {
    "wordpress": {
      "command": "node",
      "args": ["C:\\Users\\<YourUser>\\Projects\\WordPress-MCP\\build\\index.js"],
      "cwd": "C:\\Users\\<YourUser>\\Projects\\WordPress-MCP"
    }
  }
}
```

Because the server reads `.env` automatically, you rarely need to inline credentials. Only inject `env` overrides when you want the IDE to target a different WordPress instance than your default.

### Example VS Code profile (with local VibeType server)

```json
{
  "servers": {
    "VibeType-MCP": {
      "url": "http://127.0.0.1:9032",
      "type": "http"
    },
    "wordpress": {
      "command": "node",
      "args": ["C:\\Users\\<YourUser>\\Projects\\WordPress-MCP\\build\\index.js"],
      "cwd": "C:\\Users\\<YourUser>\\Projects\\WordPress-MCP"
    }
  },
  "inputs": []
}
```

> Keep backslashes escaped on Windows paths. If you move the repository, update both `args` and `cwd`.

## 3. Validate the connection

1. Build the project (`npm run build`).
2. Start the IDE and open the MCP console/panel.
3. Issue a simple request such as `List my WordPress posts`.
4. Confirm the `wordpress_list_posts` tool executes without errors.

If the IDE cannot spawn the server, launch it manually to inspect logs:

```powershell
cd C:\Users\<YourUser>\Projects\WordPress-MCP
node build/index.js
```

You should see `Successfully connected to WordPress site!` before the IDE attaches.

## 4. Everyday prompts

Use natural language—your IDE will map the request to the correct tool:

- “Create a WordPress post called ‘My First AI Post’ with some content.”
- “List my recent WordPress posts and show excerpts.”
- “Publish draft post 456.”
- “Delete WordPress post 789 permanently.”
- “Show all tags so I can clean up duplicates.”

Tip: prefix requests with “WordPress:” when other MCP servers are active, so routing stays deterministic.


## 5. Tool reference

| Tool | Typical use | Notes |
| --- | --- | --- |
| `wordpress_create_post` | Draft/publish blog posts | Supply `status: "draft"` while editing.
| `wordpress_update_post` | Revise text, status, categories, slug | Requires `id`. Use `slug` to set a custom URL.
| `wordpress_list_posts` | Retrieve recents or search | Accepts pagination + search filters.
| `wordpress_create_page` | Build marketing/landing pages | Supports hierarchical `parent` IDs.
| `wordpress_update_page` | Revise text, status, parent, slug | Requires `id`. Use `slug` to set a custom URL.
| `wordpress_list_categories` | Audit taxonomy tree | Great before reorganizing menus.
| `wordpress_list_tags` | Spot redundant tags | Combine with IDE linting prompts.
| `wordpress_upload_media` | Upload images and files to WordPress | Use `fileBase64`, `filename`, and `mimeType`; optional `post` attaches as `featured_media`.
| `wordpress_get_media` | Inspect a specific media item | Provide `id` to fetch metadata and `source_url`.
| `wordpress_list_media` | Browse or search uploaded media | Supports pagination and `media_type` filtering.
| `wordpress_delete_media` | Remove media items | Provide `id` (and `force` to bypass trash). 

For the full catalog and parameter breakdown, see the [Tool catalog](README.md#tool-catalog).

## 6. Troubleshooting inside IDEs

- **Server never shows up**: Verify `npm run build` created `build/index.js` and that your path is correct.
- **Permission denied**: Make sure the MCP plug-in can execute Node.js; some sandboxed IDEs require explicit permission.
- **401 errors**: Re-run `node test-create-post.js` to confirm your `.env` credentials are still valid.
- **Multiple WordPress accounts**: Duplicate this repo per site or override `env` per IDE profile to avoid cross-posting.

Once everything is stable, keep `IDE_SETUP.md` handy as the canonical reference for teammates who want the same workflow.