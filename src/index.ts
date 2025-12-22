#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
    Tool,
} from '@modelcontextprotocol/sdk/types.js';
import dotenv from 'dotenv';
import fs from 'fs';
import { WordPressClient } from './wordpress-client.js';
import type { WordPressConfig } from './types.js';

// Load environment variables
dotenv.config();

// Initialize WordPress client
const config: WordPressConfig = {
    url: process.env.WORDPRESS_URL || '',
    username: process.env.WORDPRESS_USERNAME || '',
    appPassword: process.env.WORDPRESS_APP_PASSWORD || '',
};

if (!config.url || !config.username || !config.appPassword) {
    console.error('Error: Missing WordPress configuration. Please set WORDPRESS_URL, WORDPRESS_USERNAME, and WORDPRESS_APP_PASSWORD in your .env file.');
    process.exit(1);
}

const wpClient = new WordPressClient(config);

// Define MCP tools
const tools: Tool[] = [
    {
        name: 'wordpress_create_post',
        description: 'Create a new WordPress post',
        inputSchema: {
            type: 'object',
            properties: {
                title: {
                    type: 'string',
                    description: 'Post title',
                },
                content: {
                    type: 'string',
                    description: 'Post content (HTML or plain text)',
                },
                status: {
                    type: 'string',
                    enum: ['publish', 'draft', 'pending', 'private'],
                    description: 'Post status (default: draft)',
                },
                excerpt: {
                    type: 'string',
                    description: 'Post excerpt',
                },
                categories: {
                    type: 'array',
                    items: { type: 'number' },
                    description: 'Array of category IDs',
                },
                tags: {
                    type: 'array',
                    items: { type: 'number' },
                    description: 'Array of tag IDs',
                },
            },
            required: ['title', 'content'],
        },
    },
    {
        name: 'wordpress_get_post',
        description: "Retrieves the full data for a single WordPress post. ALWAYS use this tool after an update to verify that the changes (like new content or a featured image) were applied correctly. It's the primary way to confirm the successful completion of an operation.",
        inputSchema: {
            type: 'object',
            properties: {
                id: {
                    type: 'number',
                    description: 'Post ID',
                },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_list_posts',
        description: 'List WordPress posts with optional filters',
        inputSchema: {
            type: 'object',
            properties: {
                page: {
                    type: 'number',
                    description: 'Page number (default: 1)',
                },
                per_page: {
                    type: 'number',
                    description: 'Number of posts per page (default: 10)',
                },
                search: {
                    type: 'string',
                    description: 'Search query',
                },
                status: {
                    type: 'string',
                    description: 'Post status filter (default: publish)',
                },
                order: {
                    type: 'string',
                    enum: ['asc', 'desc'],
                    description: 'Sort order (default: desc)',
                },
                orderby: {
                    type: 'string',
                    enum: ['date', 'relevance', 'id', 'title', 'slug'],
                    description: 'Sort field (default: date)',
                },
            },
        },
    },
    {
        name: 'wordpress_update_post',
        description: "Updates an existing WordPress post with new data (e.g., title, content, status). After using this tool, you should ALWAYS call `wordpress_get_post` with the same post ID to confirm that your changes were applied successfully.",
        inputSchema: {
            type: 'object',
            properties: {
                id: {
                    type: 'number',
                    description: 'Post ID',
                },
                title: {
                    type: 'string',
                    description: 'Post title',
                },
                content: {
                    type: 'string',
                    description: 'Post content (HTML or plain text)',
                },
                status: {
                    type: 'string',
                    enum: ['publish', 'draft', 'pending', 'private'],
                    description: 'Post status',
                },
                excerpt: {
                    type: 'string',
                    description: 'Post excerpt',
                },
                categories: {
                    type: 'array',
                    items: { type: 'number' },
                    description: 'Array of category IDs',
                },
                tags: {
                    type: 'array',
                    items: { type: 'number' },
                    description: 'Array of tag IDs',
                },
                slug: {
                    type: 'string',
                    description: 'Custom post slug (URL-friendly name)',
                },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_delete_post',
        description: 'Delete a WordPress post',
        inputSchema: {
            type: 'object',
            properties: {
                id: {
                    type: 'number',
                    description: 'Post ID',
                },
                force: {
                    type: 'boolean',
                    description: 'Whether to bypass trash and force deletion (default: false)',
                },
            },
            required: ['id'],
        },
    },
	{
        name: 'wordpress_list_revisions',
        description: 'Lists all available revisions for a specific post. This is useful for finding a previous version of a post to restore.',
        inputSchema: {
            type: 'object',
            properties: {
                id: {
                    type: 'number',
                    description: 'The ID of the post to get revisions for.',
                },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_restore_revision',
        description: 'Restores a specific revision of a WordPress post. This will replace the current content, title, and excerpt of the post with the content from the selected revision.',
        inputSchema: {
            type: 'object',
            properties: {
                postId: {
                    type: 'number',
                    description: 'The ID of the post to update.',
                },
                revisionId: {
                    type: 'number',
                    description: 'The ID of the revision to restore.',
                },
            },
            required: ['postId', 'revisionId'],
        },
    },
    {
        name: 'wordpress_create_page',
        description: 'Create a new WordPress page',
        inputSchema: {
            type: 'object',
            properties: {
                title: {
                    type: 'string',
                    description: 'Page title',
                },
                content: {
                    type: 'string',
                    description: 'Page content (HTML or plain text)',
                },
                status: {
                    type: 'string',
                    enum: ['publish', 'draft', 'pending', 'private'],
                    description: 'Page status (default: draft)',
                },
                parent: {
                    type: 'number',
                    description: 'Parent page ID',
                },
            },
            required: ['title', 'content'],
        },
    },
    {
        name: 'wordpress_get_page',
        description: 'Get a WordPress page by ID',
        inputSchema: {
            type: 'object',
            properties: {
                id: {
                    type: 'number',
                    description: 'Page ID',
                },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_list_pages',
        description: 'List WordPress pages with optional filters',
        inputSchema: {
            type: 'object',
            properties: {
                page: {
                    type: 'number',
                    description: 'Page number (default: 1)',
                },
                per_page: {
                    type: 'number',
                    description: 'Number of pages per page (default: 10)',
                },
                search: {
                    type: 'string',
                    description: 'Search query',
                },
                status: {
                    type: 'string',
                    description: 'Page status filter (default: publish)',
                },
                parent: {
                    type: 'number',
                    description: 'Parent page ID filter',
                },
            },
        },
    },
    {
        name: 'wordpress_update_page',
        description: 'Update an existing WordPress page',
        inputSchema: {
            type: 'object',
            properties: {
                id: {
                    type: 'number',
                    description: 'Page ID',
                },
                title: {
                    type: 'string',
                    description: 'Page title',
                },
                content: {
                    type: 'string',
                    description: 'Page content (HTML or plain text)',
                },
                status: {
                    type: 'string',
                    enum: ['publish', 'draft', 'pending', 'private'],
                    description: 'Page status',
                },
                parent: {
                    type: 'number',
                    description: 'Parent page ID',
                },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_delete_page',
        description: 'Delete a WordPress page',
        inputSchema: {
            type: 'object',
            properties: {
                id: {
                    type: 'number',
                    description: 'Page ID',
                },
                force: {
                    type: 'boolean',
                    description: 'Whether to bypass trash and force deletion (default: false)',
                },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_list_categories',
        description: 'List all WordPress categories',
        inputSchema: {
            type: 'object',
            properties: {},
        },
    },
    {
        name: 'wordpress_list_tags',
        description: 'List all WordPress tags',
        inputSchema: {
            type: 'object',
            properties: {},
        },
    },
    {
        name: 'wordpress_upload_media',
        description: "Uploads a media file (like an image or video) to the WordPress media library. You can provide either a Base64-encoded string or a local file path and the server will handle encoding. It can also associate the uploaded media with a post, for example, by setting it as the featured image.",
        inputSchema: {
            type: 'object',
            properties: {
                filename: { type: 'string', description: 'The desired filename for the media file, including its extension (e.g., "nemesis-net-diagram.png").' },
                mimeType: { type: 'string', description: 'The MIME type of the file, indicating its format (e.g., "image/png", "application/pdf").' },
                fileBase64: { type: 'string', description: "The complete content of the file, encoded as a Base64 string. If you cannot provide Base64, pass a local file path via filePath instead." },
                filePath: { type: 'string', description: 'Local filesystem path to the file. The server will read and Base64-encode it for you.' },
                post: { type: 'number', description: 'Optional ID of a post to attach this media to. If provided, the media will be associated with this post and can be set as its featured image.' },
                insertToContent: { type: 'boolean', description: "If true and a `post` ID is provided, the uploaded image will be automatically inserted at the beginning of the post's main content area." },
            },
            required: ['filename', 'mimeType'],
        },
    },
    {
        name: 'wordpress_get_media',
        description: 'Get a specific media item by ID',
        inputSchema: {
            type: 'object',
            properties: { id: { type: 'number', description: 'Media ID' } },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_list_media',
        description: 'List media items',
        inputSchema: {
            type: 'object',
            properties: {
                page: { type: 'number' },
                per_page: { type: 'number' },
                search: { type: 'string' },
                author: { type: 'number' },
                media_type: { type: 'string', enum: ['image', 'file', 'video', 'audio'] },
            },
        },
    },
    {
        name: 'wordpress_delete_media',
        description: 'Delete a media item',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'number', description: 'Media ID' },
                force: { type: 'boolean', description: 'Force deletion (bypass trash)' },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_update_media',
        description: "Updates the metadata for an existing media item in the WordPress library, such as its title, caption, description, and alt-text. This is useful for improving SEO and accessibility.",
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'number', description: 'Media ID' },
                title: { type: 'string' },
                caption: { type: 'string' },
                description: { type: 'string' },
                alt_text: { type: 'string' },
                post: { type: 'number', description: 'ID of the post to attach to' },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_create_comment',
        description: 'Create a new comment',
        inputSchema: {
            type: 'object',
            properties: {
                post: { type: 'number', description: 'ID of the post to comment on' },
                content: { type: 'string' },
                author_name: { type: 'string' },
                author_email: { type: 'string' },
                parent: { type: 'number', description: 'Parent comment ID' },
            },
            required: ['post', 'content'],
        },
    },
    {
        name: 'wordpress_list_comments',
        description: 'List comments',
        inputSchema: {
            type: 'object',
            properties: {
                post: { type: 'array', items: { type: 'number' }, description: 'Limit to specific posts' },
                page: { type: 'number' },
                per_page: { type: 'number' },
                status: { type: 'string' },
            },
        },
    },
    {
        name: 'wordpress_get_comment',
        description: 'Get a comment by ID',
        inputSchema: {
            type: 'object',
            properties: { id: { type: 'number' } },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_update_comment',
        description: 'Update a comment',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'number' },
                content: { type: 'string' },
                status: { type: 'string', enum: ['approved', 'hold', 'spam', 'trash'] },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_delete_comment',
        description: 'Delete a comment',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'number' },
                force: { type: 'boolean' },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_list_users',
        description: 'List users',
        inputSchema: {
            type: 'object',
            properties: {
                context: { type: 'string' },
                page: { type: 'number' },
                per_page: { type: 'number' },
                search: { type: 'string' },
                roles: { type: 'array', items: { type: 'string' } },
            },
        },
    },
    {
        name: 'wordpress_create_user',
        description: 'Create a new user',
        inputSchema: {
            type: 'object',
            properties: {
                username: { type: 'string' },
                email: { type: 'string' },
                password: { type: 'string' },
                name: { type: 'string' },
                first_name: { type: 'string' },
                last_name: { type: 'string' },
                roles: { type: 'array', items: { type: 'string' } },
            },
            required: ['username', 'email', 'password'],
        },
    },
    {
        name: 'wordpress_get_user',
        description: 'Get a user by ID',
        inputSchema: {
            type: 'object',
            properties: { id: { type: 'number' } },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_update_user',
        description: 'Update a user',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'number' },
                email: { type: 'string' },
                name: { type: 'string' },
                first_name: { type: 'string' },
                last_name: { type: 'string' },
                roles: { type: 'array', items: { type: 'string' } },
                password: { type: 'string' },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_delete_user',
        description: 'Delete a user',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'number' },
                reassign: { type: 'number', description: 'ID of user to reassign posts to' },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_create_category',
        description: 'Create a category',
        inputSchema: {
            type: 'object',
            properties: {
                name: { type: 'string' },
                description: { type: 'string' },
                slug: { type: 'string' },
                parent: { type: 'number' },
            },
            required: ['name'],
        },
    },
    {
        name: 'wordpress_update_category',
        description: 'Update a category',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'number' },
                name: { type: 'string' },
                description: { type: 'string' },
                slug: { type: 'string' },
                parent: { type: 'number' },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_delete_category',
        description: 'Delete a category',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'number' },
                force: { type: 'boolean' },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_create_tag',
        description: 'Create a tag',
        inputSchema: {
            type: 'object',
            properties: {
                name: { type: 'string' },
                description: { type: 'string' },
                slug: { type: 'string' },
            },
            required: ['name'],
        },
    },
    {
        name: 'wordpress_update_tag',
        description: 'Update a tag',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'number' },
                name: { type: 'string' },
                description: { type: 'string' },
                slug: { type: 'string' },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_delete_tag',
        description: 'Delete a tag',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'number' },
                force: { type: 'boolean' },
            },
            required: ['id'],
        },
    },
    {
        name: 'wordpress_create_custom_post',
        description: 'Create a custom post type entry',
        inputSchema: {
            type: 'object',
            properties: {
                type: { type: 'string', description: 'Post type slug (e.g., "book", "event")' },
                title: { type: 'string' },
                content: { type: 'string' },
                status: { type: 'string' },
                meta: { type: 'object' },
            },
            required: ['type', 'title', 'content'],
        },
    },
    {
        name: 'wordpress_list_custom_posts',
        description: 'List custom post type entries',
        inputSchema: {
            type: 'object',
            properties: {
                type: { type: 'string', description: 'Post type slug' },
                page: { type: 'number' },
                per_page: { type: 'number' },
                search: { type: 'string' },
            },
            required: ['type'],
        },
    },
    {
        name: 'wordpress_get_custom_post',
        description: 'Get a custom post type entry',
        inputSchema: {
            type: 'object',
            properties: {
                type: { type: 'string' },
                id: { type: 'number' },
            },
            required: ['type', 'id'],
        },
    },
    {
        name: 'wordpress_update_custom_post',
        description: 'Update a custom post type entry',
        inputSchema: {
            type: 'object',
            properties: {
                type: { type: 'string' },
                id: { type: 'number' },
                title: { type: 'string' },
                content: { type: 'string' },
                status: { type: 'string' },
                meta: { type: 'object' },
            },
            required: ['type', 'id'],
        },
    },
    {
        name: 'wordpress_delete_custom_post',
        description: 'Delete a custom post type entry',
        inputSchema: {
            type: 'object',
            properties: {
                type: { type: 'string' },
                id: { type: 'number' },
                force: { type: 'boolean' },
            },
            required: ['type', 'id'],
        },
    },
];

// Create MCP server
const server = new Server(
    {
        name: 'wordpress-mcp-server',
        version: '1.0.0',
    },
    {
        capabilities: {
            tools: {},
        },
    }
);

// Register tool list handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools,
    };
});

