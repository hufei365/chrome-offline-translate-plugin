// Common language pairs for model management
const LANGUAGE_PAIRS = [
  { source: 'en', target: 'zh', sourceName: 'English', targetName: 'Chinese' },
  { source: 'en', target: 'ja', sourceName: 'English', targetName: 'Japanese' },
  { source: 'en', target: 'ko', sourceName: 'English', targetName: 'Korean' },
  { source: 'en', target: 'es', sourceName: 'English', targetName: 'Spanish' },
  { source: 'en', target: 'fr', sourceName: 'English', targetName: 'French' },
  { source: 'en', target: 'de', sourceName: 'English', targetName: 'German' },
  { source: 'en', target: 'ru', sourceName: 'English', targetName: 'Russian' },
  { source: 'zh', target: 'en', sourceName: 'Chinese', targetName: 'English' },
  { source: 'ja', target: 'en', sourceName: 'Japanese', targetName: 'English' },
  { source: 'ko', target: 'en', sourceName: 'Korean', targetName: 'English' },
  { source: 'es', target: 'en', sourceName: 'Spanish', targetName: 'English' },
  { source: 'fr', target: 'en', sourceName: 'French', targetName: 'English' },
  { source: 'de', target: 'en', sourceName: 'German', targetName: 'English' },
  { source: 'ru', target: 'en', sourceName: 'Russian', targetName: 'English' },
  { source: 'zh', target: 'ja', sourceName: 'Chinese', targetName: 'Japanese' },
  { source: 'ja', target: 'zh', sourceName: 'Japanese', targetName: 'Chinese' },
];

// Global state for tracking downloads and translators
const state = {
  translators: new Map(), // key: 'source-target', value: translator instance
  downloadProgress: new Map(), // key: 'source-target', value: { percent, status }
  downloadControllers: new Map(), // key: 'source-target', value: abort controller
};

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize i18n system first
  await i18n.init();
  
  // Setup language selector
  setupLanguageSelector();
  
  // Apply initial translations
  applyTranslations();
  
  const apiStatusEl = document.getElementById('api-status');
  const modelListEl = document.getElementById('model-list');
  const storageInfoEl = document.getElementById('storage-info');
  const storageTextEl = document.getElementById('storage-text');
  
  // Check API Availability
  if (!('Translator' in self)) {
    apiStatusEl.textContent = i18n.t('status.notAvailable');
    apiStatusEl.style.color = "red";
    modelListEl.innerHTML = `
      <div class="empty-state">
        <div style="color: #c5221f; margin-bottom: 8px;">⚠️ ${i18n.t('error.apiNotFound')}</div>
        <div style="font-size: 12px;">
          ${i18n.t('error.enableFlags')}<br>
          chrome://flags/#translation-api<br>
          chrome://flags/#optimization-guide-on-device-model
        </div>
      </div>
    `;
    return;
  }

  apiStatusEl.textContent = i18n.t('status.ready');
  apiStatusEl.style.color = "#137333";

  // Load offline mode preference
  chrome.storage.local.get(['offlineMode'], (result) => {
    const offlineToggle = document.getElementById('offline-mode');
    if (result.offlineMode !== undefined) {
      offlineToggle.checked = result.offlineMode;
    }
  });

  // Save offline mode preference
  document.getElementById('offline-mode').addEventListener('change', (e) => {
    chrome.storage.local.set({ offlineMode: e.target.checked });
  });

  // Initialize model list
  await loadModelList();
  
  // Update storage info periodically
  updateStorageInfo();
  
  // Event delegation for model actions
  setupEventDelegation();
});

/**
 * Setup language selector dropdown
 */
function setupLanguageSelector() {
  const selector = document.getElementById('ui-language');
  if (!selector) return;
  
  const languages = i18n.getSupportedLanguages();
  const currentLang = i18n.getCurrentLanguage();
  
  // Populate options
  selector.innerHTML = languages.map(lang => 
    `<option value="${lang.code}" ${lang.code === currentLang ? 'selected' : ''}>
      ${lang.nativeName}
    </option>`
  ).join('');
  
  // Handle language change
  selector.addEventListener('change', async (e) => {
    const newLang = e.target.value;
    
    console.log(`[UI] User selected language: ${newLang}`);
    
    // Show loading state
    selector.disabled = true;
    
    // Set language and wait for translations to load
    await i18n.setLanguage(newLang);
    
    // Small delay to ensure translations are fully loaded
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Reload entire UI with new language
    await reloadUIWithNewLanguage();
    
    selector.disabled = false;
    
    console.log('[UI] Language switch complete');
  });
}

