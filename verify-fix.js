/**
 * Verify the post fix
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

async function verify() {
    try {
        const post = await client.getPost(58);

        console.log(JSON.stringify({
            title: post.title.rendered,
            featured_media: post.featured_media,
            has_image_in_content: post.content.rendered.includes('<img'),
            content_snippet: post.content.rendered.substring(0, 200)
        }, null, 2));

    } catch (error) {
        console.error(error);
    }
}

verify();
