"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import { login } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action] = useActionState(login, { errors: [] });
  const [pending, startTransition] = useTransition();

  // form의 action 속성을 쓰면 React가 입력값을 초기화하므로 직접 전송한다.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  };

  return (
    // method="post": 스크립트 로드 전에 제출해도 비밀번호가 URL에 남지 않는다.
    <form method="post" onSubmit={submit} className="mt-6 space-y-4">
      <label className="block">
        이메일
        <input name="email" type="email" autoComplete="username" required className="field mt-1" />
      </label>
      <label className="block">
        비밀번호
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field mt-1"
        />
      </label>
      <p role="alert" className="text-red-600">
        {state.errors.join(" ")}
      </p>
      <button disabled={pending} className="button button-primary w-full">
        {pending ? "로그인 중…" : "로그인"}
      </button>
    </form>
  );
}
