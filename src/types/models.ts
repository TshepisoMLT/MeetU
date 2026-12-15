export type User = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  joinedAt?: string;
  bio?: string;
  location?: string;
};

export type Post = {
  id: string;
  author: User;
  caption: string;
  createdAt: string;
};
