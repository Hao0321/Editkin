import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BeginnerGuide } from "./BeginnerGuide";
import { isBeginnerGuideVisible, isBlockingDialogOpened, type BlockingDialogState } from "./beginnerGuideVisibility";

const noDialog: BlockingDialogState = {
  agentConnectOpened: false,
  autoEditOpened: false,
  batchAutoEditShown: false,
  mobileConnectShown: false,
  colorWorkspaceOpened: false,
  directorConsoleModalOpened: false,
};

describe("BeginnerGuide vs blocking dialogs (issue #125)", () => {
  it("renders the four-step guide dialog", () => {
    const html = renderToStaticMarkup(<BeginnerGuide onClose={() => {}} onChooseMedia={() => {}} />);
    expect(html).toContain('data-testid="beginner-guide"');
    expect(html).toContain("四步完成第一支影片");
    expect(html).toContain('data-testid="guide-skip"');
    // Step 1 (initial state) shows "下一步"; the "開始選影片" button
    // (data-testid="guide-choose-media") only renders on the last step.
    expect(html).toContain("下一步");
    const source = readFileSync(new URL("./BeginnerGuide.tsx", import.meta.url), "utf8");
    expect(source).toContain('data-testid="guide-choose-media"');
  });

  it("shows the guide when it is open and no blocking dialog is open", () => {
    expect(isBlockingDialogOpened(noDialog)).toBe(false);
    expect(isBeginnerGuideVisible(true, isBlockingDialogOpened(noDialog))).toBe(true);
  });

  it("hides the guide while any blocking dialog is open, so the dialog stays visible and clickable", () => {
    const dialogKeys = Object.keys(noDialog) as (keyof BlockingDialogState)[];
    expect(dialogKeys).toHaveLength(6);
    for (const key of dialogKeys) {
      const state = { ...noDialog, [key]: true };
      expect(isBlockingDialogOpened(state)).toBe(true);
      expect(isBeginnerGuideVisible(true, isBlockingDialogOpened(state))).toBe(false);
    }
  });

  it("restores the guide once every blocking dialog closes, without marking it done", () => {
    // Hiding is render-only: the open state is untouched, so closing the dialog brings the guide back.
    expect(isBeginnerGuideVisible(true, isBlockingDialogOpened({ ...noDialog, agentConnectOpened: true }))).toBe(false);
    expect(isBeginnerGuideVisible(true, isBlockingDialogOpened(noDialog))).toBe(true);
    // And the guide stays hidden once the user actually dismissed it.
    expect(isBeginnerGuideVisible(false, isBlockingDialogOpened(noDialog))).toBe(false);
  });

  it("wires the shell render to the visibility helpers (source contract)", () => {
    const source = readFileSync(new URL("./EditorShell.tsx", import.meta.url), "utf8");
    expect(source).toContain("beginnerGuideVisible");
    expect(source).toContain("{beginnerGuideVisible && ");
    expect(source).toContain("isBlockingDialogOpened({");
    expect(source).toContain("isBeginnerGuideVisible(beginnerGuideOpened, blockingDialogOpened)");
    // The only place that marks the guide done is the explicit close handler;
    // hiding it behind a dialog must never write "done".
    const doneWrites = source.match(/setItem\(BEGINNER_GUIDE_KEY, "done"\)/g) ?? [];
    expect(doneWrites).toHaveLength(1);
    expect(source).toContain("const closeBeginnerGuide = () => {");
  });
});
