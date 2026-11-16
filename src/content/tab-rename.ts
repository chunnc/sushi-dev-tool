// Content script: applies the custom tab title (if any) and keeps it applied
// when the page rewrites document.title (common in SPAs).

if (window.top === window) {
  let customTitle: string | null = null;
  let originalTitle = "";
  let titleObserver: MutationObserver | null = null;

  const applyTitle = () => {
    if (customTitle !== null && document.title !== customTitle) {
      document.title = customTitle;
    }
  };

  const observeTitle = () => {
    const head = document.head || document.documentElement;
    if (!head) return;
    titleObserver?.disconnect();
    titleObserver = new MutationObserver(() => {
      if (customTitle === null) {
        // Track the page's own title so a reset can restore it.
        originalTitle = document.title;
        return;
      }
      applyTitle();
    });
    titleObserver.observe(head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  };

  const setCustomTitle = (title: string | null) => {
    if (title === null) {
      customTitle = null;
      if (originalTitle) document.title = originalTitle;
    } else {
      if (customTitle === null) originalTitle = document.title;
      customTitle = title;
      applyTitle();
    }
  };

  const init = () => {
    observeTitle();
    chrome.runtime.sendMessage({ type: "SUSHI_GET_TITLE" }, (response) => {
      if (chrome.runtime.lastError) return;
      if (response?.title) setCustomTitle(response.title);
    });
  };

  // <head> may not exist yet at document_start; wait for it.
  if (document.head) {
    init();
  } else {
    const waitForHead = new MutationObserver(() => {
      if (document.head) {
        waitForHead.disconnect();
        init();
      }
    });
    waitForHead.observe(document.documentElement, { childList: true });
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type !== "SUSHI_RENAME_PROMPT") return false;

    const input = window.prompt(
      "Rename tab (leave empty to restore the original title):",
      customTitle ?? document.title,
    );
    if (input === null) {
      sendResponse({ cancelled: true });
      return false;
    }

    const title = input.trim();
    chrome.runtime.sendMessage({ type: "SUSHI_SET_TITLE", title }, () => {
      void chrome.runtime.lastError;
    });
    setCustomTitle(title || null);
    sendResponse({ ok: true });
    return false;
  });
}
