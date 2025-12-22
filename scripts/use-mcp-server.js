/**
 * Script to use the actual MCP Server via JSON-RPC over stdio
 * (moved into `scripts/` as an example client)
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverPath = path.join(__dirname, '..', 'build', 'index.js');

// Spawn the MCP server
const server = spawn('node', [serverPath], {
    env: process.env,
    stdio: ['pipe', 'pipe', 'inherit']
});

let buffer = '';
let step = 0;
let postId = 0;

function send(message) {
    const str = JSON.stringify(message);
    console.log(`\n📤 Sending: ${str.substring(0, 100)}...`);
    server.stdin.write(str + '\n');
}

server.stdout.on('data', (data) => {
    buffer += data.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop();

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
    if (step === 0 && response.result && response.result.capabilities) {
        console.log('✅ Server Initialized');
        send({
            jsonrpc: '2.0',
            method: 'notifications/initialized'
        });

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
    else if (step === 1 && response.id === 2) {
        const content = JSON.parse(response.result.content[0].text);
        if (content.length > 0) {
            postId = content[0].id;
            console.log(`✅ Found Post ID: ${postId}`);

            step = 2;
            updatePost(postId);
        } else {
            console.error('❌ Post not found via MCP tool');
            process.exit(1);
        }
    }
    else if (step === 2 && response.id === 3) {
        console.log('✅ Post Updated via MCP Tool!');
        console.log('Response:', response.result.content[0].text);
        process.exit(0);
    }
}

function updatePost(id) {
    const htmlContent = `...`;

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
