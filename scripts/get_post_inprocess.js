import { pathToFileURL } from 'url';
import fs from 'fs';
import path from 'path';

const buildIndex = path.resolve(process.cwd(), 'build', 'index.js');
if (!fs.existsSync(buildIndex)) {
  console.error('Error: built module not found. Run `npm run build` first.');
  process.exit(1);
}

(async () => {
  try {
    const mod = await import(pathToFileURL(buildIndex).href);
    if (!mod.callTool) {
      console.error('Error: callTool export not found in built module.');
      process.exit(1);
    }

    console.log('Fetching post 58 via in-process MCP tool...');
    const resp = await mod.callTool('wordpress_get_post', { id: 58 });
    console.log('Tool response:');
    console.log(JSON.stringify(resp, null, 2));
  } catch (err) {
    console.error('Invocation failed:', err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
})();
