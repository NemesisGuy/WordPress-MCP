/**
 * Test script for Advanced WordPress Features
 */

import { WordPressClient } from '../build/wordpress-client.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const config = {
    url: process.env.WORDPRESS_URL || '',
    username: process.env.WORDPRESS_USERNAME || '',
    appPassword: process.env.WORDPRESS_APP_PASSWORD || '',
};

const client = new WordPressClient(config);

async function testAdvancedFeatures() {
    console.log('🧪 Testing Advanced WordPress Features...\n');

    try {
        // 1. Create a new Category
        console.log('1. Creating "AI Generated" Category...');
        const category = await client.createCategory({
            name: 'AI Generated Content',
            description: 'Content created by AI agents',
            slug: 'ai-generated'
        });
        console.log(`✅ Category created: ${category.name} (ID: ${category.id})\n`);

        // 2. Create a new Tag
        console.log('2. Creating "MCP" Tag...');
        const tag = await client.createTag({
            name: 'MCP Protocol',
            description: 'Model Context Protocol',
            slug: 'mcp-protocol'
        });
        console.log(`✅ Tag created: ${tag.name} (ID: ${tag.id})\n`);

        // 3. List Posts to find one to comment on
        const posts = await client.listPosts({ per_page: 1 });
        if (posts.length > 0) {
            const postId = posts[0].id;
            console.log(`3. Creating comment on post ID ${postId}...`);

            const comment = await client.createComment({
                post: postId,
                content: 'This is a test comment created via the MCP server! 🤖',
            });
            console.log(`✅ Comment created: ID ${comment.id} - Status: ${comment.status}\n`);
        } else {
            console.log('⚠️ No posts found to comment on.\n');
        }

        // 4. List Users
        console.log('4. Listing Users...');
        const users = await client.listUsers();
        console.log(`✅ Found ${users.length} users:`);
        users.forEach(u => console.log(`   - ${u.name} (${u.slug})`));

    } catch (error) {
        console.error('❌ Error during test:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
    }
}

testAdvancedFeatures();
