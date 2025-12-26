document.addEventListener('DOMContentLoaded', () => {
  const inputEl = document.getElementById('input-text');
  const outputEl = document.getElementById('output-text');
  const translateBtn = document.getElementById('translate-btn');
  const historyList = document.getElementById('history-list');

  loadHistory();

  translateBtn.addEventListener('click', async () => {
    const text = inputEl.value.trim();
    if (!text) return;

    outputEl.textContent = 'Translating...';
    
    try {
      if (!('Translator' in self) || !('LanguageDetector' in self)) {
        outputEl.textContent = 'Error: AI API not found.';
        return;
      }

      // 1. Detect
      const detector = await self.translation.createDetector();
      const results = await detector.detect(text);
      const sourceLanguage = results.length > 0 ? results[0].detectedLanguage : 'en';

      // 2. Translate
      const translator = await Translator.create({
        sourceLanguage,
        targetLanguage: 'zh',
      });

      // --- Onion Model Processing ---
      const processor = new IOProcessor();
      processor.use(new EmojiMiddleware());
      const context = {};
      
      const processedText = processor.process(text, context);
      
      let translationResult = '';
      const stream = await translator.translate(processedText);
      
      const finalResult = processor.restore(stream, context);
      outputEl.textContent = finalResult;
      translationResult = finalResult;

      saveHistory(text, translationResult);
    } catch (e) {
      console.error(e);
      outputEl.textContent = 'Translation failed: ' + e.message;
    }
  });

  const immersiveBtn = document.getElementById('immersive-btn');
  if (immersiveBtn) {
    immersiveBtn.addEventListener('click', () => {
      // Placeholder for immersive translation
      chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          func: () => alert("Immersive Translation Mode started (Placeholder)")
        });
      });
    });
  }

  function saveHistory(src, dest) {
    chrome.storage.local.get(['history'], (result) => {
      const history = result.history || [];
      history.unshift({ src, dest, date: new Date().toISOString() });
      // Keep last 50
      if (history.length > 50) history.pop();
      chrome.storage.local.set({ history }, loadHistory);
    });
  }

  function loadHistory() {
    chrome.storage.local.get(['history'], (result) => {
      const history = result.history || [];
      historyList.innerHTML = '';
      history.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `
          <span class="history-src">${item.src}</span>
          <span>${item.dest}</span>
        `;
        li.addEventListener('click', () => {
          inputEl.value = item.src;
          outputEl.textContent = item.dest;
        });
        historyList.appendChild(li);
      });
    });
  }
});
