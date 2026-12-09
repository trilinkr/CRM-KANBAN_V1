"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button, Input } from "@/components/ui";
import { PasswordInput } from "@/components/password-input";
import { createUser } from "@/app/(workspace)/team/actions";

export function TeamCreateForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<{ ok: boolean; message: string }>({ ok: false, message: "" });
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!state.ok) return;
    const timeout = window.setTimeout(() => setState({ ok: false, message: "" }), 4000);
    return () => window.clearTimeout(timeout);
  }, [state]);

  // Submit manually so the typed details stay in the form when something needs fixing.
  return <form ref={formRef} onSubmit={(event) => { event.preventDefault(); const formData = new FormData(event.currentTarget); startTransition(async () => { const result = await createUser(formData); setState(result); if (result.ok) formRef.current?.reset(); }); }} className="mt-4 grid gap-4 md:grid-cols-4">
    <Input name="name" placeholder="Full name" required />
    <Input name="email" type="email" placeholder="name@trilinkr.com" required />
    <Input name="phone" type="tel" placeholder="Phone number" />
    <Input name="dateOfBirth" type="date" aria-label="Date of birth" />
    <Input name="monthlySalary" type="number" min="0" step="1" placeholder="Monthly salary (₹)" />
    <Input name="dateOfJoining" type="date" aria-label="Date of joining" />
    <select name="role" defaultValue="MEMBER" className="rounded-lg border border-line px-3 text-sm"><option value="MEMBER">Member</option><option value="ADMIN">Admin</option></select>
    <PasswordInput name="password" minLength={12} placeholder="Temporary password" aria-label="Temporary password" required />
    <p className="text-xs text-muted md:col-span-4">Temporary password: at least 12 characters, with an uppercase letter, a lowercase letter and a number (for example Welcome2026Team).</p>
    <div className="flex flex-wrap items-center gap-4 md:col-span-4"><Button type="submit" disabled={isPending} className="md:w-fit">{isPending ? "Creating…" : "Create user"}</Button>{state.message && <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-sm font-medium text-brand" : "text-sm font-medium text-red-700"}>{state.message}</p>}</div>
  </form>;
}
