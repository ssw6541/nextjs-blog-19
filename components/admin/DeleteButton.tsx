"use client";

import { deletePost } from "@/app/admin/actions";

export function DeleteButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={deletePost}
      onSubmit={(event) => {
        if (!confirm(`'${title}' 글을 삭제할까요? 되돌릴 수 없습니다.`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="text-sm text-red-600 underline">삭제</button>
    </form>
  );
}
