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
  it("applies and switches the JSON syntax colour palette", () => {
    const { container } = renderTool('{"a":1}');

    expect(container.querySelector(".jl-root")?.getAttribute("data-syntax")).toBe("default");

    fireEvent.click(screen.getByRole("button", { name: "Formatting options" }));
    const picker = screen.getByLabelText("Colors") as HTMLSelectElement;
    fireEvent.change(picker, { target: { value: "github" } });

    expect(container.querySelector(".jl-root")?.getAttribute("data-syntax")).toBe("github");
  });

  it("keeps JSON colours in the large-document fallback", () => {
    const { container } = renderTool(`{"big":"${"y".repeat(1_000_001)}"}`);

    fireEvent.click(screen.getByRole("tab", { name: "Formatted" }));
    expect(screen.getByText(/Large document/)).toBeTruthy();
    expect(container.querySelectorAll(".jl-token-key").length).toBeGreaterThan(0);
  });

  it("opens on the Formatted view with only Formatted and Raw available", () => {
    const { container } = renderTool('{"a":1}');

    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Formatted",
      "Raw",
    ]);
    expect(
      screen.getByRole("tab", { name: "Formatted" }).getAttribute("aria-selected"),
    ).toBe("true");
    expect(codeText(container)).toBe('{\n  "a": 1\n}');
    expect(screen.queryByRole("tree")).toBeNull();
  });

  it("switches between the formatted and raw views", () => {
    const { container } = renderTool('{"a":1}');

    expect(codeText(container)).toBe('{\n  "a": 1\n}');

    fireEvent.click(screen.getByRole("tab", { name: "Raw" }));
    expect(codeText(container)).toBe('{"a":1}');

    fireEvent.click(screen.getByRole("tab", { name: "Formatted" }));
    expect(codeText(container)).toBe('{\n  "a": 1\n}');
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
      expect(codeText(container)).toContain('"JSON Formatter"');
    });
    expect(container.textContent).toContain("JSON Formatter");
    expect(screen.getByRole("status").textContent).toContain("Applied");
  });

  it("warns about duplicate keys without dropping them", () => {
    const { container } = renderTool('{"a":1,"a":2}');
    expect(container.textContent).toContain("1 duplicate key");
    expect(
      container.textContent?.match(/"a"|a/g)?.length ?? 0,
    ).toBeGreaterThanOrEqual(2);
  });

  it("shows the empty state and loads a sample", async () => {
    const { container } = renderTool("");
    expect(screen.getByText("Make JSON readable")).toBeTruthy();
    expect(container.textContent).not.toMatch(/search/i);
    expect(container.querySelector(".jl-root > .jl-grid-page .jl-grid-lines")).toBeTruthy();
    expect(container.querySelector(".jl-root > .jl-grid-page .jl-grid-fade")).toBeTruthy();
    expect(container.querySelector(".jl-empty .jl-grid-background")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try a sample" }));
    await waitFor(() => {
      expect(codeText(container).length).toBeGreaterThan(0);
    });
    expect(container.querySelector(".jl-root > .jl-grid-page .jl-grid-lines")).toBeTruthy();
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
    const formattedTab = screen.getByRole("tab", { name: "Formatted" });
    const rawTab = screen.getByRole("tab", { name: "Raw" });

    expect(formattedTab.tabIndex).toBe(0);
    expect(rawTab.tabIndex).toBe(-1);
    expect(formattedTab.getAttribute("aria-controls")).toBe("jl-view-panel");

    fireEvent.keyDown(formattedTab, { key: "ArrowRight" });

    expect(rawTab.getAttribute("aria-selected")).toBe("true");
    expect(rawTab.tabIndex).toBe(0);
    expect(document.activeElement).toBe(rawTab);
  });

  it("keeps the hidden file input out of the tab order", () => {
    const { container } = renderTool("");
    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput?.getAttribute("tabindex")).toBe("-1");
  });

  it("lets the reader pick a theme directly", () => {
    const { container } = renderTool('{"a":1}');
    const root = container.querySelector(".jl-root");

    fireEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(root?.getAttribute("data-theme")).toBe("dark");
    expect(
      screen.getByRole("button", { name: "Dark" }).getAttribute("aria-pressed"),
    ).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Light" }));
    expect(root?.getAttribute("data-theme")).toBe("light");

    fireEvent.click(screen.getByRole("button", { name: "Auto" }));
    expect(root?.getAttribute("data-theme")).toBe("light");
    expect(
      screen.getByRole("button", { name: "Auto" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("closes the formatting popover with Escape and returns focus to its trigger", () => {
    renderTool('{"a":1}');
    const trigger = screen.getByRole("button", { name: "Formatting options" });

    fireEvent.click(trigger);
    expect(
      screen.getByRole("dialog", { name: "Formatting options" }),
    ).toBeTruthy();
    expect(trigger.getAttribute("aria-controls")).toBe("jl-format-popover");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: "Formatting options" }),
    ).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute("aria-controls")).toBeNull();
  });

  it("keeps the drop overlay while a file drag stays inside the input pane", () => {
    const { container } = renderTool("");
    const pane = container.querySelector(".jl-input-pane") as HTMLElement;
    const textarea = container.querySelector(".jl-input") as HTMLTextAreaElement;

    fireEvent.dragOver(textarea, { dataTransfer: { types: ["Files"] } });
    expect(container.querySelector(".jl-drop-overlay")).toBeTruthy();

    // jsdom has no DragEvent constructor, so provide the relatedTarget the
    // browser uses to tell an internal child-to-child leave from a real exit.
    const internalLeave = new Event("dragleave", { bubbles: true });
    Object.defineProperty(internalLeave, "relatedTarget", { value: pane });
    fireEvent(textarea, internalLeave);
    expect(container.querySelector(".jl-drop-overlay")).toBeTruthy();

    fireEvent.dragLeave(pane, { relatedTarget: null });
    expect(container.querySelector(".jl-drop-overlay")).toBeNull();
  });

  it("ignores drags that do not carry files", () => {
    const { container } = renderTool("");
    const textarea = container.querySelector(".jl-input") as HTMLTextAreaElement;

    fireEvent.dragOver(textarea, { dataTransfer: { types: ["text/plain"] } });
    expect(container.querySelector(".jl-drop-overlay")).toBeNull();
  });
});
