export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  thumbnail: string | null;
  category: string;
  tags: string[];
  published: boolean;
  /** 처음 공개한 시각. DB 트리거가 채운다. */
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PostSummary = Omit<Post, "content">;
