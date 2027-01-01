import { normalize } from "@/lib/text";

export function HighlightedPost({ post, quote }: { post: string; quote: string }) {
  const hay = post;
  const needle = quote.trim();
  if (!needle) return <pre className="post">{post}</pre>;

  const lowerHay = hay.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  let index = lowerHay.indexOf(lowerNeedle);
  if (index < 0) {
    const compactHay = normalize(hay);
    const compactNeedle = normalize(needle);
    if (!compactHay.includes(compactNeedle)) return <pre className="post">{post}</pre>;
    return (
      <pre className="post">
        {post}
        {"\n\n"}
        <mark>{quote}</mark>
      </pre>
    );
  }

  return (
    <pre className="post">
      {hay.slice(0, index)}
      <mark>{hay.slice(index, index + needle.length)}</mark>
      {hay.slice(index + needle.length)}
    </pre>
  );
}
