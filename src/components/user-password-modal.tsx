"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { KeyRound, X } from "lucide-react";
import { Button } from "@/components/ui";
import { PasswordInput } from "@/components/password-input";
import { changeUserPassword } from "@/app/(workspace)/team/actions";

/** Admin-only: set a new password for a team member (or for yourself). */
export function UserPasswordModal({ user, isSelf }: { user: { id: string; name: string }; isSelf: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    if (!done) return;
    const timeout = window.setTimeout(() => setDone(""), 5000);
    return () => window.clearTimeout(timeout);
  }, [done]);

  const clear = () => { formRef.current?.reset(); setError(""); };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError("");
    startTransition(async () => {
      try {
        const result = await changeUserPassword(formData);
        if (!result.ok) { setError(result.message); return; }
        dialogRef.current?.close();
        setDone(result.message);
      } catch { setError("Could not reach the server. Please try again."); }
    });
  };

  return <>
    <Button type="button" className="bg-white !text-ink ring-1 ring-line hover:bg-canvas" onClick={() => dialogRef.current?.showModal()}><KeyRound size={14} className="mr-1.5" /> Change password</Button>
    {done && <div role="status" className="fixed right-5 top-5 z-50 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-xl">{done}</div>}
    <dialog ref={dialogRef} onClose={clear} className="w-[min(460px,calc(100vw-2rem))] rounded-2xl border border-line bg-canvas p-0 text-ink shadow-2xl backdrop:bg-ink/40">
      <div className="flex items-center justify-between border-b border-line bg-white px-6 py-4"><div><p className="text-sm text-brand">{user.name}</p><h2 className="mt-1 text-xl font-semibold">Change password</h2></div><button type="button" aria-label="Close change password form" onClick={() => dialogRef.current?.close()} className="rounded-lg p-2 text-muted hover:bg-canvas hover:text-ink"><X size={18} /></button></div>
      <form ref={formRef} onSubmit={submit} className="space-y-4 p-6">
        <input type="hidden" name="id" value={user.id} />
        <label className="block text-sm font-medium">New password<PasswordInput name="password" autoComplete="new-password" required className="mt-2" /></label>
        <label className="block text-sm font-medium">Confirm password<PasswordInput name="confirmPassword" autoComplete="new-password" required className="mt-2" /></label>
        <p className="text-xs leading-5 text-muted">At least 12 characters, with an uppercase letter, a lowercase letter and a number. {isSelf ? "You will stay signed in here and be signed out on your other devices." : `${user.name} will be signed out, and asked to choose their own password after signing in with this one.`}</p>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-3"><Button type="button" onClick={() => dialogRef.current?.close()} className="bg-white !text-ink ring-1 ring-line hover:bg-canvas">Cancel</Button><Button type="submit" disabled={isPending}>{isPending ? "Saving…" : "Save password"}</Button></div>
      </form>
    </dialog>
  </>;
}
