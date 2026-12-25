import { describe, expect, it } from "vitest";
import { fullPhone, leadErrors, looksAutomated, trimLead } from "@/lib/leads";

const lead = { name: "Mona", email: "mona@example.com", phone: "", company: "", message: "Hello" };

describe("contact form", () => {
  it("accepts a lead without a phone number or company", () => {
    expect(leadErrors(lead)).toEqual({});
  });

  it("names each field that needs attention", () => {
    const errors = leadErrors(trimLead({ name: "  ", email: "mona@", phone: "abc", company: "x".repeat(121), message: "" }));
    expect(Object.keys(errors).sort()).toEqual(["company", "email", "message", "name", "phone"]);
  });

  it("joins the country code and the number", () => {
    expect(fullPhone("+20", "0100 123 4567")).toBe("+20 100 123 4567");
    expect(fullPhone("+20", "+966 59 597 9064")).toBe("+966 59 597 9064");
    expect(fullPhone("+20", " ")).toBe("");
  });

  it("spots scripts by the hidden field or by speed", () => {
    expect(looksAutomated("", 0, 10_000)).toBe(false);
    expect(looksAutomated("http://spam", 0, 10_000)).toBe(true);
    expect(looksAutomated("", 0, 500)).toBe(true);
  });
});
