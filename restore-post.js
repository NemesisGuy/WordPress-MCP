/**
 * Script to restore the VibeType post to Revision 65
 */

import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const config = {
    url: process.env.WORDPRESS_URL || '',
    username: process.env.WORDPRESS_USERNAME || '',
    appPassword: process.env.WORDPRESS_APP_PASSWORD || '',
};

const baseUrl = config.url.replace(/\/$/, '');
const auth = Buffer.from(`${config.username}:${config.appPassword}`).toString('base64');

const client = axios.create({
    baseURL: `${baseUrl}/wp-json/wp/v2`,
    headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
    },
});

async function restorePost() {
    try {
        // 1. Get Revision 65 content
        // Note: We need the post ID (62) from previous step
        const postId = 62;
        const revisionId = 65;

        console.log(`Fetching content from Revision ${revisionId}...`);
        const revision = await client.get(`/posts/${postId}/revisions/${revisionId}`);
        const originalContent = revision.data.content.rendered;
        const originalTitle = revision.data.title.rendered;
        const originalExcerpt = revision.data.excerpt.rendered;

        console.log(`Title: ${originalTitle}`);

        // 2. Update the post
        console.log('Restoring post content...');
        const response = await client.post(`/posts/${postId}`, {
            title: originalTitle,
            content: originalContent,
            excerpt: originalExcerpt,
            status: 'publish'
        });

        console.log(`✅ Post restored successfully!`);
        console.log(`Link: ${response.data.link}`);

    } catch (error) {
        console.error('Error:', error.message);
        if (error.response) {
            console.error('Data:', error.response.data);
        }
    }
}

restorePost();
