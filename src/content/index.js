// Styles are loaded via manifest.json

// Check if runs in top frame
if (window.self === window.top) {
  initTranslator();
}

function initTranslator() {
  let bubble = null;
  let tooltip = null;
  let selectedText = '';
  let abortController = null;

  // Icons
  const TRANSLATE_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/></svg>`;
  const OFFLINE_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#34A853" width="16" height="16"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>`;

  function createBubble() {
    const el = document.createElement('div');
    el.id = 'ai-translator-bubble';
    el.innerHTML = TRANSLATE_ICON;
    document.body.appendChild(el);
    
    el.addEventListener('mousedown', (e) => {
      e.preventDefault(); // Prevent selection loss
      e.stopPropagation();
      showTooltip();
    });
    
    return el;
  }

  // Supported languages
  const LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'ru', name: 'Russian' }
  ];

  function createTooltip() {
    const el = document.createElement('div');
    el.id = 'ai-translator-tooltip';
    
    // Generate Options
    const options = LANGUAGES.map(l => `<option value="${l.code}">${l.name}</option>`).join('');

    el.innerHTML = `
      <div class="translator-header">
        <select id="src-lang-select" class="lang-select">
           <option value="auto">Auto</option>
           ${options}
        </select>
        <span>→</span>
        <select id="target-lang-select" class="lang-select">
           ${options}
        </select>
      </div>
      <div class="translator-content" id="translator-output"></div>
      <div class="translator-footer">
        <button class="translator-btn" title="Offline Mode" style="cursor: default;">${OFFLINE_ICON}</button>
      </div>
    `;
    document.body.appendChild(el);
    
    // Add Event Listeners for re-translation
    el.querySelector('#src-lang-select').addEventListener('change', () => reTranslate());
    el.querySelector('#target-lang-select').addEventListener('change', () => reTranslate());

    return el;
  }
  
  function reTranslate() {
    const outputEl = document.getElementById('translator-output');
    
    // Save preference if target changed
    const targetSelect = document.getElementById('target-lang-select');
    if (targetSelect) {
        chrome.storage?.local?.set?.({ lastTargetLang: targetSelect.value });
    }

    if (outputEl && selectedText) {
        outputEl.textContent = 'Translating...';
        translateText(selectedText, outputEl, true);
    }
  }

  function handleSelection(e) {
    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (!bubble) bubble = createBubble();
    if (!tooltip) tooltip = createTooltip();

    if (text.length > 0 && text !== selectedText) {
      selectedText = text;
      // Position bubble near selection
      const range = selection.getRangeAt(0);
      const rects = range.getClientRects();
      
      if (rects.length > 0) {
        const lastRect = rects[rects.length - 1];
        bubble.style.left = `${lastRect.right + window.scrollX + 5}px`;
        bubble.style.top = `${lastRect.bottom + window.scrollY + 5}px`;
      } else {
        // Fallback
        const rect = range.getBoundingClientRect();
        bubble.style.left = `${rect.right + window.scrollX + 5}px`;
        bubble.style.top = `${rect.bottom + window.scrollY + 5}px`;
      }
      bubble.classList.add('visible');
      
      // Hide tooltip if showing
      tooltip.classList.remove('visible');
    } else if (text.length === 0) {
      // Hide everything if click elsewhere
      if (!e.target.closest('#ai-translator-tooltip') && !e.target.closest('#ai-translator-bubble')) {
        bubble.classList.remove('visible');
        tooltip.classList.remove('visible');
        selectedText = '';
      }
    }
  }

  document.addEventListener('mouseup', handleSelection);
  document.addEventListener('keyup', (e) => {
    if (e.key === 'Escape') {
      if (bubble) bubble.classList.remove('visible');
      if (tooltip) tooltip.classList.remove('visible');
    }
  });

  async function showTooltip() {
    if (!tooltip || !selectedText) return;

    // Position tooltip
    const bubbleRect = bubble.getBoundingClientRect();
    let left = bubbleRect.left + window.scrollX;
    let top = bubbleRect.bottom + window.scrollY + 10;

    // Boundary check
    const tooltipWidth = 334; // approx width (300px + padding + border)
    if (left + tooltipWidth > window.innerWidth) {
      left = window.innerWidth - tooltipWidth - 20;
    }
    left = Math.max(10, left); // Don't go off screen left

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
    tooltip.classList.add('visible');
    bubble.classList.remove('visible');

    // Start translation
    const outputEl = tooltip.querySelector('#translator-output');
    outputEl.textContent = '';
    outputEl.classList.add('streaming-text');
    
    await translateText(selectedText, outputEl);
    outputEl.classList.remove('streaming-text');
  }

  async function translateText(text, outputElement, isManual = false) {
    // Check API availability
    if (!('Translator' in self)) {
      outputElement.textContent = "Error: Chrome AI APIs not found. Please enable flags.";
      return;
    }

    try {
      const srcSelect = document.getElementById('src-lang-select');
      const targetSelect = document.getElementById('target-lang-select');
      
      let sourceLanguage = srcSelect.value;
      let targetLanguage = targetSelect.value;
      
      // Auto-detect if set to auto OR first run (not manual)
      if (sourceLanguage === 'auto' && !isManual) {
         try {
            // 1. Detect Language if auto
            let detector;
            if ('LanguageDetector' in self) {
                detector = await LanguageDetector.create();
            } else if ('translation' in self && 'createDetector' in self.translation) {
                detector = await self.translation.createDetector();
            }
            
            if (detector) {
               const results = await detector.detect(text);
               if (results.length > 0) {
                 sourceLanguage = results[0].detectedLanguage;
                 // Update dropdown if it exists in our options, else keep auto? 
                 // Actually better to keep 'auto' selected but maybe show detected?
                 // For now, let's try to set the value if it exists in options
                 const option = srcSelect.querySelector(`option[value="${sourceLanguage}"]`);
                 if (option) {
                    srcSelect.value = sourceLanguage;
                 }
               }
            }
         } catch (e) {
            console.warn("Detection failed, defaulting to en", e);
            sourceLanguage = 'en';
         }
      } else if (sourceLanguage === 'auto' && isManual) {
         // User selected "Auto", re-run detection
         return translateText(text, outputElement, false);
      }

      // Default target if not set (first run)
      if (!isManual) {
         // Try to load last used language from storage
         const storage = await chrome.storage?.local?.get?.(['lastTargetLang']);
         
         if (storage.lastTargetLang) {
             targetLanguage = storage.lastTargetLang;
         } else {
             const browserLang = chrome?.i18n?.getUILanguage?.() || navigator.language; 
             targetLanguage = browserLang.split('-')[0].toLowerCase();
         }
         
         // Update target select
          const option = targetSelect.querySelector(`option[value="${targetLanguage}"]`);
          if (option) {
             targetSelect.value = targetLanguage;
          } else {
             // If browser lang not in list, fallback to English or keep first option?
             // Let's fallback to 'en'
             targetSelect.value = 'en';
             targetLanguage = 'en';
          }
      }

      // 3. Pre-check: If text contains NO letters (e.g. only emojis, numbers, punctuation), skip translation
      const hasLetters = /\p{L}/u.test(text);
      if (!hasLetters) {
        outputElement.textContent = text;
        return;
      }

      // Normalize languages for comparison (e.g. "en-US" -> "en")
      const normalizeLang = (lang) => lang.split('-')[0].toLowerCase();
      
      if (normalizeLang(sourceLanguage) === normalizeLang(targetLanguage)) {
        outputElement.textContent = text;
        return;
      }
      
      const translator = await Translator.create({
        sourceLanguage,
        targetLanguage,
      });

      // --- Onion Model Processing ---
      const processor = new IOProcessor();
      processor.use(new EmojiMiddleware());
      // Add more middlewares here in future

      const context = {};
      const processedText = processor.process(text, context);
      console.log("[Translator] Processed Input:", processedText);

      const stream = await translator.translate(processedText);
      
      const FinalResult = processor.restore(stream, context);
      console.log("[Translator] Restored Output:", FinalResult);
      outputElement.textContent = FinalResult;

    } catch (err) {
      console.error("Translation/Detection failed:", err);
      outputElement.textContent = "Error: " + err.message;
    }
  }
}
