/**
 * Fetch full content of Revision 93 for Post 58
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

async function fetchFullRevision() {
    try {
        const postId = 58;
        const revisionId = 93;

        console.log(`Fetching FULL content for Post ${postId}, Revision ${revisionId}...`);
        const rev = await client.get(`/posts/${postId}/revisions/${revisionId}`);

        console.log('--- START CONTENT ---');
        console.log(rev.data.content.rendered);
        console.log('--- END CONTENT ---');

    } catch (error) {
        console.error('Error:', error.message);
    }
}

fetchFullRevision();
