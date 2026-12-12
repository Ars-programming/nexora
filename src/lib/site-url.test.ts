import { describe, expect, it } from "vitest";
import { getSiteUrl } from "./site-url";

describe("getSiteUrl", () => {
  it("prefers the address it is given", () => {
    const env = {
      NEXT_PUBLIC_SITE_URL: "https://nexora.example",
      VERCEL_PROJECT_PRODUCTION_URL: "nexora.vercel.app",
    };
    expect(getSiteUrl(env).href).toBe("https://nexora.example/");
  });

  it("uses Vercel's production address otherwise", () => {
    const env = { VERCEL_PROJECT_PRODUCTION_URL: "nexora.vercel.app", VERCEL_URL: "x.vercel.app" };
    expect(getSiteUrl(env).href).toBe("https://nexora.vercel.app/");
  });

  it("falls back to the deployment's own address", () => {
    expect(getSiteUrl({ VERCEL_URL: "nexora-abc123.vercel.app" }).href).toBe(
      "https://nexora-abc123.vercel.app/",
    );
  });

  it("ignores empty values, and uses localhost in development", () => {
    expect(getSiteUrl({ NEXT_PUBLIC_SITE_URL: " ", VERCEL_URL: "" }).href).toBe(
      "http://localhost:3000/",
    );
  });
});
