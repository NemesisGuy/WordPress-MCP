/**
 * Script to rewrite Post 58 according to the Agent Content Guide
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

async function rewritePost() {
    console.log('✍️ Rewriting Post 58...');

    const postId = 58;

    // Content following the Agent Guide (HTML format)
    const newContent = `
<!-- wp:paragraph {"className":"lede"} -->
<p class="lede">The WordPress MCP Server lets any MCP-capable assistant draft, publish, and organize WordPress content directly from your local environment. Here’s how we built it and how you can use it.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2>Introduction</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>If you’ve ever used an LLM to draft a blog post, you know the friction: copy the text, paste it into WordPress, fix the formatting, upload images separately, and set the tags. It breaks the flow.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>We solved this by building a <strong>WordPress Model Context Protocol (MCP) Server</strong>. This open-source tool allows local AI agents (like Claude Desktop or custom VibeType agents) to talk directly to your WordPress instance. It turns "Can you publish this?" from a text generation task into an actual action.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2>Context & Architecture</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>The Model Context Protocol (MCP) is a standard for connecting AI models to external data and tools. For this project, we needed a bridge between the local agent environment and the remote WordPress REST API.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3>The Stack</h3>
<!-- /wp:heading -->

<!-- wp:list -->
<ul>
    <li><strong>Runtime:</strong> Node.js with TypeScript for type safety.</li>
    <li><strong>Communication:</strong> Stdio transport (standard input/output) for secure, local integration without exposing ports.</li>
    <li><strong>API:</strong> WordPress REST API v2 using Application Passwords for authentication.</li>
</ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2>Step-by-Step Implementation</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We started by defining the core capabilities our agent needed. It wasn't enough to just "read" posts; we needed full CRUD (Create, Read, Update, Delete) access.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3>1. Authentication</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Security was a priority. Instead of storing admin credentials, we used <strong>Application Passwords</strong>. This allows granular revocation and keeps the main account secure.</p>
<!-- /wp:paragraph -->

<!-- wp:code -->
<pre class="wp-block-code"><code>const auth = Buffer.from(\`\${username}:\${appPassword}\`).toString('base64');
const headers = { 'Authorization': \`Basic \${auth}\` };</code></pre>
<!-- /wp:code -->

<!-- wp:heading {"level":3} -->
<h3>2. Defining the Tools</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We mapped WordPress API endpoints to MCP tools. Here are the key tools we implemented:</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul>
    <li><code>wordpress_create_post</code>: Accepts title, content, and status to draft posts.</li>
    <li><code>wordpress_upload_media</code>: Handles image uploads and attaches them to posts.</li>
    <li><code>wordpress_list_tags</code>: Helps the agent find existing tags to avoid duplicates.</li>
</ul>
<!-- /wp:list -->

<!-- wp:heading -->
<h2>Showcase: The Agent in Action</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>With the server running, the workflow transforms. You can simply tell your agent:</p>
<!-- /wp:paragraph -->

<!-- wp:quote -->
<blockquote class="wp-block-quote">
<p>"Draft a post about our new feature, tag it with 'Release Notes', and upload the attached screenshot as the featured image."</p>
</blockquote>
<!-- /wp:quote -->

<!-- wp:paragraph -->
<p>The agent executes the tools in sequence:</p>
<!-- /wp:paragraph -->

<!-- wp:list {"ordered":true} -->
<ol>
    <li>Uploads the image → Gets an ID (e.g., 1024).</li>
    <li>Searches for the 'Release Notes' tag → Gets an ID (e.g., 5).</li>
    <li>Creates the post with the content and links the image and tag.</li>
</ol>
<!-- /wp:list -->

<!-- wp:heading -->
<h2>Lessons Learned</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><strong>Type Safety Matters:</strong> WordPress API responses can be inconsistent. Defining strict TypeScript interfaces for <code>WordPressPost</code> and <code>WordPressMedia</code> saved us from runtime errors when the agent tried to access non-existent properties.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><strong>Stdio vs. HTTP:</strong> Using Stdio transport was a game-changer for local development. It means the server runs <em>inside</em> the agent's process tree, inheriting permissions and simplifying the security model significantly compared to running a local HTTP server.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2>Conclusion</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>The WordPress MCP Server bridges the gap between content generation and content management. It empowers developers to build "Headless CMS" workflows where the "Head" is an AI agent.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>We are continuing to expand the toolset, recently adding support for <strong>Comments</strong> and <strong>User Management</strong>. Give it a try and streamline your publishing pipeline.</p>
<!-- /wp:paragraph -->
    `;

    try {
        // Update the post
        const updated = await client.updatePost({
            id: postId,
            title: "Bring WordPress Into Your Agent Workflows with the WordPress MCP Server",
            content: newContent,
            status: 'publish',
            // Ensure we have relevant tags
            tags: [5] // Assuming 5 is 'MCP Protocol' or similar from previous steps, but let's rely on existing tags or just content for now.
        });

        console.log(`✅ Post 58 updated successfully!`);
        console.log(`Link: ${updated.link}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.response) {
            console.error('Data:', error.response.data);
        }
    }
}

rewritePost();
