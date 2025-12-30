/**
 * Internationalization (i18n) System for Popup
 * Uses Chrome Translation API to automatically translate UI text
 */

// Source text (English) - All UI strings
const SOURCE_TEXTS = {
  // Header
  'header.title': 'Offline AI Translator',
  
  // Status Card
  'status.apiStatus': 'API Status:',
  'status.ready': 'Ready',
  'status.notAvailable': 'Not Available',
  'status.checking': 'Checking...',
  
  // Controls
  'controls.offlineMode': 'Force Offline Mode',
  
  // Model Management
  'models.title': 'Model Management',
  'models.loading': 'Loading models...',
  'models.empty': 'No models available',
  
  // Model Status
  'status.available': 'Available',
  'status.downloadable': 'Downloadable',
  'status.downloading': 'Downloading',
  'status.unavailable': 'Unavailable',
  'status.failed': 'Download Failed',
  
  // Actions
  'action.download': 'Download Model',
  'action.delete': 'Delete Model',
  'action.cancel': 'Cancel Download',
  'action.notSupported': 'Not Supported',
  'action.retry': 'Retry Download',
  
  // Progress
  'progress.preparing': 'Preparing download...',
  'progress.downloading': 'Downloading model...',
  'progress.processing': 'Processing model...',
  'progress.almostReady': 'Almost ready...',
  'progress.finalizing': 'Finalizing...',
  
  // Storage
  'storage.used': 'used by',
  'storage.models': 'models',
  'storage.model': 'model',
  'storage.calculating': 'Calculating...',
  'storage.managedByChrome': 'Storage managed by Chrome',
  
  // Language Names
  'lang.english': 'English',
  'lang.chinese': 'Chinese',
  'lang.japanese': 'Japanese',
  'lang.korean': 'Korean',
  'lang.spanish': 'Spanish',
  'lang.french': 'French',
  'lang.german': 'German',
  'lang.russian': 'Russian',
  
  // Settings
  'settings.language': 'Interface Language:',
  'settings.uiLanguage': 'UI Language',
  
  // Notifications
  'notify.downloadSuccess': 'model downloaded successfully!',
  'notify.downloadFailed': 'Download failed:',
  'notify.downloadCancelled': 'Download cancelled',
  'notify.deleteSuccess': 'Model reference removed. Browser will manage cleanup.',
  'notify.deleteFailed': 'Error:',
  
  // Confirmations
  'confirm.delete.title': 'Are you sure you want to delete this translation model?',
  'confirm.delete.message': 'This will remove the {source} → {target} model from your device and free up storage space.',
  
  // Errors
  'error.apiNotFound': 'Translator API Not Found',
  'error.enableFlags': 'Please enable Chrome AI flags:',
  'error.insufficientResources': 'Device may have insufficient power or disk space',
  
  // Footer
  'footer.poweredBy': 'Powered by Chrome Built-in AI',
  'footer.privacyNote': 'All translation happens on your device',
  
  // Tooltips
  'tooltip.unavailable': 'Device may have insufficient power or disk space'
};

// Supported languages configuration
const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' }
];

// i18n System State
const i18nState = {
  currentLanguage: 'en',
  translations: {
    'en': SOURCE_TEXTS // English is always available
  },
  translators: new Map(), // Cache translator instances
  isInitialized: false,
  translationPromises: new Map() // Prevent duplicate translations
};

/**
 * Initialize i18n system
 */
async function initI18n() {
  if (i18nState.isInitialized) return;
  
  // Load saved language preference
  const result = await chrome.storage.local.get(['uiLanguage']);
  let targetLanguage = result.uiLanguage;
  
  // If no saved preference, detect system language
  if (!targetLanguage) {
    const systemLang = chrome.i18n.getUILanguage().split('-')[0].toLowerCase();
    targetLanguage = SUPPORTED_LANGUAGES.find(l => l.code === systemLang)?.code || 'en';
  }
  
  i18nState.currentLanguage = targetLanguage;
  i18nState.isInitialized = true;
  
  // If not English, translate UI
  if (targetLanguage !== 'en') {
    await loadTranslations(targetLanguage);
  }
  
  console.log(`[i18n] Initialized with language: ${targetLanguage}`);
}

