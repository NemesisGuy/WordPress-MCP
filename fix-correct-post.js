/**
 * Script to fix the specific MCP Server post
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
    console.log('🔧 Fixing specific MCP Server post...');

    try {
        // 1. Setup Tags
        const tagNames = ['MCP', 'AI Agent', 'WordPress', 'Automation'];
        const tagIds = [];

        console.log('Checking tags...');
        for (const name of tagNames) {
            const existing = await client.listTags({ search: name });
            const match = existing.find(t => t.name.toLowerCase() === name.toLowerCase());

            if (match) {
                tagIds.push(match.id);
            } else {
                console.log(`Creating tag: ${name}`);
                const newTag = await client.createTag({ name });
                tagIds.push(newTag.id);
            }
        }

        // 2. Find the post by specific title
        const targetTitle = "Bring WordPress Into Your Agent Workflows with the WordPress MCP Server";
        console.log(`Finding post: "${targetTitle}"...`);

        // Search might return multiple, we need to filter
        const posts = await client.listPosts({ search: 'WordPress MCP Server', per_page: 10 });

        // Fuzzy match or exact match
        const post = posts.find(p =>
            p.title.rendered.includes('Bring WordPress Into Your Agent Workflows') ||
            p.title.rendered.includes('WordPress MCP Server')
        );

        if (!post) {
            console.error('❌ Could not find the post.');
            console.log('Available posts matching search:');
            posts.forEach(p => console.log(`- ${p.title.rendered} (ID: ${p.id})`));
            return;
        }

        console.log(`Found post: "${post.title.rendered}" (ID: ${post.id})`);

        // Double check we are not overwriting VibeType again
        if (post.title.rendered.includes('VibeType')) {
            console.error('❌ ABORTING: Attempted to select VibeType post again.');
            return;
        }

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
            status: 'publish'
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