// Register tool call handler
// Centralized tool call handler — extracted so it can be invoked both by the server
// request handler and programmatically via the exported `callTool` function.
async function handleToolCall(name: string, args: any) {
    // Validate args exists
    if (!args) {
        return {
            content: [
                {
                    type: 'text',
                    text: 'Error: Missing arguments',
                },
            ],
            isError: true,
        };
    }

    try {
        switch (name) {
            case 'wordpress_create_post': {
                const post = await wpClient.createPost({
                    title: args.title as string,
                    content: args.content as string,
                    status: (args.status as any) || 'draft',
                    excerpt: args.excerpt as string | undefined,
                    categories: args.categories as number[] | undefined,
                    tags: args.tags as number[] | undefined,
                });
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                {
                                    id: post.id,
                                    title: post.title.rendered,
                                    link: post.link,
                                    status: post.status,
                                    excerpt: post.excerpt.rendered,
                                },
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_get_post': {
                const post = await wpClient.getPost(args.id as number);
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                {
                                    id: post.id,
                                    title: post.title.rendered,
                                    content: post.content.rendered,
                                    excerpt: post.excerpt.rendered,
                                    link: post.link,
                                    status: post.status,
                                    date: post.date,
                                    categories: post.categories,
                                    tags: post.tags,
                                },
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_list_posts': {
                const posts = await wpClient.listPosts({
                    page: args.page as number | undefined,
                    per_page: args.per_page as number | undefined,
                    search: args.search as string | undefined,
                    status: args.status as string | undefined,
                    order: args.order as 'asc' | 'desc' | undefined,
                    orderby: args.orderby as any,
                });
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                posts.map((post) => ({
                                    id: post.id,
                                    title: post.title.rendered,
                                    link: post.link,
                                    status: post.status,
                                    date: post.date,
                                    excerpt: post.excerpt.rendered,
                                })),
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_update_post': {
                const post = await wpClient.updatePost({
                    id: args.id as number,
                    title: args.title as string | undefined,
                    content: args.content as string | undefined,
                    status: args.status as any,
                    excerpt: args.excerpt as string | undefined,
                    categories: args.categories as number[] | undefined,
                    tags: args.tags as number[] | undefined,
                    slug: args.slug as string | undefined,
                });
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                {
                                    id: post.id,
                                    title: post.title.rendered,
                                    link: post.link,
                                    status: post.status,
                                    slug: post.slug,
                                },
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_delete_post': {
                const post = await wpClient.deletePost(
                    args.id as number,
                    args.force as boolean | undefined
                );
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Post "${post.title.rendered}" (ID: ${post.id}) has been ${args.force ? 'permanently deleted' : 'moved to trash'
                                }.`,
                        },
                    ],
                };
            }

            case 'wordpress_list_revisions': {
                const revisions = await wpClient.listRevisions(args.id as number);
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                revisions.map((rev) => ({
                                    id: rev.id,
                                    date: rev.date,
                                    author: rev.author,
                                    title: rev.title.rendered,
                                    excerpt: rev.excerpt.rendered,
                                })),
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_restore_revision': {
                const post = await wpClient.restoreRevision(
                    args.postId as number,
                    args.revisionId as number
                );
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Post ${post.id} has been restored to revision ${args.revisionId}.`,
                        },
                    ],
                };
            }

            case 'wordpress_create_page': {
                const page = await wpClient.createPage({
                    title: args.title as string,
                    content: args.content as string,
                    status: (args.status as any) || 'draft',
                    parent: args.parent as number | undefined,
                });
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                {
                                    id: page.id,
                                    title: page.title.rendered,
                                    link: page.link,
                                    status: page.status,
                                },
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_get_page': {
                const page = await wpClient.getPage(args.id as number);
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                {
                                    id: page.id,
                                    title: page.title.rendered,
                                    content: page.content.rendered,
                                    link: page.link,
                                    status: page.status,
                                    date: page.date,
                                    parent: page.parent,
                                },
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_list_pages': {
                const pages = await wpClient.listPages({
                    page: args.page as number | undefined,
                    per_page: args.per_page as number | undefined,
                    search: args.search as string | undefined,
                    status: args.status as string | undefined,
                    parent: args.parent as number | undefined,
                });
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                pages.map((page) => ({
                                    id: page.id,
                                    title: page.title.rendered,
                                    link: page.link,
                                    status: page.status,
                                    date: page.date,
                                    parent: page.parent,
                                })),
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_update_page': {
                const page = await wpClient.updatePage({
                    id: args.id as number,
                    title: args.title as string | undefined,
                    content: args.content as string | undefined,
                    status: args.status as any,
                    parent: args.parent as number | undefined,
                    slug: args.slug as string | undefined,
                });
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                {
                                    id: page.id,
                                    title: page.title.rendered,
                                    link: page.link,
                                    status: page.status,
                                    slug: page.slug,
                                },
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_delete_page': {
                const page = await wpClient.deletePage(
                    args.id as number,
                    args.force as boolean | undefined
                );
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Page "${page.title.rendered}" (ID: ${page.id}) has been ${args.force ? 'permanently deleted' : 'moved to trash'
                                }.`,
                        },
                    ],
                };
            }

            case 'wordpress_list_categories': {
                const categories = await wpClient.listCategories();
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                categories.map((cat) => ({
                                    id: cat.id,
                                    name: cat.name,
                                    slug: cat.slug,
                                    count: cat.count,
                                })),
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_list_tags': {
                const tags = await wpClient.listTags();
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(
                                tags.map((tag) => ({
                                    id: tag.id,
                                    name: tag.name,
                                    slug: tag.slug,
                                    count: tag.count,
                                })),
                                null,
                                2
                            ),
                        },
                    ],
                };
            }

            case 'wordpress_upload_media': {
                console.error('--- WordPress Upload Media ---');
                try {
                    const filename = args.filename as string;
                    const mimeType = args.mimeType as string;
                    const filePath = args.filePath as string | undefined;
                    let fileBase64 = args.fileBase64 as string | undefined;
                    const postId = args.post as number | undefined;
                    const insertToContent = args.insertToContent as boolean | undefined;

                    console.error(`Received filename: ${filename}`);
                    console.error(`Received mimeType: ${mimeType}`);
                    console.error(`Received post ID: ${postId}`);
                    console.error(`Initial fileBase64 (first 50 chars): ${fileBase64 ? fileBase64.substring(0, 50) : '[none]'}`);

                    // Prefer explicit filePath; otherwise, allow fileBase64 to be a path or raw base64
                    if (filePath) {
                        console.error(`filePath provided: ${filePath}. Reading from disk...`);
                        try {
                            const fileBuffer = fs.readFileSync(filePath);
                            fileBase64 = fileBuffer.toString('base64');
                            console.error(`Successfully read filePath and converted to Base64. Length: ${fileBase64.length}`);
                        } catch (readError) {
                            const errorMessage = readError instanceof Error ? readError.message : String(readError);
                            console.error(`Error reading filePath '${filePath}': ${errorMessage}`);
                            throw new Error(`Failed to read file from path: ${errorMessage}`);
                        }
                    } else if (fileBase64 && fs.existsSync(fileBase64)) {
                        console.error(`'${fileBase64}' exists on the filesystem. Treating as path.`);
                        try {
                            const fileBuffer = fs.readFileSync(fileBase64);
                            fileBase64 = fileBuffer.toString('base64');
                            console.error(`Successfully read file and converted to Base64. Length: ${fileBase64.length}`);
                        } catch (readError) {
                            const errorMessage = readError instanceof Error ? readError.message : String(readError);
                            console.error(`Error reading file at path '${fileBase64}': ${errorMessage}`);
                            throw new Error(`Failed to read file from path: ${errorMessage}`);
                        }
                    } else if (!fileBase64) {
                        throw new Error('You must provide either filePath or fileBase64.');
                    } else {
                        console.error(`Using provided Base64 string.`);
                    }

                    const buffer = Buffer.from(fileBase64, 'base64');
                    console.error(`Buffer created. Length: ${buffer.length}. Uploading to WordPress...`);

                    const media = await wpClient.uploadMedia(buffer, filename, mimeType);
                    console.error(`WordPress upload successful. Media ID: ${media.id}`);

                    if (postId) {
                        console.error(`Attaching media ${media.id} to post ${postId}...`);
                        await wpClient.updatePost({ id: postId, featured_media: media.id });
                        console.error(`Attached as featured media.`);

                        if (insertToContent) {
                            console.error(`Inserting media into content of post ${postId}...`);
                            try {
                                const post = await wpClient.getPost(postId);
                                const existing = (post.content && ((post.content as any).raw || post.content.rendered)) || (post.content as any) || '';
                                const alt = media.alt_text || (media.title && media.title.rendered) || '';
                                const imgHtml = `<figure><img src="${media.source_url}" alt="${alt}"/></figure>\n\n`;
                                await wpClient.updatePost({ id: postId, content: imgHtml + existing });
                                console.error(`Successfully inserted media into post content.`);
                            } catch (e) {
                                const errorMessage = e instanceof Error ? e.message : String(e);
                                console.error(`Failed to insert image into post content: ${errorMessage}`);
                            }
                        }
                    }

                    console.error('--- Upload Media Finished ---');
                    return {
                        content: [
                            {
                                type: 'text',
                                text: JSON.stringify(
                                    {
                                        id: media.id,
                                        link: media.link,
                                        source_url: media.source_url,
                                        post: media.post,
                                    },
                                    null,
                                    2
                                ),
                            },
                        ],
                    };
                } catch (toolError) {
                    const errorMessage = toolError instanceof Error ? toolError.message : String(toolError);
                    console.error(`!!! Top-level error in wordpress_upload_media: ${errorMessage}`);
                    console.error('--- Upload Media Errored ---');
                    throw toolError; // Re-throw to be caught by the main handler
                }
            }

            case 'wordpress_get_media': {
                const media = await wpClient.getMedia(args.id as number);
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(media, null, 2),
                        },
                    ],
                };
            }

            case 'wordpress_list_media': {
                const media = await wpClient.listMedia({
                    page: args.page as number | undefined,
                    per_page: args.per_page as number | undefined,
                    search: args.search as string | undefined,
                    author: args.author as number | undefined,
                    media_type: args.media_type as any,
                });
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(media, null, 2),
                        },
                    ],
                };
            }

            case 'wordpress_update_media': {
                const media = await wpClient.updateMedia({
                    id: args.id as number,
                    title: args.title as string | undefined,
                    caption: args.caption as string | undefined,
                    description: args.description as string | undefined,
                    alt_text: args.alt_text as string | undefined,
                    post: args.post as number | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(media, null, 2) }],
                };
            }

            case 'wordpress_create_comment': {
                const comment = await wpClient.createComment({
                    post: args.post as number,
                    content: args.content as string,
                    author_name: args.author_name as string | undefined,
                    author_email: args.author_email as string | undefined,
                    parent: args.parent as number | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(comment, null, 2) }],
                };
            }

            case 'wordpress_list_comments': {
                const comments = await wpClient.listComments({
                    post: args.post as number[] | undefined,
                    page: args.page as number | undefined,
                    per_page: args.per_page as number | undefined,
                    status: args.status as string | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(comments, null, 2) }],
                };
            }

            case 'wordpress_get_comment': {
                const comment = await wpClient.getComment(args.id as number);
                return {
                    content: [{ type: 'text', text: JSON.stringify(comment, null, 2) }],
                };
            }

            case 'wordpress_update_comment': {
                const comment = await wpClient.updateComment({
                    id: args.id as number,
                    content: args.content as string | undefined,
                    status: args.status as any,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(comment, null, 2) }],
                };
            }

            case 'wordpress_delete_comment': {
                const comment = await wpClient.deleteComment(args.id as number, args.force as boolean | undefined);
                return {
                    content: [{ type: 'text', text: `Comment ${comment.id} deleted.` }],
                };
            }

            case 'wordpress_list_users': {
                const users = await wpClient.listUsers({
                    page: args.page as number | undefined,
                    per_page: args.per_page as number | undefined,
                    search: args.search as string | undefined,
                    roles: args.roles as string[] | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(users, null, 2) }],
                };
            }

            case 'wordpress_create_user': {
                const user = await wpClient.createUser({
                    username: args.username as string,
                    email: args.email as string,
                    password: args.password as string,
                    name: args.name as string | undefined,
                    first_name: args.first_name as string | undefined,
                    last_name: args.last_name as string | undefined,
                    roles: args.roles as string[] | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(user, null, 2) }],
                };
            }

            case 'wordpress_get_user': {
                const user = await wpClient.getUser(args.id as number);
                return {
                    content: [{ type: 'text', text: JSON.stringify(user, null, 2) }],
                };
            }

            case 'wordpress_update_user': {
                const user = await wpClient.updateUser({
                    id: args.id as number,
                    email: args.email as string | undefined,
                    name: args.name as string | undefined,
                    first_name: args.first_name as string | undefined,
                    last_name: args.last_name as string | undefined,
                    roles: args.roles as string[] | undefined,
                    password: args.password as string | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(user, null, 2) }],
                };
            }

            case 'wordpress_delete_user': {
                const user = await wpClient.deleteUser(args.id as number, args.reassign as number | undefined);
                return {
                    content: [{ type: 'text', text: `User ${user.id} deleted.` }],
                };
            }

            case 'wordpress_create_category': {
                const category = await wpClient.createCategory({
                    name: args.name as string,
                    description: args.description as string | undefined,
                    slug: args.slug as string | undefined,
                    parent: args.parent as number | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(category, null, 2) }],
                };
            }

            case 'wordpress_update_category': {
                const category = await wpClient.updateCategory({
                    id: args.id as number,
                    name: args.name as string | undefined,
                    description: args.description as string | undefined,
                    slug: args.slug as string | undefined,
                    parent: args.parent as number | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(category, null, 2) }],
                };
            }

            case 'wordpress_delete_category': {
                const category = await wpClient.deleteCategory(args.id as number, args.force as boolean | undefined);
                return {
                    content: [{ type: 'text', text: `Category ${category.id} deleted.` }],
                };
            }

            case 'wordpress_create_tag': {
                const tag = await wpClient.createTag({
                    name: args.name as string,
                    description: args.description as string | undefined,
                    slug: args.slug as string | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(tag, null, 2) }],
                };
            }

            case 'wordpress_update_tag': {
                const tag = await wpClient.updateTag({
                    id: args.id as number,
                    name: args.name as string | undefined,
                    description: args.description as string | undefined,
                    slug: args.slug as string | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(tag, null, 2) }],
                };
            }

            case 'wordpress_delete_tag': {
                const tag = await wpClient.deleteTag(args.id as number, args.force as boolean | undefined);
                return {
                    content: [{ type: 'text', text: `Tag ${tag.id} deleted.` }],
                };
            }

            case 'wordpress_create_custom_post': {
                const post = await wpClient.createCustomPost({
                    type: args.type as string,
                    title: args.title as string,
                    content: args.content as string,
                    status: args.status as any,
                    // meta: args.meta,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(post, null, 2) }],
                };
            }

            case 'wordpress_list_custom_posts': {
                const posts = await wpClient.listCustomPosts(args.type as string, {
                    page: args.page as number | undefined,
                    per_page: args.per_page as number | undefined,
                    search: args.search as string | undefined,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(posts, null, 2) }],
                };
            }

            case 'wordpress_get_custom_post': {
                const post = await wpClient.getCustomPost(args.type as string, args.id as number);
                return {
                    content: [{ type: 'text', text: JSON.stringify(post, null, 2) }],
                };
            }

            case 'wordpress_update_custom_post': {
                const post = await wpClient.updateCustomPost({
                    type: args.type as string,
                    id: args.id as number,
                    title: args.title as string | undefined,
                    content: args.content as string | undefined,
                    status: args.status as any,
                    // meta: args.meta,
                });
                return {
                    content: [{ type: 'text', text: JSON.stringify(post, null, 2) }],
                };
            }

            case 'wordpress_delete_custom_post': {
                const post = await wpClient.deleteCustomPost(args.type as string, args.id as number, args.force as boolean | undefined);
                return {
                    content: [{ type: 'text', text: `Custom Post ${post.id} deleted.` }],
                };
            }

            default:
                throw new Error(`Unknown tool: ${name}`);
        }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
            content: [
                {
                    type: 'text',
                    text: `Error: ${errorMessage}`,
                },
            ],
            isError: true,
        };
    }
}

// Programmatic tool caller — can be imported from the built JS and used in-process.
export async function callTool(name: string, args: any) {
    return handleToolCall(name, args);
}

// Wire the server request handler to the shared implementation
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    return handleToolCall(name, args);
});

// Start the server
async function main() {
    // Test connection first
    console.error('Testing WordPress connection...');
    const connected = await wpClient.testConnection();
    if (!connected) {
        console.error('Warning: Could not connect to WordPress site. Please check your configuration.');
    } else {
        console.error('Successfully connected to WordPress site!');
    }

    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('WordPress MCP server running on stdio');
}

main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
