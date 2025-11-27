/**
 * Script to inspect revisions of the VibeType post
 */

import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const config = {
    url: process.env.WORDPRESS_URL || '',
    username: process.env.WORDPRESS_USERNAME || '',
    appPassword: process.env.WORDPRESS_APP_PASSWORD || '',
};

// Ensure URL doesn't end with a slash
const baseUrl = config.url.replace(/\/$/, '');
const auth = Buffer.from(`${config.username}:${config.appPassword}`).toString('base64');

const client = axios.create({
    baseURL: `${baseUrl}/wp-json/wp/v2`,
    headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
    },
});

async function inspectRevisions() {
    try {
        // 1. Find the post (ID 58)
        const postId = 58;
        console.log(`Inspecting revisions for Post ID: ${postId}`);

        // 2. Get revisions
        const revisionsResponse = await client.get(`/posts/${postId}/revisions`);
        const revisions = revisionsResponse.data;

        console.log(`Found ${revisions.length} revisions.`);

        revisions.forEach((rev, index) => {
            console.log(`\n[${index}] Revision ID: ${rev.id} - Date: ${rev.date}`);
            console.log(`Title: ${rev.title.rendered}`);
            console.log(`Excerpt: ${rev.excerpt.rendered.substring(0, 100)}...`);
        });

        // Fetch the content of the oldest revision (likely original) or the one before my last edit
        if (revisions.length > 1) {
            // The most recent one is index 0 (my overwrite), so index 1 or 2 should be the previous one.
            const targetRevId = revisions[1].id;
            console.log(`\nFetching content for Revision ${targetRevId}...`);
            const rev = await client.get(`/posts/${postId}/revisions/${targetRevId}`);
            console.log('--- Content ---');
            console.log(rev.data.content.rendered.substring(0, 500) + '...');
        }

    } catch (error) {
        console.error('Error:', error.message);
        if (error.response) {
            console.error('Data:', error.response.data);
        }
    }
}

inspectRevisions();
