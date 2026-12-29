"use client";

import { useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui";
import { MAX_ADDITIONAL_CONTACTS, type LeadContact } from "@/lib/lead-contacts";

const empty: LeadContact = { name: "", phone: "", email: "", linkedinUrl: "" };

/** Repeatable "additional contact person" rows for the lead forms. */
export function LeadContactsFields({ initial = [] }: { initial?: LeadContact[] }) {
  const nextKey = useRef(initial.length);
  const [rows, setRows] = useState(() => initial.map((contact, key) => ({ key, contact })));
  const add = () => { const key = nextKey.current++; setRows((current) => [...current, { key, contact: empty }]); };
  const remove = (key: number) => setRows((current) => current.filter((row) => row.key !== key));

  return <div className="space-y-3 md:col-span-2">
    {rows.map(({ key, contact }, index) => <fieldset key={key} className="rounded-xl border border-line bg-white p-4">
      <div className="mb-3 flex items-center justify-between"><p className="text-sm font-semibold">Contact person {index + 2}</p><button type="button" onClick={() => remove(key)} aria-label={`Remove contact person ${index + 2}`} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-canvas hover:text-ink"><Trash2 size={14} /> Remove</button></div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm font-medium">Name<Input name="extraContactName" required pattern=".*\S.*" title="Enter the contact person's name" maxLength={140} defaultValue={contact.name} placeholder="Full name" autoFocus={!contact.name} /></label>
        <label className="text-sm font-medium">Phone number<Input name="extraContactPhone" minLength={5} maxLength={40} defaultValue={contact.phone} placeholder="Phone number" /></label>
        <label className="text-sm font-medium">Email ID<Input name="extraContactEmail" type="email" defaultValue={contact.email} placeholder="name@company.com" /></label>
        <label className="text-sm font-medium">LinkedIn ID / URL<Input name="extraContactLinkedin" type="url" pattern="[Hh][Tt][Tt][Pp][Ss]?://.*" title="Paste the full link, starting with https://" defaultValue={contact.linkedinUrl} placeholder="https://linkedin.com/in/..." /></label>
      </div>
    </fieldset>)}
    {rows.length < MAX_ADDITIONAL_CONTACTS && <button type="button" onClick={add} className="inline-flex items-center gap-2 rounded-lg border border-dashed border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-accent"><Plus size={16} /> Add another contact person</button>}
  </div>;
}
