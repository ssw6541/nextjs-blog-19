"use client";

import { useActionState, useRef, useState, useTransition, type FormEvent } from "react";
import { savePost, uploadImage } from "@/app/admin/actions";
import { PostContent } from "@/components/PostContent";
import { slugify } from "@/lib/slug";
import type { Post } from "@/lib/types";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

export function PostForm({ post, categories }: { post?: Post; categories: string[] }) {
  const [state, action] = useActionState(savePost, { errors: [] });
  const [saving, startSaving] = useTransition();
  const [uploading, startUploading] = useTransition();
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [thumbnail, setThumbnail] = useState(post?.thumbnail ?? "");
  const [imageAlt, setImageAlt] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [preview, setPreview] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);

  const finalSlug = slugify(slug || title);

  // form의 action 속성을 쓰면 저장에 실패해도 입력값이 초기화되므로 직접 전송한다.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startSaving(() => action(formData));
  };

  const upload = (input: HTMLInputElement, onDone: (url: string) => void) => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    // Server Action 요청 크기 제한을 넘기 전에 막는다.
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError("이미지는 3MB 이하만 올릴 수 있습니다.");
      return;
    }
    const formData = new FormData();
    formData.set("file", file);
    setUploadError("");
    startUploading(async () => {
      const result = await uploadImage(formData);
      if ("error" in result) setUploadError(result.error);
      else onDone(result.url);
    });
  };

  const insertImage = (url: string) => {
    const alt = imageAlt.trim().replace(/[[\]\\]/g, "");
    const markdown = `\n![${alt}](${url})\n`;
    const position = editor.current?.selectionStart;
    setContent((current) => {
      const at = position ?? current.length;
      return current.slice(0, at) + markdown + current.slice(at);
    });
    setImageAlt("");
  };

  return (
    <form method="post" onSubmit={submit} className="mt-6 space-y-5">
      <input type="hidden" name="id" value={post?.id ?? ""} />

      <label className="block">
        제목
        <input
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          className="field mt-1"
        />
      </label>

      <label className="block">
        주소(slug) <span className="text-sm text-muted">비우면 제목으로 만듭니다</span>
        <input
          name="slug"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
          className="field mt-1"
        />
        <span className="mt-1 block text-sm break-all text-muted">
          /blog/{finalSlug}
          {post?.published_at && finalSlug !== post.slug && " (이전 주소는 새 주소로 301 이동합니다)"}
        </span>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          카테고리
          <input
            name="category"
            defaultValue={post?.category}
            list="categories"
            required
            className="field mt-1"
          />
          <datalist id="categories">
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </label>
        <label className="block">
          태그 <span className="text-sm text-muted">쉼표로 구분</span>
          <input name="tags" defaultValue={post?.tags.join(", ")} className="field mt-1" />
        </label>
      </div>

      <label className="block">
        요약 <span className="text-sm text-muted">검색 결과 설명. 비우면 본문에서 만듭니다</span>
        <textarea name="excerpt" defaultValue={post?.excerpt} rows={2} className="field mt-1" />
      </label>

      <fieldset className="space-y-2">
        <legend>대표 이미지 (대체 텍스트는 글 제목)</legend>
        <input type="hidden" name="thumbnail" value={thumbnail} />
        <input
          type="file"
          accept={ACCEPT}
          disabled={uploading}
          aria-label="대표 이미지 파일"
          onChange={(event) => upload(event.currentTarget, setThumbnail)}
        />
        {thumbnail && (
          <p className="text-sm break-all text-muted">
            {thumbnail}{" "}
            <button type="button" onClick={() => setThumbnail("")} className="underline">
              제거
            </button>
          </p>
        )}
      </fieldset>

      <fieldset className="space-y-2 rounded-lg border border-line p-3">
        <legend className="px-1">본문에 이미지 넣기</legend>
        <input
          value={imageAlt}
          onChange={(event) => setImageAlt(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
          placeholder="이미지 설명(alt)을 먼저 입력하세요"
          aria-label="본문 이미지 설명"
          className="field"
        />
        <input
          type="file"
          accept={ACCEPT}
          disabled={!imageAlt.trim() || uploading}
          aria-label="본문 이미지 파일"
          onChange={(event) => upload(event.currentTarget, insertImage)}
        />
      </fieldset>
      <p role="alert" className="text-red-600">
        {uploading ? "이미지 업로드 중…" : uploadError}
      </p>

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="content">본문 (Markdown, 제목은 ## → ### 순서)</label>
          <button type="button" onClick={() => setPreview(!preview)} className="button">
            {preview ? "편집" : "미리보기"}
          </button>
        </div>
        <textarea
          id="content"
          name="content"
          ref={editor}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={20}
          className={`field font-mono text-sm ${preview ? "hidden" : ""}`}
        />
        {preview && (
          <div className="rounded-lg border border-line p-4">
            <PostContent content={content} />
          </div>
        )}
      </div>

      <label className="flex items-center gap-2">
        <input name="published" type="checkbox" defaultChecked={post?.published} />
        공개 (끄면 초안으로 저장)
      </label>

      {state.errors.length > 0 && (
        <ul role="alert" className="list-disc pl-5 text-red-600">
          {state.errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}

      <button disabled={saving || uploading} className="button button-primary">
        {saving ? "저장 중…" : "저장"}
      </button>
    </form>
  );
}
