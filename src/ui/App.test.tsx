import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

beforeEach(() => {
  window.localStorage.clear();
});

function renderTool(text: string) {
  return render(<App mode="tool" initialText={text} />);
}

function codeText(container: Element): string {
  return container.querySelector(".jl-code")?.textContent ?? "";
}

describe("App", () => {
  it("renders a parsed document as a tree", () => {
    const { container } = renderTool('{"a":1,"b":[true,null]}');
    expect(screen.getByRole("tree")).toBeTruthy();
    expect(container.textContent).toContain("a");
    expect(container.textContent).toContain("1");
    expect(container.textContent).toContain("true");
    expect(container.textContent).toContain("null");
  });

  it("switches between tree, formatted, and raw views", () => {
    const { container } = renderTool('{"a":1}');

    fireEvent.click(screen.getByRole("tab", { name: "Formatted" }));
    expect(codeText(container)).toBe('{\n  "a": 1\n}');

    fireEvent.click(screen.getByRole("tab", { name: "Raw" }));
    expect(codeText(container)).toBe('{"a":1}');

    fireEvent.click(screen.getByRole("tab", { name: "Tree" }));
    expect(screen.getByRole("tree")).toBeTruthy();
  });

  it("highlights formatted and raw JSON tokens", () => {
    const { container } = renderTool('{"a":1,"b":"x","c":true}');

    fireEvent.click(screen.getByRole("tab", { name: "Formatted" }));
    expect(container.querySelector(".jl-token-key")?.textContent).toBe('"a"');
    expect(container.querySelectorAll(".jl-token-number").length).toBe(1);
    expect(container.querySelectorAll(".jl-token-string").length).toBe(1);
    expect(container.querySelectorAll(".jl-token-boolean").length).toBe(1);

    fireEvent.click(screen.getByRole("tab", { name: "Raw" }));
    expect(codeText(container)).toBe('{"a":1,"b":"x","c":true}');
    expect(container.querySelectorAll(".jl-token-key").length).toBe(3);
  });

  it("collapses a container when its row is clicked", () => {
    renderTool('{"a":{"b":1}}');
    expect(screen.getByText("b")).toBeTruthy();

    fireEvent.click(screen.getByText("a"));

    expect(screen.queryByText("b")).toBeNull();
  });

  it("shows an error with the exact location for invalid JSON", () => {
    renderTool('{"a": }');
    expect(screen.getByText("Invalid JSON")).toBeTruthy();
    expect(screen.getByText(/Unexpected/)).toBeTruthy();
    expect(screen.getByText(/Line 1, column 7/)).toBeTruthy();
  });

  it("repairs near-JSON and re-renders the document", async () => {
    const malformed = `{
      // note
      name: 'JSON Formatter',
      tags: ['format', 'tree',],
    }`;
    const { container } = renderTool(malformed);
    expect(screen.getByText("Invalid JSON")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Repair JSON" }));

    await waitFor(() => {
      expect(screen.getByRole("tree")).toBeTruthy();
    });
    expect(container.textContent).toContain("JSON Formatter");
    expect(screen.getByRole("status").textContent).toContain("Applied");
  });

  it("searches keys and values and expands matching branches", () => {
    const { container } = renderTool(
      '{"user":{"name":"Ada","roles":["admin","user"]}}',
    );
    expect(container.textContent).not.toContain("admin");

    fireEvent.input(screen.getByLabelText("Search keys and values"), {
      target: { value: "admin" },
    });

    expect(screen.getByText("1 of 1")).toBeTruthy();
    expect(container.textContent).toContain("admin");
  });

  it("navigates search matches and marks the current match", () => {
    const { container } = renderTool('{"a":"one","b":"one"}');

    fireEvent.input(screen.getByLabelText("Search keys and values"), {
      target: { value: "one" },
    });

    expect(screen.getByText("1 of 2")).toBeTruthy();
    expect(container.querySelector(".is-active-match")?.textContent).toContain(
      "a",
    );

    fireEvent.click(screen.getByRole("button", { name: "Next match" }));
    expect(screen.getByText("2 of 2")).toBeTruthy();
    expect(container.querySelector(".is-active-match")?.textContent).toContain(
      "b",
    );

    fireEvent.click(screen.getByRole("button", { name: "Previous match" }));
    expect(screen.getByText("1 of 2")).toBeTruthy();
  });

  it("windows very large containers around the active search match", () => {
    const items = Array.from({ length: 300 }, (_, index) =>
      index === 299 ? "needle" : `item-${index}`,
    );
    const { container } = renderTool(JSON.stringify({ items }));
    const initialRows = container.querySelectorAll('[role="treeitem"]').length;
    expect(initialRows).toBeGreaterThan(200);
    expect(initialRows).toBeLessThan(300);

    fireEvent.input(screen.getByLabelText("Search keys and values"), {
      target: { value: "needle" },
    });

    const rows = container.querySelectorAll('[role="treeitem"]');
    expect(rows.length).toBeLessThan(100);
    expect(container.querySelector(".is-active-match")?.textContent).toContain(
      "needle",
    );
  });

  it("pages large containers without rendering everything at once", () => {
    const items = Array.from({ length: 300 }, (_, index) => `item-${index}`);
    const { container } = renderTool(JSON.stringify({ items }));
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(202);

    fireEvent.click(screen.getByRole("button", { name: "Show 100 more" }));
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(302);
  });

  it("applies case-sensitive and whole-word search options", () => {
    renderTool('{"Ada":"one","ada":"one","java":"two"}');

    fireEvent.input(screen.getByLabelText("Search keys and values"), {
      target: { value: "ADA" },
    });
    expect(screen.getByText("1 of 2")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Match case" }));
    expect(screen.getByText("No matches")).toBeTruthy();

    fireEvent.input(screen.getByLabelText("Search keys and values"), {
      target: { value: "java" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Match whole word" }));
    expect(screen.getByText("1 of 1")).toBeTruthy();

    fireEvent.input(screen.getByLabelText("Search keys and values"), {
      target: { value: "^Ada$" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Use regular expression" }),
    );
    expect(screen.getByText("1 of 1")).toBeTruthy();
  });

  it("warns about duplicate keys without dropping them", () => {
    const { container } = renderTool('{"a":1,"a":2}');
    expect(container.textContent).toContain("1 duplicate key");
    expect(
      container.textContent?.match(/"a"|a/g)?.length ?? 0,
    ).toBeGreaterThanOrEqual(2);
  });

  it("shows the empty state and loads a sample", async () => {
    renderTool("");
    expect(screen.getByText("Make JSON readable")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try a sample" }));
    await waitFor(() => {
      expect(screen.getByRole("tree")).toBeTruthy();
    });
  });

  it("copies the current view through the clipboard", async () => {
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    renderTool('{"a":1}');
    fireEvent.click(screen.getByRole("button", { name: "Copy current view" }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('{\n  "a": 1\n}');
    });
  });

  it("keeps only the active view tab in the tab order", () => {
    renderTool('{"a":1}');
    const treeTab = screen.getByRole("tab", { name: "Tree" });
    const formattedTab = screen.getByRole("tab", { name: "Formatted" });

    expect(treeTab.tabIndex).toBe(0);
    expect(formattedTab.tabIndex).toBe(-1);
    expect(treeTab.getAttribute("aria-controls")).toBe("jl-view-panel");

    fireEvent.keyDown(treeTab, { key: "ArrowRight" });

    expect(formattedTab.getAttribute("aria-selected")).toBe("true");
    expect(formattedTab.tabIndex).toBe(0);
    expect(document.activeElement).toBe(formattedTab);
  });

  it("copies a node path from the keyboard", async () => {
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const { container } = renderTool('{"a":1}');
    const row = container.querySelectorAll<HTMLElement>('[role="treeitem"]')[1];
    expect(row).toBeTruthy();
    row?.focus();

    fireEvent.keyDown(row as HTMLElement, { key: "p" });

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("$.a");
    });
  });

  it("keeps the hidden file input out of the tab order", () => {
    const { container } = renderTool("");
    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput?.getAttribute("tabindex")).toBe("-1");
  });
});
