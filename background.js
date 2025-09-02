chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.set({ darkEnabled: true, whitelist: [] });
  console.log("Force Dark Mode installed with default ON for all non-whitelisted sites.");
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && /^http/.test(tab.url)) {
    const { darkEnabled = true, whitelist = [] } = await chrome.storage.sync.get([
      "darkEnabled",
      "whitelist"
    ]);

    const hostname = new URL(tab.url).hostname;

    if (darkEnabled && !whitelist.includes(hostname)) {
      chrome.scripting.executeScript({
        target: { tabId },
        files: ["content.js"]
      });
    }
  }
});
