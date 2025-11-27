/**
 * Script to fix the MCP Server post formatting and add tags
 */

import { WordPressClient } from './build/wordpress-client.js';
import dotenv from 'dotenv';

dotenv.config();

const config = {
    url: process.env.WORDPRESS_URL || '',
    username: process.env.WORDPRESS_USERNAME || '',
    appPassword: process.env.WORDPRESS_APP_PASSWORD || '',
};

const client = new WordPressClient(config);

async function fixPost() {
    console.log('🔧 Fixing MCP Server post...');

    try {
        // 1. Setup Tags
        const tagNames = ['MCP', 'AI Agent', 'WordPress', 'Automation'];
        const tagIds = [];

        console.log('Checking tags...');
        for (const name of tagNames) {
            // Try to find existing tag
            const existing = await client.listTags({ search: name });
            const match = existing.find(t => t.name.toLowerCase() === name.toLowerCase());

            if (match) {
                tagIds.push(match.id);
            } else {
                // Create new tag
                console.log(`Creating tag: ${name}`);
                const newTag = await client.createTag({ name });
                tagIds.push(newTag.id);
            }
        }

        // 2. Find the post
        console.log('Finding post...');
        const posts = await client.listPosts({ search: 'MCP Server', per_page: 1 });

        if (posts.length === 0) {
            console.error('❌ Could not find the post about MCP Server.');
            return;
        }

        const post = posts[0];
        console.log(`Found post: "${post.title.rendered}" (ID: ${post.id})`);

        // 3. Update the post
        console.log('Updating content and tags...');

        const newContent = `
<!-- wp:heading -->
<h2>🚀 Introducing the WordPress MCP Server</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We have successfully deployed a <strong>Model Context Protocol (MCP)</strong> server for WordPress! This allows AI agents to directly interact with this website to manage content, media, and users.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3>✨ What can it do?</h3>
<!-- /wp:heading -->

<!-- wp:list -->
<ul>
    <li><strong>Create & Edit Posts:</strong> AI can draft, format, and publish articles.</li>
    <li><strong>Manage Media:</strong> Upload images and update metadata like alt text.</li>
    <li><strong>Organize Content:</strong> Create categories and tags on the fly.</li>
    <li><strong>User Management:</strong> Handle user accounts and permissions.</li>
</ul>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>This post itself was formatted and tagged by an AI agent using the MCP protocol. It demonstrates the power of agentic workflows in content management.</p>
<!-- /wp:paragraph -->

<!-- wp:quote -->
<blockquote class="wp-block-quote">
<p>"The future of content management is conversational."</p>
</blockquote>
<!-- /wp:quote -->
        `;

        const updated = await client.updatePost({
            id: post.id,
            content: newContent,
            tags: tagIds,
            status: 'publish' // Make sure it's published
        });

        console.log(`✅ Post updated successfully!`);
        console.log(`Link: ${updated.link}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.response) {
            console.error('Data:', error.response.data);
        }
    }
}

fixPost();
