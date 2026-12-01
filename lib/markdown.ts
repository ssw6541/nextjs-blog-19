import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { isAllowedImageUrl } from "./images";

type Node = {
  type: string;
  depth?: number;
  url?: string;
  alt?: string | null;
  value?: string;
  children?: Node[];
};

const parse = (markdown: string) =>
  unified().use(remarkParse).use(remarkGfm).parse(markdown) as unknown as Node;

function walk(node: Node, visit: (node: Node) => void) {
  visit(node);
  node.children?.forEach((child) => walk(child, visit));
}

/** 본문의 제목 계층과 이미지 규칙을 검사하고 문제 목록을 돌려준다. */
export function validateMarkdown(markdown: string): string[] {
  const errors = new Set<string>();
  let previousDepth = 1; // 페이지의 h1(글 제목)

  walk(parse(markdown), (node) => {
    if (node.type === "heading") {
      // 본문의 '#'은 화면에서 h2로 낮춰 표시한다.
      const depth = Math.max(node.depth ?? 2, 2);
      if (depth > previousDepth + 1) {
        errors.add(
          `본문 제목 단계를 건너뛰었습니다: h${previousDepth} 다음에 h${depth}가 있습니다. ## → ### 순서로 작성하세요.`,
        );
      }
      previousDepth = depth;
    }
    if (node.type === "image") {
      if (!node.alt?.trim()) errors.add(`이미지 설명(alt)이 없습니다: ${node.url}`);
      if (!isAllowedImageUrl(node.url ?? "")) {
        errors.add(`이 화면에서 업로드한 이미지만 사용할 수 있습니다: ${node.url}`);
      }
    }
    if (node.type === "imageReference") {
      errors.add("참조 방식 이미지는 지원하지 않습니다. ![설명](주소) 형식으로 작성하세요.");
    }
    if (node.type === "html" && /<(img|h[1-6])\b/i.test(node.value ?? "")) {
      errors.add("HTML의 img, 제목 태그는 표시되지 않습니다. Markdown 문법을 사용하세요.");
    }
  });

  return [...errors];
}

/** 요약을 비웠을 때 본문에서 만든다. 코드 블록은 제외한다. */
export function excerptFromMarkdown(markdown: string, maxLength = 150): string {
  const parts: string[] = [];
  walk(parse(markdown), (node) => {
    if (node.type === "text" || node.type === "inlineCode") parts.push(node.value ?? "");
    if (node.type === "paragraph" || node.type === "heading") parts.push(" ");
  });
  const text = parts.join("").replace(/\s+/g, " ").trim();
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}
