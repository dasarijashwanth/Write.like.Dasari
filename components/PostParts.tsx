export function PostAuthor({ name, headline }: { name: string; headline: string }) {
  return (
    <div className="who">
      <i aria-hidden="true" />
      <div><b>{name}</b><small>{headline}</small></div>
    </div>
  );
}

export function PostActions() {
  return (
    <div className="acts" aria-hidden="true">
      <span>Like</span><span>Comment</span><span>Repost</span><span>Send</span>
    </div>
  );
}
