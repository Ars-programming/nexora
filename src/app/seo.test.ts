import { describe, expect, it } from "vitest";
import robots from "./robots";
import sitemap from "./sitemap";

describe("search engines", () => {
  it("are kept out of the component gallery and told where the sitemap is", () => {
    const { rules, sitemap: address } = robots();
    expect(rules).toMatchObject({ disallow: "/dev/" });
    expect(address).toMatch(/^https?:\/\/[^/]+\/sitemap\.xml$/);
  });

  it("get the home page and the main sections, with full addresses", () => {
    const urls = sitemap().map(({ url }) => new URL(url).pathname);
    expect(urls).toEqual(expect.arrayContaining(["/", "/dashboard", "/board", "/settings"]));
    expect(urls.some((path) => path.startsWith("/dev"))).toBe(false);
  });
});
