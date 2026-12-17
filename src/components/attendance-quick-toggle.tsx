"use client";

import { useFormStatus } from "react-dom";
import { LogIn, LogOut } from "lucide-react";
import { checkIn, checkOut } from "@/app/(workspace)/attendance/actions";

function ToggleButton({ working }: { working: boolean }) {
  const { pending } = useFormStatus();
  const Icon = working ? LogOut : LogIn;
  return <button type="submit" disabled={pending} className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${working ? "bg-white text-ink ring-1 ring-line hover:bg-canvas" : "bg-brand text-white hover:bg-[#c95100]"}`}><Icon size={16} />{pending ? (working ? "Checking out…" : "Checking in…") : working ? "Check out" : "Check in"}</button>;
}

/** Compact attendance card for the top of the dashboard. */
export function AttendanceQuickToggle({ working, status, detail }: { working: boolean; status: string; detail: string }) {
  return <div className="flex items-center gap-4 rounded-2xl border border-line bg-white px-5 py-4 shadow-soft">
    <div className="min-w-0">
      <p className="text-xs text-muted">Attendance</p>
      <p className="mt-0.5 flex items-center gap-2 font-semibold"><span className={`h-2.5 w-2.5 rounded-full ${working ? "bg-brand" : "bg-slate-300"}`} />{status}</p>
      <p className="text-xs text-muted">{detail}</p>
    </div>
    <form action={working ? checkOut : checkIn}><ToggleButton working={working} /></form>
  </div>;
}
