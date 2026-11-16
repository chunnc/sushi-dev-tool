// Background service worker: owns the "Rename tab" context menu and the
// per-tab custom titles. Titles live in chrome.storage.session keyed by tabId,
// so they survive reloads but are dropped when the tab is closed (or the
// browser restarts).

const MENU_ID = "sushi-rename-tab";
const STORAGE_KEY = "tabTitles";

type TabTitles = Record<string, string>;

async function readTitles(): Promise<TabTitles> {
  const result = await chrome.storage.session.get(STORAGE_KEY);
  return (result[STORAGE_KEY] as TabTitles | undefined) ?? {};
}

async function writeTitles(titles: TabTitles): Promise<void> {
  await chrome.storage.session.set({ [STORAGE_KEY]: titles });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: "Sushi: Rename tab",
      contexts: ["page", "frame"],
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || tab?.id === undefined) return;
  // Only the top frame runs the content script's listener.
  chrome.tabs.sendMessage(
    tab.id,
    { type: "SUSHI_RENAME_PROMPT" },
    { frameId: 0 },
    () => {
      // Swallow "no receiver" errors on pages we cannot inject into.
      void chrome.runtime.lastError;
    },
  );
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender.tab?.id;
  if (tabId === undefined || !message) return false;

  if (message.type === "SUSHI_GET_TITLE") {
    readTitles().then((titles) =>
      sendResponse({ title: titles[tabId] ?? null }),
    );
    return true; // async response
  }

  if (message.type === "SUSHI_SET_TITLE") {
    const title = typeof message.title === "string" ? message.title.trim() : "";
    readTitles()
      .then((titles) => {
        if (title) {
          titles[tabId] = title;
        } else {
          delete titles[tabId];
        }
        return writeTitles(titles);
      })
      .then(() => sendResponse({ ok: true }));
    return true; // async response
  }

  return false;
});

chrome.tabs.onRemoved.addListener((tabId) => {
  readTitles().then((titles) => {
    if (String(tabId) in titles) {
      delete titles[tabId];
      return writeTitles(titles);
    }
  });
});
