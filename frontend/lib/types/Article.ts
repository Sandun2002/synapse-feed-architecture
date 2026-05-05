export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  body: TiptapContent;
  cover_image_url?: string;
  status: 'draft' | 'published';
  is_featured: boolean;
  author: AuthorProfile;
  category: Category;
  tags: Tag[];
  created_at: string;
  updated_at: string;
}

export interface TiptapContent {
  type: 'doc';
  content: any[]; // Recursive structure for rich text rendering
}

// ... other related interfaces (AuthorProfile, Category, Tag)
