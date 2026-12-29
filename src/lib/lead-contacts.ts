import { z } from "zod";

export type LeadContact = { name: string; phone: string; email: string; linkedinUrl: string };

export const MAX_ADDITIONAL_CONTACTS = 20;

const contactSchema = z.object({
  name: z.string().trim().min(1).max(140),
  phone: z.string().trim().min(5).max(40).or(z.literal("")),
  email: z.string().trim().email().or(z.literal("")),
  linkedinUrl: z.string().trim().url().regex(/^https?:\/\//i).or(z.literal("")),
});

export const additionalContactsSchema = z.array(contactSchema).max(MAX_ADDITIONAL_CONTACTS);

/** Reads the repeated contact fields of a lead form. Rows left completely empty are ignored. */
export function readAdditionalContacts(formData: FormData): LeadContact[] {
  const column = (name: string) => formData.getAll(name).map((value) => String(value).trim());
  const [names, phones, emails, links] = ["extraContactName", "extraContactPhone", "extraContactEmail", "extraContactLinkedin"].map(column);
  return names
    .map((name, index) => ({ name, phone: phones[index] ?? "", email: emails[index] ?? "", linkedinUrl: links[index] ?? "" }))
    .filter((contact) => contact.name || contact.phone || contact.email || contact.linkedinUrl);
}
