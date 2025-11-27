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

if (!config.url || !config.username || !config.appPassword) {
  console.error('Missing WP config in .env. Aborting.');
  process.exit(1);
}

const wpClient = new WordPressClient(config);

// Minimal programmatic MCP callTool implementation for the tools we need
async function callTool(name, args) {
  switch (name) {
    case 'wordpress_upload_media': {
      const filename = args.filename;
      const mimeType = args.mimeType;
      const fileBase64 = args.fileBase64;
      const postId = args.post;
      const buffer = Buffer.from(fileBase64, 'base64');
      const media = await wpClient.uploadMedia(buffer, filename, mimeType);
      if (postId) {
        await wpClient.updatePost({ id: postId, featured_media: media.id });
      }
      return { id: media.id, link: media.link, source_url: media.source_url, post: media.post };
    }

    case 'wordpress_get_media': {
      const media = await wpClient.getMedia(args.id);
      return media;
    }

    case 'wordpress_update_post': {
      const post = await wpClient.updatePost({
        id: args.id,
        title: args.title,
        content: args.content,
        status: args.status,
        excerpt: args.excerpt,
        categories: args.categories,
        tags: args.tags,
        slug: args.slug,
      });
      return { id: post.id, title: post.title.rendered, link: post.link, slug: post.slug };
    }

    default:
      throw new Error(`Tool not implemented in this caller: ${name}`);
  }
}

async function main() {
  try {
    const filepath = path.resolve(process.cwd(), 'mcpwpimage.png');
    if (!fs.existsSync(filepath)) {
      console.error('Image not found at', filepath);
      process.exit(1);
    }

    const filename = path.basename(filepath);
    const mimeType = 'image/png';
    const fileBase64 = fs.readFileSync(filepath).toString('base64');
    console.log('Calling MCP tool: wordpress_upload_media');
    const mediaInfo = await callTool('wordpress_upload_media', { filename, mimeType, fileBase64, post: 58 });
    console.log('Upload result:', mediaInfo);

    console.log('Fetching media to get source_url via MCP tool: wordpress_get_media');
    const media = await callTool('wordpress_get_media', { id: mediaInfo.id });

    // Fetch post to prepend
    const postBefore = await wpClient.getPost(58);
    const existing = postBefore.content?.raw || postBefore.content || postBefore.content?.rendered || '';
    const imgHtml = `<figure><img src="${media.source_url}" alt="${media.title?.rendered || media.alt_text || ''}" /></figure>\n\n`;

    console.log('Calling MCP tool: wordpress_update_post to prepend image');
    const updated = await callTool('wordpress_update_post', { id: 58, content: imgHtml + existing });
    console.log('Post updated via MCP tool:', updated);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

// Run main when script is executed
main();
