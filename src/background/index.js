// Background script

chrome.runtime.onInstalled.addListener(() => {
  console.log("Offline AI Translator Installed");
  
  // Initialize default settings
  chrome.storage.local.set({
    autoTranslate: false,
    offlineMode: true
  });
});

// Allow opening side panel on action click if we want that behavior essentially
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch((error) => console.error(error));
