const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "long",
  timeZone: "Asia/Seoul",
});

export const formatDate = (iso: string) => dateFormatter.format(new Date(iso));

export const publishedDate = (post: { published_at: string | null; created_at: string }) =>
  post.published_at ?? post.created_at;
