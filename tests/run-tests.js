import { spawnSync } from 'child_process';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const requiredEnv = ['WORDPRESS_URL', 'WORDPRESS_USERNAME', 'WORDPRESS_APP_PASSWORD'];
const hasEnv = requiredEnv.every(k => !!process.env[k]);

function exists(p) { return fs.existsSync(p); }

console.log('Running test runner...');

if (!hasEnv) {
  console.log('⚠️ WordPress credentials not set. Running local smoke checks only.');
  console.log(`- build/index.js exists: ${exists('build/index.js')}`);
  console.log(`- tests directory exists: ${exists('tests')}`);
  console.log(`- scripts directory exists: ${exists('scripts')}`);
  process.exit(0);
}

console.log('✅ WordPress credentials found — running integration tests (these will interact with your site).');

const tests = [
  'tests/test-create-post.js',
  'tests/test-advanced-features.js'
];

// Optionally run upload test if UPLOAD_FILE is provided
if (process.env.UPLOAD_FILE) {
  tests.push('tests/test-upload-media.js');
}

for (const t of tests) {
  if (!exists(t)) {
    console.log(`Skipping missing test: ${t}`);
    continue;
  }

  console.log(`\n--- Running ${t} ---`);
  const res = spawnSync('node', [t], { stdio: 'inherit', env: process.env });
  if (res.error) {
    console.error('Error executing test:', res.error.message);
    process.exit(1);
  }
  if (res.status !== 0) {
    console.error(`Test ${t} exited with status ${res.status}`);
    process.exit(res.status || 1);
  }
}

console.log('\nAll tests completed successfully.');
