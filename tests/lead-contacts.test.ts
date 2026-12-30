import { describe, expect, it } from "vitest";
import { additionalContactsSchema, readAdditionalContacts } from "@/lib/lead-contacts";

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
