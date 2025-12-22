# Bring WordPress Into Your Agent Workflows with the WordPress MCP Server

*November 24, 2025 · 6 min read*

If you love drafting ideas with an AI assistant but dread copying everything into WordPress, this project is for you. The WordPress MCP Server wraps the familiar WordPress REST API in the [Model Context Protocol (MCP)](https://modelcontextprotocol.io) so any MCP-capable agent—Claude Desktop, VS Code MCP plug-ins, or DIY automations—can publish and manage content on your behalf.

## Why MCP for WordPress?

- **Hands-free publishing**: Dictate or type into your favorite agent and let it handle posts, pages, categories, and tags.
- **Local-first trust**: Run the server on your own machine. Credentials stay in your `.env`, never on someone else’s cloud.
- **Type-safe reliability**: Built with TypeScript and shared interfaces to prevent accidental payload errors.
- **Agent-friendly**: Ships with clear tool definitions so assistants immediately know how to interact with your site.

## What you can automate

| Scenario | How the MCP server helps |
| --- | --- |
| Morning content planning | Ask “List my five most recent posts and summarize each” to get instant context. |
| Draft collaboration | Dictate ideas verbally, let the agent push a draft post with `status: "draft"`, then finish in wp-admin. |
| Landing page refresh | “Update WordPress page 42 with the new hero copy and publish it.” |
| Taxonomy clean-up | “List all WordPress categories and tags so I can merge duplicates.” |

Behind the scenes the server exposes curated tools such as `wordpress_create_post`, `wordpress_update_page`, and taxonomy listing helpers so agents can work safely within predefined boundaries.

The server now also supports uploading media (images and files) via the `wordpress_upload_media` tool. To use it, an agent must first read a file from the local machine, encode it into a Base64 string, and then pass that string to the tool. This ensures a reliable and secure transfer. Once uploaded, the media can optionally be attached to a post as a featured image.

## Getting started in under 10 minutes


1. Clone the repo and install dependencies:
   ```bash
   git clone https://github.com/NemesisGuy/WordPress-MCP.git
   cd WordPress-MCP
   npm install
   ```
2. Copy `.env.example` to `.env`, then drop in your WordPress URL, username, and Application Password.
3. Run `npm run build` followed by `node test-create-post.js` to confirm everything can talk to WordPress.
4. Register the server with your MCP host. Example Claude Desktop snippet:

```json
{
  "mcpServers": {
    "wordpress": {
      "command": "node",
      "args": ["C:\\Users\\<YourUser>\\Projects\\WordPress-MCP\\build\\index.js"],
      "env": {
        "WORDPRESS_URL": "https://your-site.com",
        "WORDPRESS_USERNAME": "your-username",
        "WORDPRESS_APP_PASSWORD": "xxxx xxxx xxxx xxxx xxxx xxxx"
      }
    }
  }
}
```

5. Restart the client, say “List my WordPress posts,” and watch it pull live data.

## Designed for IDEs and automation

Prefer to work inside VS Code or other MCP-enabled IDEs? The project includes `IDE_SETUP.md` with a drop-in configuration plus guidance for running side-by-side with additional local agents. Because the server uses stdio, it slots into virtually any workflow that can spawn a Node.js process.

## Tested VS Code profile (anonymized)

Here is the MCP snippet I validated inside VS Code. Swap in your own username or workspace path where indicated, but keep the escaped backslashes for Windows:

```json
{
  "servers": {
    "wordpress": {
      "command": "node",
      "args": ["C:\\Users\\<YourUser>\\Projects\\WordPress-MCP\\build\\index.js"],
      "cwd": "C:\\Users\\<YourUser>\\Projects\\WordPress-MCP"
    }
  },
  "inputs": []
}
```

Pair this with any local MCP endpoint (outlined in `IDE_SETUP.md`) if you want voice-driven prompts and clipboard workflows alongside WordPress automation.

## Built-in guardrails

- Application Passwords can be revoked at any time.
- HTTPS is strongly recommended; the server never exposes credentials over plain HTTP.
- The included smoke test (`test-create-post.js`) helps you spot misconfigurations before an agent publishes anything.

## Roadmap

- Content templates so agents can start from reusable outlines.
- Fine-grained role profiles (e.g., “landing page editor” vs “blog editor”).
- Additional analytics tools to surface top-performing content directly in your IDE.

## Try it today

Grab the code on <a href="https://github.com/NemesisGuy/WordPress-MCP">GitHub</a>, wire it into your MCP client, and reclaim the time you spend juggling WordPress tabs. Contributions are welcome—whether that’s docs, new tools, or integration recipes for your favorite agent stack.
