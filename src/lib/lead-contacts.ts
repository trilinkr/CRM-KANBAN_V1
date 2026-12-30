import { z } from "zod";

export type LeadContact = { name: string; phone: string; email: string; linkedinUrl: string };

export const MAX_ADDITIONAL_CONTACTS = 20;
export const MAX_PHONES = 10;

/** A person's phone numbers are stored in one text value, one number per line. */
export function splitPhones(value: string) { return value.split(/[\r\n]+/).map((phone) => phone.trim()).filter(Boolean); }
export function joinPhones(phones: string[]) { return splitPhones(phones.join("\n")).join("\n"); }

export const phonesSchema = z.string().transform(splitPhones).pipe(z.array(z.string().max(40)).max(MAX_PHONES)).transform(joinPhones);

const contactSchema = z.object({
  name: z.string().trim().max(140),
  phone: phonesSchema,
  email: z.string().trim().email().or(z.literal("")),
  linkedinUrl: z.string().trim().url().regex(/^https?:\/\//i).or(z.literal("")),
});

export const additionalContactsSchema = z.array(contactSchema).max(MAX_ADDITIONAL_CONTACTS);

/** Every lead field is optional, so a lead may need another detail as its title. */
export function leadTitle(lead: { companyName: string; contactName: string }) { return lead.companyName || lead.contactName || "Unnamed lead"; }

/** Reads the repeated contact fields of a lead form. Rows left completely empty are ignored. */
export function readAdditionalContacts(formData: FormData): LeadContact[] {
  const column = (name: string) => formData.getAll(name).map((value) => String(value).trim());
  const [names, phones, emails, links] = ["extraContactName", "extraContactPhone", "extraContactEmail", "extraContactLinkedin"].map(column);
  return names
    .map((name, index) => ({ name, phone: phones[index] ?? "", email: emails[index] ?? "", linkedinUrl: links[index] ?? "" }))
    .filter((contact) => contact.name || contact.phone || contact.email || contact.linkedinUrl);
}