/**
 * Apply translations to all elements with data-i18n attribute
 */
function applyTranslations() {
  const elements = document.querySelectorAll('[data-i18n]');
  elements.forEach(el => {
    const key = el.dataset.i18n;
    el.textContent = i18n.t(key);
  });
}

/**
 * Reload UI after language change
 */
async function reloadUIWithNewLanguage() {
  console.log('[i18n] Reloading UI with new language...');
  
  // Re-apply translations to all static elements with data-i18n
  applyTranslations();
  
  // Update API status text (dynamic content)
  const apiStatusEl = document.getElementById('api-status');
  if (apiStatusEl) {
    if (!('Translator' in self)) {
      apiStatusEl.textContent = i18n.t('status.notAvailable');
      apiStatusEl.style.color = "red";
    } else {
      apiStatusEl.textContent = i18n.t('status.ready');
      apiStatusEl.style.color = "#137333";
    }
  }
  
  // Save current download progress before reloading
  const savedProgress = new Map(state.downloadProgress);
  
  // Clear and reload model list with new language
  const modelListEl = document.getElementById('model-list');
  if (modelListEl) {
    modelListEl.innerHTML = `
      <div class="empty-state">
        <div class="loading-spinner"></div>
        <div style="margin-top: 8px;">${i18n.t('models.loading')}</div>
      </div>
    `;
  }
  
  // Reload model list (this will regenerate all buttons with new language)
  await loadModelList();
  
  // Restore download progress and update progress text with new language
  savedProgress.forEach((progress, pairKey) => {
    if (progress.status === 'downloading') {
      const progressTextEl = document.getElementById(`progress-text-${pairKey}`);
      if (progressTextEl && progress.percent !== undefined) {
        const percent = progress.percent;
        if (percent < 30) {
          progressTextEl.textContent = i18n.t('progress.downloading');
        } else if (percent < 70) {
          progressTextEl.textContent = i18n.t('progress.processing');
        } else if (percent < 100) {
          progressTextEl.textContent = i18n.t('progress.almostReady');
        } else {
          progressTextEl.textContent = i18n.t('progress.finalizing');
        }
      }
    }
  });
  
  // Update storage info text
  updateStorageInfo();
  
  console.log('[i18n] UI reloaded successfully');
}

function setupEventDelegation() {
  const modelListEl = document.getElementById('model-list');
  
  if (!modelListEl) return;
  
  // Event delegation for all button clicks in model list
  modelListEl.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-action]');
    if (!button) return;
    
    const action = button.dataset.action;
    const pairKey = button.dataset.pairKey;
    
    switch(action) {
      case 'download':
        downloadModel(
          pairKey,
          button.dataset.source,
          button.dataset.target,
          button.dataset.sourceName,
          button.dataset.targetName
        );
        break;
        
      case 'delete':
        deleteModel(
          pairKey,
          button.dataset.source,
          button.dataset.target
        );
        break;
        
      case 'cancel':
        cancelDownload(pairKey);
        break;
        
      default:
        console.warn(`Unknown action: ${action}`);
    }
  });
}

/**
 * Get translated language name
 * @param {string} langCode - Language code
 * @returns {string} Translated language name
 */
function getLanguageName(langCode) {
  const langMap = {
    'en': 'english',
    'zh': 'chinese',
    'ja': 'japanese',
    'ko': 'korean',
    'es': 'spanish',
    'fr': 'french',
    'de': 'german',
    'ru': 'russian'
  };
  
  const key = langMap[langCode] || 'english';
  return i18n.t(`lang.${key}`);
}

async function loadModelList() {
  const modelListEl = document.getElementById('model-list');
  modelListEl.innerHTML = '';

  // Translate language pair names
  const translatedPairs = LANGUAGE_PAIRS.map(pair => ({
    ...pair,
    sourceName: getLanguageName(pair.source),
    targetName: getLanguageName(pair.target)
  }));

  // Check status for each language pair
  for (const pair of translatedPairs) {
    const pairKey = `${pair.source}-${pair.target}`;
    const modelItem = createModelItem(pair, pairKey);
    modelListEl.appendChild(modelItem);
    
    // Check availability asynchronously
    checkModelAvailability(pair, pairKey);
  }
}

