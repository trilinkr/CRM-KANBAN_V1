import Image from "next/image";
import Link from "next/link";
import { login } from "./actions";
import { Button, Input } from "@/components/ui";
import { PasswordInput } from "@/components/password-input";

export default function LoginPage() { return <main className="flex min-h-screen items-center justify-center px-6"><div className="w-full max-w-sm"><div className="mb-8"><Link href="/" aria-label="Go to TriLinkr homepage" className="mb-5 block w-fit rounded-xl bg-[#fffaf7] transition hover:opacity-85"><Image src="/trilinkr-logo.png" alt="TriLinkr" width={180} height={72} priority className="h-16 w-44 object-cover object-center mix-blend-multiply" /></Link><h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1><p className="mt-2 text-sm text-muted">Sign in to your TriLinkr workspace.</p></div><form action={login} className="space-y-4 rounded-2xl border border-line bg-white p-6 shadow-soft"><label className="block text-sm font-medium">Work email<Input name="email" type="email" required placeholder="you@trilinkr.com" className="mt-2" /></label><label className="block text-sm font-medium">Password<PasswordInput name="password" required className="mt-2" /></label><Button className="w-full">Sign in</Button></form><p className="mt-5 text-center text-xs text-muted">TriLinkr Private Limited · Internal use only</p></div></main>; }
