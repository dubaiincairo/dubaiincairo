import { describe, expect, it } from "vitest";
import { buildEmail } from "../../supabase/functions/send-notification/email";

const contact = { name: "Mona", email: "mona@example.com", phone: "+20 100", message: "Hello\nthere" };

describe("buildEmail", () => {
  it("shows what the visitor typed as text, never as HTML", () => {
    const email = buildEmail("contact", { ...contact, message: `<img src=x onerror="alert(1)">` })!;
    expect(email.html).not.toContain("<img");
    expect(email.text).toContain("<img src=x");
  });

  it("works without the fields older versions of the site don't send", () => {
    const email = buildEmail("contact", contact)!;
    expect(email.subject).toBe("New contact message from Mona");
    expect(email.html).not.toContain("Company");
    expect(email.html).toContain("Hello\nthere");
  });

  it("keeps line breaks out of the subject and rejects a reply address with extra recipients", () => {
    const email = buildEmail("contact", { ...contact, name: "A\r\nBcc: x@y.z", email: "a@b.co, c@d.co" })!;
    expect(email.subject).not.toMatch(/[\r\n]/);
    expect(email.replyTo).toBeUndefined();
  });

  it("links only to web addresses", () => {
    const email = buildEmail("application", { first_name: "A", last_name: "B", linkedin: "javascript:alert(1)" })!;
    expect(email.html).not.toContain('href="javascript');
  });

  it("supports support tickets and shortens long descriptions", () => {
    const email = buildEmail("client_ticket", {
      ticket_number: "TIC-ODOO-261224-7K3QX", system: "ODOO", priority: "HIGH", title: "Invoice error",
      client_email: "client@example.com", description: "x".repeat(20_000),
    })!;
    expect(email.subject).toBe("[HIGH] ODOO ticket TIC-ODOO-261224-7K3QX: Invoice error");
    expect(email.replyTo).toBe("client@example.com");
    expect(email.html.length).toBeLessThan(10_000);
  });

  it("returns nothing for an unknown type", () => {
    expect(buildEmail("other", {})).toBeNull();
  });
});
