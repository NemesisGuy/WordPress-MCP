import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { WordPressClient } from '../build/wordpress-client.js';

dotenv.config();

const config = {
  url: process.env.WORDPRESS_URL || '',
  username: process.env.WORDPRESS_USERNAME || '',
  appPassword: process.env.WORDPRESS_APP_PASSWORD || '',
};

const client = new WordPressClient(config);

async function uploadFile(filepath, attachToPost) {
  const filename = path.basename(filepath);
  const content = fs.readFileSync(filepath);
  const mimeType = 'image/png'; // update as relevant

  try {
    const media = await client.uploadMedia(content, filename, mimeType);
    console.log('✅ Uploaded media', media.id, media.source_url);

    if (attachToPost) {
      const post = await client.updatePost({ id: attachToPost, featured_media: media.id });
      console.log('✅ Attached as featured_media to post', post.id);
    }
  } catch (err) {
    console.error('❌ Upload failed:', err.message);
  }
}

if (process.argv.length < 3) {
  console.log('Usage: node test-upload-media.js <path-to-file> [postId]');
  process.exit(1);
}

const filepath = process.argv[2];
const attachToPost = process.argv[3] ? Number(process.argv[3]) : undefined;
uploadFile(filepath, attachToPost);
