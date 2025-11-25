/**
 * WordPress REST API Response Types
 */

export interface WordPressPost {
    id: number;
    date: string;
    date_gmt: string;
    modified: string;
    modified_gmt: string;
    slug: string;
    status: 'publish' | 'future' | 'draft' | 'pending' | 'private';
    type: string;
    link: string;
    title: {
        rendered: string;
    };
    content: {
        rendered: string;
        protected: boolean;
    };
    excerpt: {
        rendered: string;
        protected: boolean;
    };
    author: number;
    featured_media: number;
    comment_status: 'open' | 'closed';
    ping_status: 'open' | 'closed';
    sticky: boolean;
    template: string;
    format: string;
    meta: Record<string, any>;
    categories: number[];
    tags: number[];
}

export interface WordPressPage {
    id: number;
    date: string;
    date_gmt: string;
    modified: string;
    modified_gmt: string;
    slug: string;
    status: 'publish' | 'future' | 'draft' | 'pending' | 'private';
    type: string;
    link: string;
    title: {
        rendered: string;
    };
    content: {
        rendered: string;
        protected: boolean;
    };
    excerpt: {
        rendered: string;
        protected: boolean;
    };
    author: number;
    featured_media: number;
    parent: number;
    menu_order: number;
    comment_status: 'open' | 'closed';
    ping_status: 'open' | 'closed';
    template: string;
    meta: Record<string, any>;
}

export interface WordPressMedia {
    id: number;
    date: string;
    date_gmt: string;
    modified: string;
    modified_gmt: string;
    slug: string;
    status: 'inherit' | 'publish' | 'draft';
    type: string;
    link: string;
    title: {
        rendered: string;
    };
    author: number;
    comment_status: 'open' | 'closed';
    ping_status: 'open' | 'closed';
    template: string;
    meta: Record<string, any>;
    description: {
        rendered: string;
    };
    caption: {
        rendered: string;
    };
    alt_text: string;
    media_type: 'image' | 'file' | 'video' | 'audio';
    mime_type: string;
    media_details: {
        width?: number;
        height?: number;
        file?: string;
        sizes?: Record<string, any>;
    };
    post: number | null;
    source_url: string;
}

export interface WordPressCategory {
    id: number;
    count: number;
    description: string;
    link: string;
    name: string;
    slug: string;
    taxonomy: string;
    parent: number;
    meta: Record<string, any>;
}

export interface WordPressTag {
    id: number;
    count: number;
    description: string;
    link: string;
    name: string;
    slug: string;
    taxonomy: string;
    meta: Record<string, any>;
}

/**
 * Input Types for Creating/Updating Content
 */

export interface CreatePostInput {
    title: string;
    content: string;
    status?: 'publish' | 'future' | 'draft' | 'pending' | 'private';
    excerpt?: string;
    author?: number;
    featured_media?: number;
    comment_status?: 'open' | 'closed';
    ping_status?: 'open' | 'closed';
    sticky?: boolean;
    categories?: number[];
    tags?: number[];
    slug?: string;
}

export interface UpdatePostInput extends Partial<CreatePostInput> {
    id: number;
}

export interface CreatePageInput {
    title: string;
    content: string;
    status?: 'publish' | 'future' | 'draft' | 'pending' | 'private';
    excerpt?: string;
    author?: number;
    featured_media?: number;
    parent?: number;
    menu_order?: number;
    comment_status?: 'open' | 'closed';
    ping_status?: 'open' | 'closed';
    slug?: string;
}

export interface UpdatePageInput extends Partial<CreatePageInput> {
    id: number;
}

export interface ListPostsParams {
    page?: number;
    per_page?: number;
    search?: string;
    author?: number;
    status?: string;
    categories?: number[];
    tags?: number[];
    order?: 'asc' | 'desc';
    orderby?: 'date' | 'relevance' | 'id' | 'title' | 'slug';
}

export interface ListPagesParams {
    page?: number;
    per_page?: number;
    search?: string;
    author?: number;
    status?: string;
    parent?: number;
    order?: 'asc' | 'desc';
    orderby?: 'date' | 'relevance' | 'id' | 'title' | 'slug' | 'menu_order';
}

export interface ListMediaParams {
    page?: number;
    per_page?: number;
    search?: string;
    author?: number;
    media_type?: 'image' | 'file' | 'video' | 'audio';
    order?: 'asc' | 'desc';
    orderby?: 'date' | 'relevance' | 'id' | 'title';
}

/**
 * Configuration
 */

export interface WordPressConfig {
    url: string;
    username: string;
    appPassword: string;
}
