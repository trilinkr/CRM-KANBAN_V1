import { describe, expect, it } from "vitest";
import { additionalContactsSchema, phonesSchema, readAdditionalContacts, splitPhones } from "@/lib/lead-contacts";

function form(rows: string[][]) {
  const data = new FormData();
  for (const [name, phone, email, link] of rows) { data.append("extraContactName", name); data.append("extraContactPhone", phone); data.append("extraContactEmail", email); data.append("extraContactLinkedin", link); }
  return data;
}

describe("additional lead contacts", () => {
  it("keeps each person's details together and skips empty rows", () => {
    expect(readAdditionalContacts(form([["Asha", "", "asha@example.com", ""], ["", "", "", ""], [" Ravi ", "98765", "", ""]]))).toEqual([
      { name: "Asha", phone: "", email: "asha@example.com", linkedinUrl: "" },
      { name: "Ravi", phone: "98765", email: "", linkedinUrl: "" },
    ]);
  });
  it("returns nothing when no extra contacts were added", () => { expect(readAdditionalContacts(new FormData())).toEqual([]); });
  it("keeps every field optional but rejects unsafe links", () => {
    const check = (row: string[]) => additionalContactsSchema.safeParse(readAdditionalContacts(form([row]))).success;
    expect(check(["Asha", "", "", "https://linkedin.com/in/asha"])).toBe(true);
    expect(check(["", "98", "", ""])).toBe(true);
    expect(check(["Asha", "", "", "javascript:alert(1)"])).toBe(false);
  });
});

describe("several phone numbers for one person", () => {
  it("keeps every number and drops blanks", () => {
    expect(phonesSchema.parse(" 98765 \r\n\r\n+91 12345")).toBe("98765\n+91 12345");
    expect(phonesSchema.parse("")).toBe("");
    expect(splitPhones("98765\n+91 12345")).toEqual(["98765", "+91 12345"]);
  });
  it("limits the length and count of numbers", () => {
    expect(phonesSchema.safeParse("9".repeat(41)).success).toBe(false);
    expect(phonesSchema.safeParse(Array(11).fill("98765").join("\n")).success).toBe(false);
  });
  it("keeps numbers with the right extra contact", () => {
    const parsed = additionalContactsSchema.parse(readAdditionalContacts(form([["Asha", "1\r\n2", "", ""], ["Ravi", "3", "", ""]])));
    expect(parsed.map((contact) => contact.phone)).toEqual(["1\n2", "3"]);
  });
});
