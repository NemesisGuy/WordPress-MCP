/**
 * Script to use the actual MCP Server via JSON-RPC over stdio
 * This simulates an MCP client (like Claude Desktop or an IDE) interacting with the server.
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverPath = path.join(__dirname, 'build', 'index.js');

// Spawn the MCP server
const server = spawn('node', [serverPath], {
    env: process.env, // Pass current env vars (credentials)
    stdio: ['pipe', 'pipe', 'inherit'] // Pipe stdin/stdout, inherit stderr for logs
});

let buffer = '';
let step = 0;
let postId = 0;

// Helper to send JSON-RPC message
function send(message) {
    const str = JSON.stringify(message);
    console.log(`\n📤 Sending: ${str.substring(0, 100)}...`);
    server.stdin.write(str + '\n');
}

// Handle server output
server.stdout.on('data', (data) => {
    buffer += data.toString();

    // Process complete lines
    const lines = buffer.split('\n');
    buffer = lines.pop(); // Keep incomplete line in buffer

    for (const line of lines) {
        if (!line.trim()) continue;

        try {
            const response = JSON.parse(line);
            console.log(`\n📥 Received: ${JSON.stringify(response).substring(0, 100)}...`);
            handleResponse(response);
        } catch (e) {
            console.log('Received non-JSON:', line);
        }
    }
});

function handleResponse(response) {
    // 1. Initialize response
    if (step === 0 && response.result && response.result.capabilities) {
        console.log('✅ Server Initialized');
        send({
            jsonrpc: '2.0',
            method: 'notifications/initialized'
        });

        // Next: List posts to find the one to update
        step = 1;
        send({
            jsonrpc: '2.0',
            id: 2,
            method: 'tools/call',
            params: {
                name: 'wordpress_list_posts',
                arguments: {
                    search: 'MCP Server',
                    per_page: 1
                }
            }
        });
    }
    // 2. List Posts response
    else if (step === 1 && response.id === 2) {
        const content = JSON.parse(response.result.content[0].text);
        if (content.length > 0) {
            postId = content[0].id;
            console.log(`✅ Found Post ID: ${postId}`);

            // Next: Update the post
            step = 2;
            updatePost(postId);
        } else {
            console.error('❌ Post not found via MCP tool');
            process.exit(1);
        }
    }
    // 3. Update Post response
    else if (step === 2 && response.id === 3) {
        console.log('✅ Post Updated via MCP Tool!');
        console.log('Response:', response.result.content[0].text);
        process.exit(0);
    }
}

function updatePost(id) {
    const htmlContent = `
<!-- wp:heading -->
<h2>🚀 Introducing the WordPress MCP Server</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We have successfully deployed a <strong>Model Context Protocol (MCP)</strong> server for WordPress! This allows AI agents to directly interact with this website to manage content, media, and users.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3>✨ What can it do?</h3>
<!-- /wp:heading -->

<!-- wp:list -->
<ul>
    <li><strong>Create & Edit Posts:</strong> AI can draft, format, and publish articles.</li>
    <li><strong>Manage Media:</strong> Upload images and update metadata like alt text.</li>
    <li><strong>Organize Content:</strong> Create categories and tags on the fly.</li>
    <li><strong>User Management:</strong> Handle user accounts and permissions.</li>
</ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>This post was updated using the <strong>actual MCP Protocol</strong> via JSON-RPC! It demonstrates the full agentic workflow.</p>
<!-- /wp:paragraph -->

<!-- wp:quote -->
<blockquote class="wp-block-quote">
<p>"The future of content management is conversational."</p>
</blockquote>
<!-- /wp:quote -->
    `;

    // We need to find tag IDs first technically, but for this demo let's assume 
    // we want to just update content. If we wanted tags, we'd call wordpress_list_tags first.
    // Let's just update content and status to prove the point.

    send({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
            name: 'wordpress_update_post',
            arguments: {
                id: id,
                content: htmlContent,
                status: 'publish'
            }
        }
    });
}

// Start the handshake
console.log('🔌 Connecting to MCP Server...');
send({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: {
            name: 'test-script',
            version: '1.0.0'
        }
    }
});
