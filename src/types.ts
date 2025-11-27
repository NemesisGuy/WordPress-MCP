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
 * Comments Types
 */

export interface WordPressComment {
    id: number;
    post: number;
    parent: number;
    author: number;
    author_name: string;
    author_url: string;
    date: string;
    date_gmt: string;
    content: {
        rendered: string;
    };
    link: string;
    status: 'approved' | 'hold' | 'spam' | 'trash';
    type: string;
    author_avatar_urls: Record<string, string>;
    meta: Record<string, any>;
}

export interface CreateCommentInput {
    post: number;
    content: string;
    author?: number;
    author_name?: string;
    author_email?: string;
    author_url?: string;
    parent?: number;
    date?: string;
    status?: 'approved' | 'hold' | 'spam' | 'trash';
    meta?: Record<string, any>;
}

export interface UpdateCommentInput extends Partial<CreateCommentInput> {
    id: number;
}

export interface ListCommentsParams {
    page?: number;
    per_page?: number;
    search?: string;
    after?: string;
    author?: number[];
    author_email?: string;
    before?: string;
    exclude?: number[];
    include?: number[];
    offset?: number;
    order?: 'asc' | 'desc';
    orderby?: 'date' | 'date_gmt' | 'id' | 'include' | 'post' | 'parent' | 'type';
    parent?: number[];
    post?: number[];
    status?: string;
    type?: string;
}

/**
 * User Types
 */

export interface WordPressUser {
    id: number;
    username: string;
    name: string;
    first_name: string;
    last_name: string;
    email: string;
    url: string;
    description: string;
    link: string;
    locale: string;
    nickname: string;
    slug: string;
    registered_date: string;
    roles: string[];
    capabilities: Record<string, boolean>;
    extra_capabilities: Record<string, boolean>;
    avatar_urls: Record<string, string>;
    meta: Record<string, any>;
}

export interface CreateUserInput {
    username: string;
    name?: string;
    first_name?: string;
    last_name?: string;
    email: string;
    url?: string;
    description?: string;
    locale?: string;
    nickname?: string;
    slug?: string;
    roles?: string[];
    password: string;
    meta?: Record<string, any>;
}

export interface UpdateUserInput extends Partial<Omit<CreateUserInput, 'username' | 'email' | 'password'>> {
    id: number;
    email?: string;
    password?: string;
}

export interface ListUsersParams {
    page?: number;
    per_page?: number;
    search?: string;
    exclude?: number[];
    include?: number[];
    offset?: number;
    order?: 'asc' | 'desc';
    orderby?: 'id' | 'include' | 'name' | 'registered_date' | 'slug' | 'include_slugs' | 'email' | 'url';
    slug?: string[];
    roles?: string[];
    who?: 'authors';
}

/**
 * Media Update Types
 */

export interface UpdateMediaInput {
    id: number;
    date?: string;
    date_gmt?: string;
    slug?: string;
    status?: 'inherit' | 'publish' | 'draft';
    title?: string;
    author?: number;
    comment_status?: 'open' | 'closed';
    ping_status?: 'open' | 'closed';
    meta?: Record<string, any>;
    alt_text?: string;
    caption?: string;
    description?: string;
    post?: number;
}

/**
 * Taxonomy Types
 */

export interface CreateCategoryInput {
    name: string;
    description?: string;
    slug?: string;
    parent?: number;
    meta?: Record<string, any>;
}

export interface UpdateCategoryInput extends Partial<CreateCategoryInput> {
    id: number;
}

export interface CreateTagInput {
    name: string;
    description?: string;
    slug?: string;
    meta?: Record<string, any>;
}

export interface UpdateTagInput extends Partial<CreateTagInput> {
    id: number;
}

/**
 * Custom Post Types
 */

export interface CreateCustomPostInput extends CreatePostInput {
    type: string; // The post type slug (e.g., 'product', 'event')
}

export interface UpdateCustomPostInput extends UpdatePostInput {
    type: string;
}

/**
 * Configuration
 */

export interface WordPressConfig {
    url: string;
    username: string;
    appPassword: string;
}
