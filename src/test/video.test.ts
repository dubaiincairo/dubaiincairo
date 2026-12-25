// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import handler from "../../api/video";

const FILE = "https://release-assets.githubusercontent.com/video.mp4?signature=x";
const RENAMED = "https://github.com/dubaiincairo/new-name/releases/download/v/video.mp4";

/** Answers like GitHub: `hops` are the redirects before the file itself. */
const mockGitHub = (hops: string[]) => {
  const calls: { url: string; range: string | null }[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
    calls.push({ url, range: new Headers(init.headers).get("range") });
    if (new URL(url).hostname === "github.com") {
      const next = hops[calls.length - 1];
      return new Response(null, { status: next === FILE ? 302 : 301, headers: { location: next } });
    }
    return new Response("part", { status: 206, headers: { "content-range": "bytes 100-103/900" } });
  });
  return calls;
};

const play = () =>
  handler(new Request("https://dubaiincairo.com/api/video?id=2", { headers: { range: "bytes=100-103" } }));

afterEach(() => vi.unstubAllGlobals());

describe("training videos", () => {
  it.each([
    ["today", [FILE]],
    ["after the repository is renamed", [RENAMED, FILE]],
  ])("asks the file host for the requested part %s", async (_, hops) => {
    const calls = mockGitHub(hops);
    const res = await play();
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe("bytes 100-103/900");
    expect(calls.at(-1)).toEqual({ url: FILE, range: "bytes=100-103" });
  });
});