function createModelItem(pair, pairKey) {
  const div = document.createElement('div');
  div.className = 'model-item';
  div.id = `model-${pairKey}`;
  
  div.innerHTML = `
    <div class="model-header">
      <div class="model-languages">
        ${pair.sourceName} <span class="model-arrow">→</span> ${pair.targetName}
      </div>
      <div class="model-status" id="status-${pairKey}">
        <div class="loading-spinner"></div>
      </div>
    </div>
    <div class="model-actions" id="actions-${pairKey}" style="display: none;">
    </div>
    <div class="progress-container" id="progress-${pairKey}" style="display: none;">
      <div class="progress-bar-wrapper">
        <div class="progress-bar-fill" id="progress-bar-${pairKey}" style="width: 0%"></div>
      </div>
      <div class="progress-text">
        <span id="progress-text-${pairKey}">${i18n.t('progress.preparing')}</span>
        <span id="progress-percent-${pairKey}">0%</span>
      </div>
    </div>
  `;
  
  return div;
}

async function checkModelAvailability(pair, pairKey) {
  const statusEl = document.getElementById(`status-${pairKey}`);
  const actionsEl = document.getElementById(`actions-${pairKey}`);
  
  try {
    /**
     * Chrome Translation API Status Values:
     * - "available": Model is ready to use immediately (already downloaded)
     * - "downloadable": Model needs to be downloaded before use
     * - "downloading": Model download is currently in progress
     * - "unavailable": Device or session options not supported (low power/disk space)
     */
    const capabilities = await Translator.availability({
      sourceLanguage: pair.source,
      targetLanguage: pair.target,
    });
    
    console.log(`[Model Status] ${pairKey}: ${capabilities}`);
    
    updateModelStatus(pairKey, capabilities, pair);
    
  } catch (error) {
    console.error(`Error checking ${pairKey}:`, error);
    statusEl.innerHTML = `
      <span class="status-badge status-unavailable">Error</span>
    `;
    actionsEl.style.display = 'none';
  }
}

function updateModelStatus(pairKey, status, pair) {
  const statusEl = document.getElementById(`status-${pairKey}`);
  const actionsEl = document.getElementById(`actions-${pairKey}`);
  
  actionsEl.style.display = 'flex';
  
  if (status === 'available') {
    // Model is ready to use (already downloaded)
    statusEl.innerHTML = `
      <span class="status-badge status-ready">✓ ${i18n.t('status.available')}</span>
    `;
    actionsEl.innerHTML = `
      <button class="btn btn-danger" 
              data-action="delete" 
              data-pair-key="${pairKey}" 
              data-source="${pair.source}" 
              data-target="${pair.target}">
        ${i18n.t('action.delete')}
      </button>
    `;
  } else if (status === 'downloadable') {
    // Model needs to be downloaded
    statusEl.innerHTML = `
      <span class="status-badge status-downloadable">⬇ ${i18n.t('status.downloadable')}</span>
    `;
    actionsEl.innerHTML = `
      <button class="btn btn-primary" 
              data-action="download" 
              data-pair-key="${pairKey}" 
              data-source="${pair.source}" 
              data-target="${pair.target}" 
              data-source-name="${pair.sourceName}" 
              data-target-name="${pair.targetName}">
        ${i18n.t('action.download')}
      </button>
    `;
  } else if (status === 'downloading') {
    // Model is currently downloading
    statusEl.innerHTML = `
      <span class="status-badge status-downloading">
        <span class="loading-spinner"></span> ${i18n.t('status.downloading')}
      </span>
    `;
    actionsEl.innerHTML = `
      <button class="btn btn-secondary" 
              data-action="cancel" 
              data-pair-key="${pairKey}">
        ${i18n.t('action.cancel')}
      </button>
    `;
    // Show progress bar if downloading
    const progressEl = document.getElementById(`progress-${pairKey}`);
    if (progressEl) {
      progressEl.style.display = 'block';
    }
  } else if (status === 'unavailable') {
    // Device or session not supported
    statusEl.innerHTML = `
      <span class="status-badge status-unavailable">✗ ${i18n.t('status.unavailable')}</span>
    `;
    actionsEl.innerHTML = `
      <button class="btn btn-secondary" disabled title="${i18n.t('tooltip.unavailable')}">
        ${i18n.t('action.notSupported')}
      </button>
    `;
  } else {
    // Unknown status - defensive programming
    console.warn(`Unknown status for ${pairKey}: ${status}`);
    statusEl.innerHTML = `
      <span class="status-badge status-unavailable">Unknown</span>
    `;
    actionsEl.innerHTML = `
      <button class="btn btn-secondary" disabled>
        Unknown Status
      </button>
    `;
  }
}

