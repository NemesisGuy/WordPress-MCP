import axios, { AxiosInstance } from 'axios';
import type {
    WordPressConfig,
    WordPressPost,
    WordPressPage,
    WordPressMedia,
    WordPressCategory,
    WordPressTag,
    CreatePostInput,
    UpdatePostInput,
    CreatePageInput,
    UpdatePageInput,
    ListPostsParams,
    ListPagesParams,
    ListMediaParams,
} from './types.js';

/**
 * WordPress REST API Client
 * Handles authentication and communication with WordPress sites
 */
export class WordPressClient {
    private client: AxiosInstance;
    private baseUrl: string;

    constructor(config: WordPressConfig) {
        // Ensure URL doesn't end with a slash
        this.baseUrl = config.url.replace(/\/$/, '');

        // Create Basic Auth header from username and app password
        const auth = Buffer.from(`${config.username}:${config.appPassword}`).toString('base64');

        this.client = axios.create({
            baseURL: `${this.baseUrl}/wp-json/wp/v2`,
            headers: {
                'Authorization': `Basic ${auth}`,
                'Content-Type': 'application/json',
            },
        });
    }

    /**
     * Posts Management
     */

    async createPost(input: CreatePostInput): Promise<WordPressPost> {
        const response = await this.client.post<WordPressPost>('/posts', input);
        return response.data;
    }

    async getPost(id: number): Promise<WordPressPost> {
        const response = await this.client.get<WordPressPost>(`/posts/${id}`);
        return response.data;
    }

    async listPosts(params?: ListPostsParams): Promise<WordPressPost[]> {
        const response = await this.client.get<WordPressPost[]>('/posts', { params });
        return response.data;
    }

    async updatePost(input: UpdatePostInput): Promise<WordPressPost> {
        const { id, ...data } = input;
        const response = await this.client.post<WordPressPost>(`/posts/${id}`, data);
        return response.data;
    }

    async deletePost(id: number, force: boolean = false): Promise<WordPressPost> {
        const response = await this.client.delete<WordPressPost>(`/posts/${id}`, {
            params: { force },
        });
        return response.data;
    }

    /**
     * Pages Management
     */

    async createPage(input: CreatePageInput): Promise<WordPressPage> {
        const response = await this.client.post<WordPressPage>('/pages', input);
        return response.data;
    }

    async getPage(id: number): Promise<WordPressPage> {
        const response = await this.client.get<WordPressPage>(`/pages/${id}`);
        return response.data;
    }

    async listPages(params?: ListPagesParams): Promise<WordPressPage[]> {
        const response = await this.client.get<WordPressPage[]>('/pages', { params });
        return response.data;
    }

    async updatePage(input: UpdatePageInput): Promise<WordPressPage> {
        const { id, ...data } = input;
        const response = await this.client.post<WordPressPage>(`/pages/${id}`, data);
        return response.data;
    }

    async deletePage(id: number, force: boolean = false): Promise<WordPressPage> {
        const response = await this.client.delete<WordPressPage>(`/pages/${id}`, {
            params: { force },
        });
        return response.data;
    }

    /**
     * Media Management
     */

    async uploadMedia(file: Buffer, filename: string, mimeType: string): Promise<WordPressMedia> {
        const response = await this.client.post<WordPressMedia>(
            '/media',
            file,
            {
                headers: {
                    'Content-Type': mimeType,
                    'Content-Disposition': `attachment; filename="${filename}"`,
                },
            }
        );
        return response.data;
    }

    async getMedia(id: number): Promise<WordPressMedia> {
        const response = await this.client.get<WordPressMedia>(`/media/${id}`);
        return response.data;
    }

    async listMedia(params?: ListMediaParams): Promise<WordPressMedia[]> {
        const response = await this.client.get<WordPressMedia[]>('/media', { params });
        return response.data;
    }

    async deleteMedia(id: number, force: boolean = false): Promise<WordPressMedia> {
        const response = await this.client.delete<WordPressMedia>(`/media/${id}`, {
            params: { force },
        });
        return response.data;
    }

    /**
     * Categories Management
     */

    async listCategories(): Promise<WordPressCategory[]> {
        const response = await this.client.get<WordPressCategory[]>('/categories');
        return response.data;
    }

    async createCategory(name: string, description?: string): Promise<WordPressCategory> {
        const response = await this.client.post<WordPressCategory>('/categories', {
            name,
            description,
        });
        return response.data;
    }

    /**
     * Tags Management
     */

    async listTags(): Promise<WordPressTag[]> {
        const response = await this.client.get<WordPressTag[]>('/tags');
        return response.data;
    }

    async createTag(name: string, description?: string): Promise<WordPressTag> {
        const response = await this.client.post<WordPressTag>('/tags', {
            name,
            description,
        });
        return response.data;
    }

    /**
     * Utility Methods
     */

    async testConnection(): Promise<boolean> {
        try {
            const response = await axios.get(`${this.baseUrl}/wp-json/wp/v2`);
            return response.status === 200;
        } catch (error) {
            return false;
        }
    }
}
