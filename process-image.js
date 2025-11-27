/**
 * Script to process image with ImageMagick (WSL) and upload via MCP
 */

import { spawn, execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverPath = path.join(__dirname, 'build', 'index.js');

// Source image path (from previous step)
const sourcePath = 'C:/Users/Reign/.gemini/antigravity/brain/4b20212f-dbf2-4479-b399-03caf8b1f78d/wordpress_mcp_architecture_1764144167147.png';
const localName = 'mcp-arch.png';
const optimizedName = 'mcp-arch-optimized.webp';

// 1. Copy image to current dir
console.log('📂 Copying source image...');
fs.copyFileSync(sourcePath, path.join(__dirname, localName));

// 2. Process with WSL ImageMagick
console.log('🎨 Optimizing with ImageMagick (WSL)...');
try {
    // Convert to WebP, resize to 1200px width, quality 85
    // Note: We assume the current directory is mounted in WSL
    // We need to use the WSL path for the current directory
    // A simple way is to just run `wsl convert mcp-arch.png ...` if we are in the dir
    // But `execSync` runs in the CWD.

    const cmd = `wsl convert "${localName}" -resize 1200 -quality 85 -define webp:lossless=false "${optimizedName}"`;
    console.log(`Running: ${cmd}`);
    execSync(cmd, { stdio: 'inherit' });

    if (!fs.existsSync(path.join(__dirname, optimizedName))) {
        throw new Error('Optimized file not created');
    }
    console.log('✅ Image optimized successfully!');
} catch (e) {
    console.error('❌ ImageMagick failed:', e.message);
    process.exit(1);
}

// 3. Upload via MCP
console.log('🔌 Connecting to MCP Server...');
const server = spawn('node', [serverPath], {
    env: process.env,
    stdio: ['pipe', 'pipe', 'inherit']
});

let buffer = '';
let step = 0;

function send(message) {
    server.stdin.write(JSON.stringify(message) + '\n');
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
        } catch (e) { }
    }
});

function handleResponse(response) {
    if (step === 0 && response.result && response.result.capabilities) {
        console.log('✅ Server Initialized');
        send({ jsonrpc: '2.0', method: 'notifications/initialized' });

        // Read optimized file
        const fileBuffer = fs.readFileSync(path.join(__dirname, optimizedName));
        const base64 = fileBuffer.toString('base64');

        console.log('📤 Uploading optimized image...');
        step = 1;
        send({
            jsonrpc: '2.0',
            id: 2,
            method: 'tools/call',
            params: {
                name: 'wordpress_upload_media',
                arguments: {
                    filename: 'wordpress-mcp-architecture-optimized.webp',
                    mimeType: 'image/webp',
                    fileBase64: base64,
                    post: 58,
                    insertToContent: true
                }
            }
        });
    }
    else if (step === 1 && response.id === 2) {
        if (response.error) {
            console.error('❌ Upload failed:', response.error);
            process.exit(1);
        }

        const content = JSON.parse(response.result.content[0].text);
        console.log('✅ Upload Complete!');
        const mediaId = content.id;
        console.log(`Media ID: ${mediaId}`);

        // Next: Update Metadata
        console.log('📝 Updating Metadata...');
        step = 2;
        send({
            jsonrpc: '2.0',
            id: 3,
            method: 'tools/call',
            params: {
                name: 'wordpress_update_media',
                arguments: {
                    id: mediaId,
                    title: 'WordPress MCP Architecture (Optimized)',
                    alt_text: 'Diagram showing AI Agent connecting to WordPress via MCP Server',
                    caption: 'Architecture of the WordPress MCP Server (Processed via ImageMagick in WSL)',
                    description: 'Technical diagram illustrating the connection between a local AI agent and a WordPress site using the Model Context Protocol. Optimized to WebP format.'
                }
            }
        });
    }
    else if (step === 2 && response.id === 3) {
        console.log('✅ Metadata Updated!');
        process.exit(0);
    }
}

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