async function downloadModel(pairKey, sourceLanguage, targetLanguage, sourceName, targetName) {
  const statusEl = document.getElementById(`status-${pairKey}`);
  const actionsEl = document.getElementById(`actions-${pairKey}`);
  const progressEl = document.getElementById(`progress-${pairKey}`);
  const progressBar = document.getElementById(`progress-bar-${pairKey}`);
  const progressText = document.getElementById(`progress-text-${pairKey}`);
  const progressPercent = document.getElementById(`progress-percent-${pairKey}`);
  
  // Update UI to show downloading state
  statusEl.innerHTML = `
    <span class="status-badge status-downloading">
      <span class="loading-spinner"></span> ${i18n.t('status.downloading')}
    </span>
  `;
  
  actionsEl.innerHTML = `
    <button class="btn btn-secondary" 
            data-action="cancel" 
            data-pair-key="${pairKey}">
      ${i18n.t('action.cancel')}
    </button>
  `;
  
  progressEl.style.display = 'block';
  
  try {
    let downloadStarted = false;
    const abortController = new AbortController();
    state.downloadControllers.set(pairKey, abortController);
    
    const translator = await Translator.create({
      sourceLanguage,
      targetLanguage,
      signal: abortController.signal,
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          downloadStarted = true;
          const percent = Math.round(e.loaded * 100);
          
          progressBar.style.width = `${percent}%`;
          progressPercent.textContent = `${percent}%`;
          
          if (percent < 30) {
            progressText.textContent = i18n.t('progress.downloading');
          } else if (percent < 70) {
            progressText.textContent = i18n.t('progress.processing');
          } else if (percent < 100) {
            progressText.textContent = i18n.t('progress.almostReady');
          } else {
            progressText.textContent = i18n.t('progress.finalizing');
          }
          
          state.downloadProgress.set(pairKey, { percent, status: 'downloading' });
        });
      },
    });
    
    // Download completed successfully
    state.translators.set(pairKey, translator);
    state.downloadProgress.delete(pairKey);
    state.downloadControllers.delete(pairKey);
    
    // Update UI to available state
    statusEl.innerHTML = `
      <span class="status-badge status-ready">✓ ${i18n.t('status.available')}</span>
    `;
    actionsEl.innerHTML = `
      <button class="btn btn-danger" 
              data-action="delete" 
              data-pair-key="${pairKey}" 
              data-source="${sourceLanguage}" 
              data-target="${targetLanguage}">
        ${i18n.t('action.delete')}
      </button>
    `;
    progressEl.style.display = 'none';
    
    // Update storage info
    updateStorageInfo();
    
    // Show success notification
    showNotification(`${sourceName} → ${targetName} ${i18n.t('notify.downloadSuccess')}`, 'success');
    
  } catch (error) {
    console.error(`Download failed for ${pairKey}:`, error);
    
    state.downloadProgress.delete(pairKey);
    state.downloadControllers.delete(pairKey);
    
    if (error.name === 'AbortError') {
      // Download was cancelled
      statusEl.innerHTML = `
        <span class="status-badge status-downloadable">⬇ ${i18n.t('status.downloadable')}</span>
      `;
      actionsEl.innerHTML = `
        <button class="btn btn-primary" 
                data-action="download" 
                data-pair-key="${pairKey}" 
                data-source="${sourceLanguage}" 
                data-target="${targetLanguage}" 
                data-source-name="${sourceName}" 
                data-target-name="${targetName}">
          ${i18n.t('action.download')}
        </button>
      `;
      progressEl.style.display = 'none';
      showNotification(i18n.t('notify.downloadCancelled'), 'info');
    } else {
      // Download failed
      statusEl.innerHTML = `
        <span class="status-badge status-unavailable">${i18n.t('status.failed')}</span>
      `;
      actionsEl.innerHTML = `
        <button class="btn btn-primary" 
                data-action="download" 
                data-pair-key="${pairKey}" 
                data-source="${sourceLanguage}" 
                data-target="${targetLanguage}" 
                data-source-name="${sourceName}" 
                data-target-name="${targetName}">
          ${i18n.t('action.retry')}
        </button>
      `;
      progressEl.style.display = 'none';
      showNotification(`${i18n.t('notify.downloadFailed')} ${error.message}`, 'error');
    }
  }
}

