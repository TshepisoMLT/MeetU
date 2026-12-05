export type User = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
};

export type Post = {
  id: string;
  author: User;
  caption: string;
  createdAt: string;
};
