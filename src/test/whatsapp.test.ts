import { describe, expect, it } from "vitest";
import { contentRegistry } from "@/lib/contentRegistry";
import { richText } from "@/lib/richText";
import { DEFAULT_WHATSAPP_PHONE, WHATSAPP_QUICK_REPLIES, whatsappUrl } from "@/lib/whatsapp";

describe("WhatsApp chat", () => {
  it("always has choices and a number, so the window is never empty", () => {
    expect(DEFAULT_WHATSAPP_PHONE).toMatch(/^\d{10,15}$/);
    expect(WHATSAPP_QUICK_REPLIES.length).toBeGreaterThan(0);
    for (const reply of WHATSAPP_QUICK_REPLIES) expect(reply.label && reply.message).toBeTruthy();
  });

  it("builds links WhatsApp accepts", () => {
    expect(whatsappUrl("+20 122 525-0554", "Hi & bye")).toBe("https://wa.me/201225250554?text=Hi%20%26%20bye");
  });

  it("lists each editable key once", () => {
    const keys = contentRegistry.map((f) => f.key);
    expect(keys.filter((key, i) => keys.indexOf(key) !== i)).toEqual([]);
  });
});

describe("richText", () => {
  it("keeps one main heading per page", () => {
    expect(richText('<h1 class="x">A</h1><p>b</p>')).toBe('<h2 class="x">A</h2><p>b</p>');
  });
});
