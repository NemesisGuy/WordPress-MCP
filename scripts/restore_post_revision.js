import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const baseUrl = (process.env.WORDPRESS_URL || '').replace(/\/$/, '');
const username = process.env.WORDPRESS_USERNAME || '';
const appPassword = process.env.WORDPRESS_APP_PASSWORD || '';
const postId = Number(process.argv[2] || '58');

if (!baseUrl || !username || !appPassword) {
  console.error('Missing WP credentials in .env');
  process.exit(1);
}

const auth = Buffer.from(`${username}:${appPassword}`).toString('base64');
const client = axios.create({
  baseURL: `${baseUrl}/wp-json/wp/v2`,
  headers: {
    Authorization: `Basic ${auth}`,
    'Content-Type': 'application/json',
  },
});

async function main() {
  try {
    console.log('Fetching current post...');
    const postRes = await client.get(`/posts/${postId}`);
    const currentContent = postRes.data.content?.rendered || '';

    console.log('Fetching revisions...');
    const revRes = await client.get(`/posts/${postId}/revisions`);
    const revisions = revRes.data;
    if (!Array.isArray(revisions) || revisions.length === 0) {
      console.error('No revisions found for post', postId);
      process.exit(1);
    }

    // Find the most recent revision whose content differs from current and is non-trivial
    let chosen = null;
    for (const rev of revisions) {
      const revContent = rev.content?.rendered || rev.content || '';
      if (!revContent) continue;
      if (revContent !== currentContent && revContent.replace(/\s+/g, '').length > 50) {
        chosen = rev;
        break;
      }
    }

    if (!chosen) {
      console.error('No suitable previous revision found to restore. Showing latest revision for manual inspection.');
      console.log(JSON.stringify(revisions[0], null, 2));
      process.exit(1);
    }

    const restoreContent = chosen.content?.rendered || chosen.content;
    console.log('Restoring content from revision', chosen.id);
    const updateRes = await client.post(`/posts/${postId}`, { content: restoreContent });
    console.log('Post restored. New content length:', (updateRes.data.content?.rendered || '').length);
    console.log('Post link:', updateRes.data.link);
  } catch (err) {
    console.error('Error restoring revision:', err.response?.data || err.message || err);
    process.exit(1);
  }
}

main();
