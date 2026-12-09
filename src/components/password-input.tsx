"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/components/ui";

/** Password box with a show/hide eye toggle. */
export function PasswordInput({ className, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [visible, setVisible] = useState(false);
  return <div className={cn("relative", className)}>
    <input {...props} type={visible ? "text" : "password"} className="w-full rounded-lg border border-line bg-white py-2.5 pl-3 pr-10 text-sm outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-accent" />
    <button type="button" onClick={() => setVisible((value) => !value)} aria-label={visible ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted hover:text-ink">{visible ? <EyeOff size={16} /> : <Eye size={16} />}</button>
  </div>;
}
