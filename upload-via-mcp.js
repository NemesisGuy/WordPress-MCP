/**
 * Script to upload an image using the MCP Server via JSON-RPC
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverPath = path.join(__dirname, 'build', 'index.js');
// Path to the generated image (adjust if needed based on where generate_image saves it)
// The tool output said: C:/Users/Reign/.gemini/antigravity/brain/4b20212f-dbf2-4479-b399-03caf8b1f78d/wordpress_mcp_architecture_1764144167147.png
// We need to copy it or read it from there. 
// Since I cannot easily access the absolute path outside my workspace in this script without hardcoding,
// I will assume the agent will copy it to the project root or I'll use the absolute path provided.
const imagePath = 'C:/Users/Reign/.gemini/antigravity/brain/4b20212f-dbf2-4479-b399-03caf8b1f78d/wordpress_mcp_architecture_1764144167147.png';

// Spawn the MCP server
const server = spawn('node', [serverPath], {
    env: process.env,
    stdio: ['pipe', 'pipe', 'inherit']
});

let buffer = '';
let step = 0;

function send(message) {
    const str = JSON.stringify(message);
    // console.log(`\n📤 Sending: ${str.substring(0, 100)}...`);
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
            handleResponse(response);
        } catch (e) {
            // console.log('Log:', line);
        }
    }
});

function handleResponse(response) {
    if (step === 0 && response.result && response.result.capabilities) {
        console.log('✅ Server Initialized');
        send({ jsonrpc: '2.0', method: 'notifications/initialized' });

        // Read image file
        console.log('Reading image file...');
        try {
            const fileBuffer = fs.readFileSync(imagePath);
            const base64 = fileBuffer.toString('base64');

            console.log('📤 Uploading image via MCP tool...');
            step = 1;
            send({
                jsonrpc: '2.0',
                id: 2,
                method: 'tools/call',
                params: {
                    name: 'wordpress_upload_media',
                    arguments: {
                        filename: 'wordpress-mcp-architecture.png',
                        mimeType: 'image/png',
                        fileBase64: base64,
                        post: 58, // Attach to the correct post
                        insertToContent: true // Add to content
                    }
                }
            });
        } catch (err) {
            console.error('❌ Error reading image:', err.message);
            process.exit(1);
        }
    }
    else if (step === 1 && response.id === 2) {
        if (response.error) {
            console.error('❌ Upload failed:', response.error);
            process.exit(1);
        }

        const content = JSON.parse(response.result.content[0].text);
        console.log('✅ Image Uploaded Successfully!');
        console.log(`ID: ${content.id}`);
        console.log(`URL: ${content.source_url}`);
        console.log(`Attached to Post: ${content.post}`);
        process.exit(0);
    }
}

// Start
console.log('🔌 Connecting to MCP Server...');
send({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'test-script', version: '1.0.0' }
    }
});
