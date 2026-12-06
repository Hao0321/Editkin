/**
 * Beginner guide vs blocking dialogs (issue #125).
 *
 * The guide backdrop (`.beginner-guide-backdrop`, z-index 300) used to cover
 * every shared `.modal-backdrop` dialog (z-index 100), so a dialog opened
 * while the guide was showing could not be seen or clicked — the same class
 * of overlap reported against the 0.34 closed-source build, where a voice
 * model download prompt was hidden behind the first-run tutorial.
 *
 * The fix is mutual exclusion, not a z-index race: while any blocking dialog
 * is open the guide is not rendered at all, and it comes back untouched once
 * the dialog closes. Hiding the guide this way must never mark it done —
 * only the explicit close handler writes "done" to localStorage.
 */

export interface BlockingDialogState {
  agentConnectOpened: boolean;
  autoEditOpened: boolean;
  batchAutoEditShown: boolean;
  mobileConnectShown: boolean;
  colorWorkspaceOpened: boolean;
  directorConsoleModalOpened: boolean;
}

export function isBlockingDialogOpened(state: BlockingDialogState): boolean {
  return state.agentConnectOpened
    || state.autoEditOpened
    || state.batchAutoEditShown
    || state.mobileConnectShown
    || state.colorWorkspaceOpened
    || state.directorConsoleModalOpened;
}

export function isBeginnerGuideVisible(beginnerGuideOpened: boolean, blockingDialogOpened: boolean): boolean {
  return beginnerGuideOpened && !blockingDialogOpened;
}