/**
 * Load translations for a specific language
 * @param {string} targetLang - Target language code
 */
async function loadTranslations(targetLang) {
  if (targetLang === 'en') {
    // English is the source, no translation needed
    return;
  }
  
  // Check if already translated
  if (i18nState.translations[targetLang]) {
    console.log(`[i18n] Translations for ${targetLang} already loaded`);
    return;
  }
  
  // Check if translation is in progress
  if (i18nState.translationPromises.has(targetLang)) {
    return i18nState.translationPromises.get(targetLang);
  }
  
  console.log(`[i18n] Loading translations for ${targetLang}...`);
  
  const translationPromise = (async () => {
    try {
      // Check if Translation API is available
      if (!('Translator' in self)) {
        console.warn('[i18n] Translator API not available, using English');
        i18nState.translations[targetLang] = SOURCE_TEXTS;
        return;
      }
      
      // Check if target language is available
      const availability = await Translator.availability({
        sourceLanguage: 'en',
        targetLanguage: targetLang
      });
      
      if (availability === 'unavailable') {
        console.warn(`[i18n] Translation to ${targetLang} unavailable, using English`);
        i18nState.translations[targetLang] = SOURCE_TEXTS;
        return;
      }
      
      // Create translator
      let translator = i18nState.translators.get(`en-${targetLang}`);
      if (!translator) {
        translator = await Translator.create({
          sourceLanguage: 'en',
          targetLanguage: targetLang
        });
        i18nState.translators.set(`en-${targetLang}`, translator);
      }
      
      // Start with manual translations if available (from i18n-patch.js)
      const translations = {};
      if (window.MANUAL_TRANSLATIONS && window.MANUAL_TRANSLATIONS[targetLang]) {
        Object.assign(translations, window.MANUAL_TRANSLATIONS[targetLang]);
        console.log(`[i18n] Loaded ${Object.keys(translations).length} manual translations for ${targetLang}`);
      }
      
      // Get entries that need API translation (not already in manual translations)
      const entries = Object.entries(SOURCE_TEXTS);
      const keysToTranslate = entries.filter(([key]) => !translations[key]);
      
      console.log(`[i18n] Need to translate ${keysToTranslate.length} keys via API`);
      
      // Batch translate remaining keys to improve performance
      const batchSize = 10;
      for (let i = 0; i < keysToTranslate.length; i += batchSize) {
        const batch = keysToTranslate.slice(i, i + batchSize);
        
        await Promise.all(
          batch.map(async ([key, text]) => {
            try {
              const translated = await translator.translate(text);
              translations[key] = translated;
            } catch (error) {
              console.warn(`[i18n] Failed to translate ${key}:`, error);
              translations[key] = text; // Fallback to English
            }
          })
        );
        
        // Small delay to avoid overwhelming the API
        if (i + batchSize < keysToTranslate.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      i18nState.translations[targetLang] = translations;
      console.log(`[i18n] Translations for ${targetLang} loaded successfully`);
      
      // Cache translations in storage for faster future loads
      await chrome.storage.local.set({
        [`translations_${targetLang}`]: {
          data: translations,
          timestamp: Date.now()
        }
      });
      
    } catch (error) {
      console.error(`[i18n] Error loading translations for ${targetLang}:`, error);
      i18nState.translations[targetLang] = SOURCE_TEXTS; // Fallback to English
    }
  })();
  
  i18nState.translationPromises.set(targetLang, translationPromise);
  await translationPromise;
  i18nState.translationPromises.delete(targetLang);
}

/**
 * Get translated text for a key
 * @param {string} key - Translation key
 * @param {object} params - Parameters for interpolation
 * @returns {string} Translated text
 */
function t(key, params = {}) {
  const lang = i18nState.currentLanguage;
  const translations = i18nState.translations[lang] || SOURCE_TEXTS;
  let text = translations[key] || SOURCE_TEXTS[key] || key;
  
  // Simple parameter interpolation
  Object.keys(params).forEach(param => {
    text = text.replace(`{${param}}`, params[param]);
  });
  
  return text;
}

/**
 * Set current language and reload translations
 * @param {string} langCode - Language code
 */
async function setLanguage(langCode) {
  if (!SUPPORTED_LANGUAGES.find(l => l.code === langCode)) {
    console.warn(`[i18n] Unsupported language: ${langCode}`);
    return;
  }
  
  if (langCode === i18nState.currentLanguage) {
    console.log(`[i18n] Already using language: ${langCode}`);
    return; // Already set
  }
  
  console.log(`[i18n] Switching language from ${i18nState.currentLanguage} to ${langCode}`);
  
  // Update current language BEFORE loading translations
  // This ensures t() uses the new language immediately
  i18nState.currentLanguage = langCode;
  
  // Load translations if needed (for non-English languages)
  if (langCode !== 'en') {
    if (!i18nState.translations[langCode]) {
      console.log(`[i18n] Loading translations for ${langCode}...`);
      await loadTranslations(langCode);
    } else {
      console.log(`[i18n] Using cached translations for ${langCode}`);
    }
    
    // Verify translations are actually loaded
    if (!i18nState.translations[langCode]) {
      console.warn(`[i18n] Failed to load translations for ${langCode}, using English`);
      i18nState.translations[langCode] = SOURCE_TEXTS;
    }
  }
  
  // Save preference
  await chrome.storage.local.set({ uiLanguage: langCode });
  
  console.log(`[i18n] Language switched to ${langCode} successfully`);
}

/**
 * Get current language
 * @returns {string} Current language code
 */
function getCurrentLanguage() {
  return i18nState.currentLanguage;
}

/**
 * Get all supported languages
 * @returns {Array} Array of language objects
 */
function getSupportedLanguages() {
  return SUPPORTED_LANGUAGES;
}

/**
 * Try to load cached translations from storage
 * @param {string} langCode - Language code
 * @returns {boolean} Whether cached translations were loaded
 */
async function loadCachedTranslations(langCode) {
  if (langCode === 'en') return true;
  
  try {
    const result = await chrome.storage.local.get([`translations_${langCode}`]);
    const cached = result[`translations_${langCode}`];
    
    if (cached && cached.data) {
      // Check if cache is not too old (7 days)
      const maxAge = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - cached.timestamp < maxAge) {
        i18nState.translations[langCode] = cached.data;
        console.log(`[i18n] Loaded cached translations for ${langCode}`);
        return true;
      }
    }
  } catch (error) {
    console.warn('[i18n] Failed to load cached translations:', error);
  }
  
  return false;
}

/**
 * Preload translations for a language (async, non-blocking)
 * @param {string} langCode - Language code
 */
function preloadLanguage(langCode) {
  if (langCode === 'en' || i18nState.translations[langCode]) {
    return;
  }
  
  // Try cache first
  loadCachedTranslations(langCode).then(success => {
    if (!success) {
      // Load from API in background
      loadTranslations(langCode).catch(err => {
        console.warn(`[i18n] Failed to preload ${langCode}:`, err);
      });
    }
  });
}

/**
 * Get translation progress (for loading indicators)
 * @param {string} langCode - Language code
 * @returns {string} 'complete' | 'loading' | 'none'
 */
function getTranslationStatus(langCode) {
  if (langCode === 'en') return 'complete';
  if (i18nState.translations[langCode]) return 'complete';
  if (i18nState.translationPromises.has(langCode)) return 'loading';
  return 'none';
}

// Export i18n functions
window.i18n = {
  init: initI18n,
  t,
  setLanguage,
  getCurrentLanguage,
  getSupportedLanguages,
  preloadLanguage,
  getTranslationStatus
};