"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { createSession, requireAdmin, hashPassword } from "@/lib/auth";
import { sessions } from "@/db/schema";
import { audit, db, users } from "@/lib/domain";
import { userEmail, passwordSchema } from "@/lib/validation";
import { z } from "zod";
const optionalDate = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD.").or(z.literal("")).transform((value) => value || null);
const optionalSalary = z.string().trim().regex(/^\d+$/, "Use a whole number of rupees.").or(z.literal("")).transform((value) => value ? Number(value) : null).refine((value) => value === null || value >= 0, "Salary cannot be negative.");
const profileSchema = z.object({ name: z.string().trim().min(2).max(100), email: userEmail, phone: z.string().trim().max(30).or(z.literal("")).transform((value) => value || null), dateOfBirth: optionalDate, monthlySalary: optionalSalary, dateOfJoining: optionalDate });
function profileValues(formData: FormData) { return { name: formData.get("name"), email: formData.get("email"), phone: formData.get("phone"), dateOfBirth: formData.get("dateOfBirth"), monthlySalary: formData.get("monthlySalary"), dateOfJoining: formData.get("dateOfJoining") }; }
const createFieldMessages: Record<string, string> = { name: "Enter the full name (at least 2 letters).", email: "Use a valid email address.", phone: "Phone number is too long (30 characters max).", dateOfBirth: "Check the date of birth.", monthlySalary: "Monthly salary must be a whole number of rupees.", dateOfJoining: "Check the date of joining.", role: "Choose Member or Admin.", password: "Temporary password needs at least 12 characters, with an uppercase letter, a lowercase letter and a number." };
export async function createUser(formData: FormData): Promise<{ ok: boolean; message: string }> { const admin = await requireAdmin(); const parsed = z.object({ ...profileSchema.shape, role: z.enum(["ADMIN", "MEMBER"]), password: passwordSchema }).safeParse({ ...profileValues(formData), role: formData.get("role"), password: formData.get("password") }); if (!parsed.success) { const field = String(parsed.error.issues[0]?.path[0] ?? ""); return { ok: false, message: createFieldMessages[field] ?? "Please check the details and try again." }; } const existing = (await db.select({ id: users.id }).from(users).where(eq(users.email, parsed.data.email)).limit(1))[0]; if (existing) return { ok: false, message: "A team member with this email already exists." }; const user = (await db.insert(users).values({ name: parsed.data.name, email: parsed.data.email, phone: parsed.data.phone, dateOfBirth: parsed.data.dateOfBirth, monthlySalary: parsed.data.monthlySalary, dateOfJoining: parsed.data.dateOfJoining, role: parsed.data.role, passwordHash: await hashPassword(parsed.data.password), forcePasswordChange: true }).returning())[0]; await audit(admin.id, "USER_CREATED", "USER", user.id, { role: user.role }); revalidatePath("/team"); return { ok: true, message: `${user.name} has been created.` }; }
export async function updateUserProfile(_previousState: { ok: boolean; message: string }, formData: FormData) { const admin = await requireAdmin(); const id = String(formData.get("id")); const parsed = profileSchema.safeParse(profileValues(formData)); if (!parsed.success) return { ok: false, message: "Please check the details and try again." }; const target = (await db.select({ id: users.id, email: users.email }).from(users).where(eq(users.id, id)).limit(1))[0]; if (!target) return { ok: false, message: "User not found." }; const duplicate = (await db.select({ id: users.id }).from(users).where(eq(users.email, parsed.data.email)).limit(1))[0]; if (duplicate && duplicate.id !== id) return { ok: false, message: "Email already exists." }; await db.update(users).set({ ...parsed.data, updatedAt: new Date() }).where(eq(users.id, id)); await audit(admin.id, "USER_PROFILE_UPDATED", "USER", id, { emailChanged: target.email !== parsed.data.email, fields: ["name", "email", "phone", "dateOfBirth", "monthlySalary", "dateOfJoining"] }); revalidatePath("/team"); return { ok: true, message: "Details saved." }; }
export async function changeUserPassword(formData: FormData): Promise<{ ok: boolean; message: string }> {
  const admin = await requireAdmin();
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return { ok: false, message: "User not found." };
  const password = passwordSchema.safeParse(formData.get("password"));
  if (!password.success) return { ok: false, message: "Password needs at least 12 characters, with an uppercase letter, a lowercase letter and a number." };
  if (password.data !== formData.get("confirmPassword")) return { ok: false, message: "The two passwords do not match." };
  const target = (await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.id, id.data)).limit(1))[0];
  if (!target) return { ok: false, message: "User not found." };
  const isSelf = target.id === admin.id;
  const passwordHash = await hashPassword(password.data);
  // Old sign-ins must stop working together with the old password.
  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash, forcePasswordChange: !isSelf, updatedAt: new Date() }).where(eq(users.id, target.id));
    await tx.delete(sessions).where(eq(sessions.userId, target.id));
  });
  if (isSelf) await createSession(admin.id);
  await audit(admin.id, isSelf ? "PASSWORD_CHANGED" : "USER_PASSWORD_RESET", "USER", target.id);
  revalidatePath("/team");
  return { ok: true, message: isSelf ? "Your password has been changed." : `Password changed for ${target.name}.` };
}
export async function toggleUser(formData: FormData) { const admin = await requireAdmin(); const id = String(formData.get("id")); if (id === admin.id) throw new Error("You cannot deactivate your own account."); const target = (await db.select().from(users).where(eq(users.id, id)).limit(1))[0]; if (!target) throw new Error("User not found"); await db.update(users).set({ active: !target.active, deactivatedAt: target.active ? new Date() : null, updatedAt: new Date() }).where(eq(users.id, id)); await audit(admin.id, target.active ? "USER_DEACTIVATED" : "USER_REACTIVATED", "USER", id); revalidatePath("/team"); }
export async function changeRole(formData: FormData) { const admin = await requireAdmin(); const id = String(formData.get("id")); if (id === admin.id) throw new Error("You cannot change your own role."); const role = formData.get("role"); if (role !== "ADMIN" && role !== "MEMBER") throw new Error("Invalid role"); const target = (await db.select().from(users).where(eq(users.id, id)).limit(1))[0]; if (!target) throw new Error("User not found"); await db.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, id)); await audit(admin.id, "USER_ROLE_CHANGED", "USER", id, { from: target.role, to: role }); revalidatePath("/team"); }
