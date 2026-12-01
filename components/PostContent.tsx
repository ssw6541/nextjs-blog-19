import dos from "highlight.js/lib/languages/dos";
import powershell from "highlight.js/lib/languages/powershell";
import { common } from "lowlight";
import Image from "next/image";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { isAllowedImageUrl } from "@/lib/images";

const components: Components = {
  // 페이지의 h1은 글 제목 하나뿐이어야 한다.
  h1: ({ children, id }) => <h2 id={id}>{children}</h2>,
  img: ({ src, alt }) =>
    typeof src === "string" && isAllowedImageUrl(src) ? (
      <Image
        src={src}
        alt={alt ?? ""}
        width={1200}
        height={675}
        sizes="(min-width: 768px) 736px, 100vw"
        className="h-auto w-full rounded-lg"
      />
    ) : (
      <span>[표시할 수 없는 이미지: {alt}]</span>
    ),
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

/** Markdown 본문. 원시 HTML은 렌더링하지 않는다. */
export function PostContent({ content }: { content: string }) {
  return (
    <div className="post-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeSlug,
          [rehypeHighlight, { languages: { ...common, powershell, dos } }],
        ]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