function cancelDownload(pairKey) {
  const controller = state.downloadControllers.get(pairKey);
  if (controller) {
    controller.abort();
  }
}

async function deleteModel(pairKey, sourceLanguage, targetLanguage) {
  const statusEl = document.getElementById(`status-${pairKey}`);
  const actionsEl = document.getElementById(`actions-${pairKey}`);
  
  // Confirm deletion
  const confirmMessage = `${i18n.t('confirm.delete.title')}\n\n${i18n.t('confirm.delete.message', {source: sourceLanguage, target: targetLanguage})}`;
  const confirmed = confirm(confirmMessage);
  
  if (!confirmed) {
    return;
  }
  
  try {
    // Destroy the translator instance if it exists
    const translator = state.translators.get(pairKey);
    if (translator && typeof translator.destroy === 'function') {
      await translator.destroy();
    }
    state.translators.delete(pairKey);
    
    // Note: The Chrome Translator API doesn't provide explicit model deletion
    // The model is managed by the browser and will be garbage collected
    // We can only release our reference to the translator
    
    // Update UI back to downloadable state
    statusEl.innerHTML = `
      <span class="status-badge status-downloadable">⬇ ${i18n.t('status.downloadable')}</span>
    `;
    actionsEl.innerHTML = `
      <button class="btn btn-primary" 
              data-action="download" 
              data-pair-key="${pairKey}" 
              data-source="${sourceLanguage}" 
              data-target="${targetLanguage}">
        ${i18n.t('action.download')}
      </button>
    `;
    
    // Re-check availability to get accurate status
    const pair = LANGUAGE_PAIRS.find(p => `${p.source}-${p.target}` === pairKey);
    if (pair) {
      setTimeout(() => checkModelAvailability(pair, pairKey), 500);
    }
    
    // Update storage info
    updateStorageInfo();
    
    showNotification(i18n.t('notify.deleteSuccess'), 'info');
    
  } catch (error) {
    console.error(`Error deleting model ${pairKey}:`, error);
    showNotification(`${i18n.t('notify.deleteFailed')} ${error.message}`, 'error');
  }
}

function updateStorageInfo() {
  const storageInfoEl = document.getElementById('storage-info');
  const storageTextEl = document.getElementById('storage-text');
  
  // Estimate storage based on downloaded models
  const downloadedCount = state.translators.size;
  
  // Each language model is approximately 50-100MB
  // This is an estimate since the API doesn't provide exact sizes
  const estimatedMBPerModel = 75;
  const totalEstimatedMB = downloadedCount * estimatedMBPerModel;
  
  if (downloadedCount > 0) {
    storageInfoEl.style.display = 'flex';
    
    const modelText = downloadedCount === 1 ? i18n.t('storage.model') : i18n.t('storage.models');
    
    if (totalEstimatedMB < 1024) {
      storageTextEl.textContent = `~${totalEstimatedMB} MB ${i18n.t('storage.used')} ${downloadedCount} ${modelText}`;
    } else {
      const gb = (totalEstimatedMB / 1024).toFixed(1);
      storageTextEl.textContent = `~${gb} GB ${i18n.t('storage.used')} ${downloadedCount} ${modelText}`;
    }
  } else {
    // Check if any model is actually ready (already downloaded before)
    chrome.storage.local.get(['modelsInfo'], (result) => {
      if (result.modelsInfo && result.modelsInfo.downloadedModels > 0) {
        storageInfoEl.style.display = 'flex';
        storageTextEl.textContent = i18n.t('storage.managedByChrome');
      } else {
        storageInfoEl.style.display = 'none';
      }
    });
  }
}

function showNotification(message, type = 'info') {
  // Create a temporary notification element
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    padding: 10px 16px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    z-index: 10000;
    animation: slideDown 0.3s ease;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  `;
  
  switch(type) {
    case 'success':
      notification.style.background = '#e6f4ea';
      notification.style.color = '#137333';
      break;
    case 'error':
      notification.style.background = '#fce8e6';
      notification.style.color = '#c5221f';
      break;
    default:
      notification.style.background = '#e8f0fe';
      notification.style.color = '#1a73e8';
  }
  
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideUp 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}