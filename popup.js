async function getCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

document.getElementById("toggleDark").addEventListener("click", async () => {
  const data = await chrome.storage.sync.get({ darkEnabled: true });
  const newState = !data.darkEnabled;
  await chrome.storage.sync.set({ darkEnabled: newState });

  const tab = await getCurrentTab();
  chrome.tabs.sendMessage(tab.id, {
    action: newState ? "enableDark" : "disableDark"
  });

  document.getElementById("status").innerText = 
    `Dark mode: ${newState ? "ON" : "OFF"}`;
});

document.getElementById("toggleWhitelist").addEventListener("click", async () => {
  const tab = await getCurrentTab();
  const hostname = new URL(tab.url).hostname;

  const data = await chrome.storage.sync.get({ whitelist: [] });
  let whitelist = data.whitelist;

  if (whitelist.includes(hostname)) {
    whitelist = whitelist.filter(h => h !== hostname);
    chrome.tabs.sendMessage(tab.id, { action: "enableDark" });
  } else {
    whitelist.push(hostname);
    chrome.tabs.sendMessage(tab.id, { action: "disableDark" });
  }

  await chrome.storage.sync.set({ whitelist });

  document.getElementById("status").innerText =
    `Whitelist for ${hostname}: ${whitelist.includes(hostname) ? "ON" : "OFF"}`;
});

// Initial status when popup opens
(async () => {
  const tab = await getCurrentTab();
  const hostname = new URL(tab.url).hostname;
  const { darkEnabled = true, whitelist = [] } = await chrome.storage.sync.get([
    "darkEnabled",
    "whitelist"
  ]);

  let text = `Dark mode: ${darkEnabled ? "ON" : "OFF"}`;
  text += `\nWhitelist for ${hostname}: ${whitelist.includes(hostname) ? "ON" : "OFF"}`;
  document.getElementById("status").innerText = text;
})();
