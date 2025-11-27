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
    WordPressComment,
    CreateCommentInput,
    UpdateCommentInput,
    ListCommentsParams,
    WordPressUser,
    CreateUserInput,
    UpdateUserInput,
    ListUsersParams,
    UpdateMediaInput,
    CreateCategoryInput,
    UpdateCategoryInput,
    CreateTagInput,
    UpdateTagInput,
    CreateCustomPostInput,
    UpdateCustomPostInput,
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

    async listRevisions(id: number): Promise<any[]> {
        const response = await this.client.get(`/posts/${id}/revisions`);
        return response.data;
    }

    async restoreRevision(postId: number, revisionId: number): Promise<WordPressPost> {
        // 1. Get the content of the specific revision
        const revision = await this.client.get(`/posts/${postId}/revisions/${revisionId}`);
        const originalContent = revision.data.content.rendered;
        const originalTitle = revision.data.title.rendered;
        const originalExcerpt = revision.data.excerpt.rendered;

        // 2. Update the post with the revision's content
        const updatedPost = await this.updatePost({
            id: postId,
            title: originalTitle,
            content: originalContent,
            excerpt: originalExcerpt,
        });

        return updatedPost;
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

    async updateMedia(input: UpdateMediaInput): Promise<WordPressMedia> {
        const { id, ...data } = input;
        const response = await this.client.post<WordPressMedia>(`/media/${id}`, data);
        return response.data;
    }

    /**
     * Comments Management
     */

    async createComment(input: CreateCommentInput): Promise<WordPressComment> {
        const response = await this.client.post<WordPressComment>('/comments', input);
        return response.data;
    }

    async getComment(id: number): Promise<WordPressComment> {
        const response = await this.client.get<WordPressComment>(`/comments/${id}`);
        return response.data;
    }

    async listComments(params?: ListCommentsParams): Promise<WordPressComment[]> {
        const response = await this.client.get<WordPressComment[]>('/comments', { params });
        return response.data;
    }

    async updateComment(input: UpdateCommentInput): Promise<WordPressComment> {
        const { id, ...data } = input;
        const response = await this.client.post<WordPressComment>(`/comments/${id}`, data);
        return response.data;
    }

    async deleteComment(id: number, force: boolean = false): Promise<WordPressComment> {
        const response = await this.client.delete<WordPressComment>(`/comments/${id}`, {
            params: { force },
        });
        return response.data;
    }

    /**
     * User Management
     */

    async createUser(input: CreateUserInput): Promise<WordPressUser> {
        const response = await this.client.post<WordPressUser>('/users', input);
        return response.data;
    }

    async getUser(id: number): Promise<WordPressUser> {
        const response = await this.client.get<WordPressUser>(`/users/${id}`);
        return response.data;
    }

    async listUsers(params?: ListUsersParams): Promise<WordPressUser[]> {
        const response = await this.client.get<WordPressUser[]>('/users', { params });
        return response.data;
    }

    async updateUser(input: UpdateUserInput): Promise<WordPressUser> {
        const { id, ...data } = input;
        const response = await this.client.post<WordPressUser>(`/users/${id}`, data);
        return response.data;
    }

    async deleteUser(id: number, reassign?: number): Promise<WordPressUser> {
        const response = await this.client.delete<WordPressUser>(`/users/${id}`, {
            params: { reassign },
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

    async createCategory(input: CreateCategoryInput): Promise<WordPressCategory> {
        const response = await this.client.post<WordPressCategory>('/categories', input);
        return response.data;
    }

    async updateCategory(input: UpdateCategoryInput): Promise<WordPressCategory> {
        const { id, ...data } = input;
        const response = await this.client.post<WordPressCategory>(`/categories/${id}`, data);
        return response.data;
    }

    async deleteCategory(id: number, force: boolean = false): Promise<WordPressCategory> {
        const response = await this.client.delete<WordPressCategory>(`/categories/${id}`, {
            params: { force },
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

    async createTag(input: CreateTagInput): Promise<WordPressTag> {
        const response = await this.client.post<WordPressTag>('/tags', input);
        return response.data;
    }

    async updateTag(input: UpdateTagInput): Promise<WordPressTag> {
        const { id, ...data } = input;
        const response = await this.client.post<WordPressTag>(`/tags/${id}`, data);
        return response.data;
    }

    async deleteTag(id: number, force: boolean = false): Promise<WordPressTag> {
        const response = await this.client.delete<WordPressTag>(`/tags/${id}`, {
            params: { force },
        });
        return response.data;
    }

    /**
     * Custom Post Types Management
     */

    async createCustomPost(input: CreateCustomPostInput): Promise<WordPressPost> {
        const { type, ...data } = input;
        const response = await this.client.post<WordPressPost>(`/${type}`, data);
        return response.data;
    }

    async getCustomPost(type: string, id: number): Promise<WordPressPost> {
        const response = await this.client.get<WordPressPost>(`/${type}/${id}`);
        return response.data;
    }

    async listCustomPosts(type: string, params?: ListPostsParams): Promise<WordPressPost[]> {
        const response = await this.client.get<WordPressPost[]>(`/${type}`, { params });
        return response.data;
    }

    async updateCustomPost(input: UpdateCustomPostInput): Promise<WordPressPost> {
        const { type, id, ...data } = input;
        const response = await this.client.post<WordPressPost>(`/${type}/${id}`, data);
        return response.data;
    }

    async deleteCustomPost(type: string, id: number, force: boolean = false): Promise<WordPressPost> {
        const response = await this.client.delete<WordPressPost>(`/${type}/${id}`, {
            params: { force },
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
