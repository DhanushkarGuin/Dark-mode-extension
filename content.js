function enableDark() {
  if (document.getElementById("force-dark-style")) return; // already applied

  const css = `
    html, body {
      background: #121212 !important;
      color: #e0e0e0 !important;
    }
    img, video, iframe {
      filter: invert(1) hue-rotate(180deg) !important;
    }
    * {
      background-color: inherit !important;
      border-color: #555 !important;
    }
  `;

  const style = document.createElement("style");
  style.id = "force-dark-style";
  style.textContent = css;
  document.documentElement.appendChild(style);
}

function disableDark() {
  const style = document.getElementById("force-dark-style");
  if (style) style.remove();
}

(async function init() {
  const { darkEnabled = true, whitelist = [] } = await chrome.storage.sync.get([
    "darkEnabled",
    "whitelist"
  ]);

  const hostname = location.hostname;

  if (darkEnabled && !whitelist.includes(hostname)) {
    enableDark();
  } else {
    disableDark();
  }

  // Listen for toggle events from popup/background
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "enableDark") enableDark();
    if (msg.action === "disableDark") disableDark();
  });
})();
