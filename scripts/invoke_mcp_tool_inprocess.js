import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

// This script dynamically imports the built MCP module and calls its exported `callTool`.
// It uploads `mcpwpimage.png` from the repository root and inserts it into post 58.

// Prefer locating the built module from the repository root (process.cwd()),
// which is more reliable on Windows when running from the terminal.
const buildIndex = path.resolve(process.cwd(), 'build', 'index.js');

if (!fs.existsSync(buildIndex)) {
  console.error('Error: built module not found at', buildIndex, 'Run `npm run build` first.');
  process.exit(1);
}

(async () => {
  try {
    const mod = await import(pathToFileURL(buildIndex).href);
    if (!mod.callTool) {
      console.error('Error: callTool export not found in built module.');
      process.exit(1);
    }

    const imagePath = path.resolve(process.cwd(), 'mcpwpimage.png');
    if (!fs.existsSync(imagePath)) {
      console.error(`Error: image not found at ${imagePath}`);
      process.exit(1);
    }

    const buffer = fs.readFileSync(imagePath);
    const base64 = buffer.toString('base64');

    console.log('Uploading image and inserting into post 58 using MCP tool (in-process)...');

    const resp = await mod.callTool('wordpress_upload_media', {
      filename: 'mcpwpimage.png',
      mimeType: 'image/png',
      fileBase64: base64,
      post: 58,
      insertToContent: true,
    });

    console.log('Tool response:');
    console.log(JSON.stringify(resp, null, 2));
  } catch (err) {
    console.error('Invocation failed:', err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
})();
