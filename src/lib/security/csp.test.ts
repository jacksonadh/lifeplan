import { describe, expect, it } from "vitest";
import { buildContentSecurityPolicy } from "./csp";

describe("buildContentSecurityPolicy", () => {
  it("usa nonce e não permite scripts inline nem eval em produção", () => {
    const csp = buildContentSecurityPolicy({ nonce: "abc" });
    const scriptSrc = csp.split("; ").find((d) => d.startsWith("script-src"));
    expect(scriptSrc).toContain("'nonce-abc'");
    expect(scriptSrc).not.toContain("unsafe");
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it("libera somente a origem do Supabase configurado", () => {
    const csp = buildContentSecurityPolicy({
      nonce: "abc",
      supabaseUrl: "https://projeto.supabase.co/rest/v1",
    });
    expect(csp).toContain(
      "connect-src 'self' https://projeto.supabase.co wss://projeto.supabase.co;"
    );
  });

  it("ignora URL inválida", () => {
    expect(buildContentSecurityPolicy({ nonce: "abc", supabaseUrl: "invalida" })).toContain(
      "connect-src 'self';"
    );
  });
});
