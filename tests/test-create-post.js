/**
 * Test script to create a WordPress post using the MCP server
 * This demonstrates how the MCP tools work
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

async function createTestPost() {
    console.log('Creating a test post on your WordPress site...\n');

    try {
        const post = await client.createPost({
            title: 'Second Test Post via MCP Server 🤖',
            content: `
        <h2>It works!</h2>
        
        <p>This is the second post created to verify the WordPress MCP server is working correctly.</p>
        
        <p>Since the server is running locally on your machine, you can use it to:</p>
        <ul>
            <li>Draft blog posts</li>
            <li>Update existing content</li>
            <li>Manage your site structure</li>
        </ul>
      `,
            status: 'draft',
        });

        console.log('✅ Post created successfully!\n');
        console.log('Post Details:');
        console.log('-------------');
        console.log(`ID: ${post.id}`);
        console.log(`Title: ${post.title.rendered}`);
        console.log(`Status: ${post.status}`);
        console.log(`Link: ${post.link}`);
        console.log(`\n🎉 Check your WordPress admin to see the new draft post!`);

    } catch (error) {
        console.error('❌ Error creating post:', error.message);
    }
}

createTestPost();
