#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
    Tool,
} from '@modelcontextprotocol/sdk/types.js';
import dotenv from 'dotenv';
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
        description: 'Get a WordPress post by ID',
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
        description: 'Update an existing WordPress post',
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
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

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
