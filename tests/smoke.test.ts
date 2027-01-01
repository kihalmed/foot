import { describe, expect, it } from "vitest";
import { messages, t } from "../src/lib/i18n";
describe("localization", () => {
  it("provides English and Arabic navigation labels", () => {
    expect(t("en","live")).toBe("Live scores");
    expect(t("ar","live")).toBe("مباشر");
  });
  it("has both locales", () => {
    expect(messages.en.home).toBeTruthy();
    expect(messages.ar.home).toBeTruthy();
  });
});
