import dotenv from 'dotenv';
import { WordPressClient } from '../build/wordpress-client.js';

dotenv.config();

const config = {
  url: process.env.WORDPRESS_URL || '',
  username: process.env.WORDPRESS_USERNAME || '',
  appPassword: process.env.WORDPRESS_APP_PASSWORD || '',
};

const client = new WordPressClient(config);

async function insertHero(postId, mediaId) {
  try {
    const media = await client.getMedia(mediaId);
    const source = media.source_url;

    const post = await client.getPost(postId);
    const existing = post.content?.raw || post.content || post.content?.rendered || '';

    const imgHtml = `<figure><img src="${source}" alt="${media.title?.rendered || media.alt_text || media.title || ''}" /></figure>\n\n`;

    const updated = await client.updatePost({ id: postId, content: imgHtml + existing });
    console.log('✅ Post updated with hero image', updated.id, updated.link);
  } catch (err) {
    console.error('❌ Failed:', err.message);
  }
}

if (process.argv.length < 4) {
  console.log('Usage: node scripts/insert-image-hero.js <postId> <mediaId>');
  process.exit(1);
}

const postId = Number(process.argv[2]);
const mediaId = Number(process.argv[3]);
insertHero(postId, mediaId);
