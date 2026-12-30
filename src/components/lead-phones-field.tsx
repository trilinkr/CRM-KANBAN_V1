"use client";

import { useId, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui";
import { MAX_PHONES, joinPhones, splitPhones } from "@/lib/lead-contacts";

/** Phone number box with a "+" to add more numbers for the same person. Submits them as one field. */
export function LeadPhonesField({ name, initial = "" }: { name: string; initial?: string }) {
  const id = useId();
  const [rows, setRows] = useState(() => { const phones = splitPhones(initial); return (phones.length ? phones : [""]).map((value, key) => ({ key, value })); });
  const nextKey = useRef(rows.length);
  const add = () => { const key = nextKey.current++; setRows((current) => [...current, { key, value: "" }]); };
  const change = (key: number, value: string) => setRows((current) => current.map((row) => row.key === key ? { key, value } : row));
  const remove = (key: number) => setRows((current) => current.filter((row) => row.key !== key));
  const iconButton = "inline-flex w-11 shrink-0 items-center justify-center rounded-lg border bg-white";

  return <div className="text-sm font-medium">
    <label htmlFor={id}>Phone number</label>
    <input type="hidden" name={name} value={joinPhones(rows.map((row) => row.value))} />
    {rows.map(({ key, value }, index) => <div key={key} className={`flex gap-2 ${index > 0 ? "mt-2" : ""}`}>
      <Input id={index === 0 ? id : undefined} aria-label={index === 0 ? undefined : `Phone number ${index + 1}`} maxLength={40} value={value} onChange={(event) => change(key, event.target.value)} placeholder={index === 0 ? "Phone number" : "Another phone number"} autoFocus={key > 0 && key >= splitPhones(initial).length} />
      {index === 0
        ? rows.length < MAX_PHONES && <button type="button" onClick={add} aria-label="Add another phone number" title="Add another phone number" className={`${iconButton} border-brand text-brand hover:bg-accent`}><Plus size={18} /></button>
        : <button type="button" onClick={() => remove(key)} aria-label={`Remove phone number ${index + 1}`} title="Remove this number" className={`${iconButton} border-line text-muted hover:bg-canvas hover:text-ink`}><X size={16} /></button>}
    </div>)}
  </div>;
}
