import { describe, expect, it } from "vitest";
import { MAX_HIGHLIGHT_CHARS, tokenizeJson } from "./highlight";

function textOf(tokens: ReturnType<typeof tokenizeJson>): string {
  return tokens.map((token) => token.text).join("");
}

describe("tokenizeJson", () => {
  it("distinguishes keys, strings, numbers, booleans, and null", () => {
    const text = '{"name":"Ada","age":36,"active":true,"missing":null}';
    const tokens = tokenizeJson(text);

    expect(textOf(tokens)).toBe(text);
    expect(
      tokens.filter((token) => token.kind === "key").map((token) => token.text),
    ).toEqual(['"name"', '"age"', '"active"', '"missing"']);
    expect(
      tokens.some((token) => token.kind === "string" && token.text === '"Ada"'),
    ).toBe(true);
    expect(
      tokens.some((token) => token.kind === "number" && token.text === "36"),
    ).toBe(true);
    expect(
      tokens.some((token) => token.kind === "boolean" && token.text === "true"),
    ).toBe(true);
    expect(
      tokens.some((token) => token.kind === "null" && token.text === "null"),
    ).toBe(true);
  });

  it("preserves escaped quotes and whitespace exactly", () => {
    const text = '{\n  "quote": "a \\"quoted\\" value"\n}';
    expect(textOf(tokenizeJson(text))).toBe(text);
  });

  it("highlights comments and near-JSON keys in the raw view", () => {
    const text = "{ // note\n name: 'JSON Formatter',\n}";
    const tokens = tokenizeJson(text);

    expect(textOf(tokens)).toBe(text);
    expect(
      tokens.some(
        (token) => token.kind === "comment" && token.text === "// note",
      ),
    ).toBe(true);
    expect(
      tokens.some((token) => token.kind === "key" && token.text === "name"),
    ).toBe(true);
    expect(
      tokens.some(
        (token) => token.kind === "string" && token.text === "'JSON Formatter'",
      ),
    ).toBe(true);
  });

  it("leaves very large text unhighlighted", () => {
    const text = "x".repeat(MAX_HIGHLIGHT_CHARS + 1);
    expect(tokenizeJson(text)).toEqual([{ kind: "plain", text }]);
  });
});
