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

// Minimal programmatic MCP tool caller (same pattern as mcp_invoke_tool.js)
async function callTool(name, args) {
  switch (name) {
    case 'wordpress_get_post': {
      const post = await wpClient.getPost(args.id);
      return post;
    }
    case 'wordpress_update_post': {
      const post = await wpClient.updatePost({ id: args.id, content: args.content });
      return post;
    }
    default:
      throw new Error(`Tool not implemented in this caller: ${name}`);
  }
}

function removeDuplicateFiguresKeeping(featuredSrc, html) {
  // Find all <figure>...</figure> blocks with <img src="..."> and dedupe by src
  const figRegex = /<figure[\s\S]*?<\/figure>/gi;
  const imgSrcRegex = /<img[^>]*src=["']([^"']+)["'][^>]*>/i;

  const figures = html.match(figRegex) || [];
  if (figures.length <= 1) return html; // nothing to do

  const kept = new Set();
  const keepList = [];

  // Prefer figure that contains featuredSrc
  let featuredFound = false;
  for (const f of figures) {
    const m = f.match(imgSrcRegex);
    const src = m ? m[1] : null;
    if (src && src === featuredSrc) {
      keepList.push(f);
      kept.add(src);
      featuredFound = true;
      break;
    }
  }

  // If no featured found, keep first figure
  if (!featuredFound && figures.length > 0) {
    const m = figures[0].match(imgSrcRegex);
    const src = m ? m[1] : null;
    if (src) {
      keepList.push(figures[0]);
      kept.add(src);
    }
  }

  // Now add other figures with unique srcs (but not duplicates)
  for (const f of figures) {
    const m = f.match(imgSrcRegex);
    const src = m ? m[1] : null;
    if (!src) continue;
    if (kept.has(src)) continue;
    keepList.push(f);
    kept.add(src);
  }

  // Replace sequence of figures in the html with the kept ones joined by two newlines
  // We'll remove all original figures and then insert the kept ones at the top where the first figure appeared
  const firstFigIndex = html.search(figRegex);
  if (firstFigIndex === -1) return html;

  // Remove all figures
  const htmlWithoutFigures = html.replace(figRegex, '');

  // Prepare cleaned figures block
  const cleanedFigures = keepList.join('\n\n');

  // Insert cleaned figures at the first figure position (or at the start if not found)
  const before = htmlWithoutFigures.slice(0, firstFigIndex);
  const after = htmlWithoutFigures.slice(firstFigIndex);
  const newHtml = before + cleanedFigures + '\n\n' + after;
  return newHtml;
}

function tidyWhitespace(html) {
  // Collapse multiple blank lines to two, trim edges
  return html.replace(/(\r\n|\r|\n){3,}/g, '\n\n').trim();
}

async function main() {
  const postId = Number(process.argv[2] || '58');
  try {
    console.log('Fetching post via MCP tool: wordpress_get_post');
    const post = await callTool('wordpress_get_post', { id: postId });

    // Determine featured media source_url if available
    let featuredSrc = null;
    try {
      if (post.featured_media) {
        const media = await wpClient.getMedia(post.featured_media);
        featuredSrc = media.source_url;
      }
    } catch (e) {
      // ignore
    }

    const rendered = post.content?.rendered || '';
    let cleaned = removeDuplicateFiguresKeeping(featuredSrc, rendered);
    cleaned = tidyWhitespace(cleaned);

    if (cleaned === rendered) {
      console.log('No changes necessary to post content.');
      return;
    }

    console.log('Updating post content via MCP tool: wordpress_update_post');
    const updated = await callTool('wordpress_update_post', { id: postId, content: cleaned });
    console.log('Post updated:', updated.id, updated.link);
  } catch (err) {
    console.error('Cleanup failed:', err.response?.data || err.message || err);
    process.exit(1);
  }
}

main();
