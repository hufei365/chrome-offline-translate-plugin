This is an offline translation extension documentation based on Chrome’s built-in AI (e.g., Gemini Nano / Translation API). Given its "offline" and "built-in" nature, the UI design emphasizes **privacy, security, lightweight footprint, and rapid response.**

---

## Interaction Flow and UI Design Proposal

### I. Core Design Principles
1.  **Privacy Transparency**: Explicitly notify users that translation is happening "locally" to build trust.
2.  **Seamless Integration**: Designed to be non-intrusive, appearing only when needed and disappearing instantly.
3.  **State Clarity**: Since built-in models require pre-loading (Model Download), the preparation status must be clearly communicated.

---

### II. Core Interaction Modules

#### 1. Selection Bubble
The most common entry point for translation.
*   **Interaction**: Appears 5px below and to the right of the cursor after text selection.
*   **UI Design**: 
    *   A compact rounded rectangle or circle.
    *   Icon: A translation symbol with a "lock" or "bolt" (signifying security/local speed).
    *   Animation: Subtle fade-in with a slight upward slide.

#### 2. Translation Tooltip / Popover
Triggered by clicking the bubble or a shortcut.
*   **UI Design**:
    *   **Header**: Source language (auto-detected) on the left, a toggle arrow in the center, and target language on the right.
    *   **Content Area**: Displays results. Supports "simulated" streaming or immediate block display.
    *   **Footer Toolbar**:
        *   One-click Copy.
        *   **Offline Icon**: A green shield with a checkmark. Clicking it displays: *"This translation was performed entirely on your device. Your privacy is protected."*
        *   **Correction/Feedback**: A way to collect quality data locally.

#### 3. Side Panel Mode
Optimized for deep reading.
*   **Interaction**: Opened via the extension icon; docked to the right side of the browser.
*   **Functional Layout**:
    *   **Input Box**: Supports pasting large blocks of text.
    *   **History**: Since it's local, users can safely store history with keyword search.
    *   **Mode Toggle**: Toggle "Immersive Translation" (directly replacing DOM nodes).

#### 4. Model Management Interface (Critical Component)
Unique to offline extensions, as APIs require downloading model files (approx. 100MB+ per pair).
*   **UI Design**:
    *   **Progress Bars**: Clear percentage and ETA for new language packs.
    *   **Storage Usage**: Indicator showing how much disk space is occupied.
    *   **Force Offline Toggle**: An option to ensure no cloud fallback is ever used.

---

### III. Visual Design Recommendations
**Style: Apple-inspired Glassmorphism**
*   **Color Palette**:
    *   Primary: `#1A73E8` (Google Blue) or `#34A853` (Safety Green for privacy).
    *   Background: `#FFFFFF` (Light) / `#1E1E1E` (Dark) with 80% opacity and 20px blur.
*   **Corners**: Consistent `12px` or `16px` border-radius for a modern, friendly feel.
*   **Typography**: System default stacks (PingFang SC, Segoe UI) for zero-latency rendering.

---

### IV. Key Interaction Flows

1.  **Onboarding**:
    *   Detect `window.ai` or `translation` API support.
    *   Guide user to download initial language models (showing progress).
2.  **Selection Translation**:
    *   Select text -> Icon appears -> Click -> Popover appears -> "Local Computing..." state -> Result displayed.
3.  **Immersive (Full Page) Translation**:
    *   Right-click -> "Translate Page Locally."
    *   **UI**: A progress bar at the top; translated paragraphs pulse slightly before settling to maintain layout integrity.

---

### V. Technical UI Considerations for Offline APIs
*   **Initial Loading**: Use **Skeleton Screens** while the model is being initialized into memory to ensure UI stability.
*   **Unavailable State**: If hardware acceleration (WebGPU) is missing, provide a friendly guide to `chrome://flags`.
*   **Privacy Confirmation**: On the first use with sensitive fields, show a one-time toast: *"All processing is done on your computer. No data is sent to Google."*

---

### VI. Model Management (Implemented)

Chrome's built-in AI requires language-pair-specific downloads. The extension provides a full management suite.

#### Features
*   **Language Pair List**: English ↔️ Chinese, Japanese, Korean, Spanish, French, German, Russian, etc.
*   **Status Indicators**:
    *   **✓ Available** (Green): Installed and ready.
    *   **⬇ Downloadable** (Orange): Available for download.
    *   **🔄 Downloading** (Blue + Progress): Download in progress.
    *   **✗ Unavailable** (Red): Unsupported due to disk space or battery.
*   **Operations**: Download, Delete (to free space), and Cancel/Retry.

#### Technical Snippet
```javascript
// Check availability
const capabilities = await Translator.availability({
  sourceLanguage: 'en',
  targetLanguage: 'zh',
});
// Returns: 'available' | 'downloadable' | 'downloading' | 'unavailable'

// Monitor download progress
const translator = await Translator.create({
  sourceLanguage: 'en',
  targetLanguage: 'zh',
  monitor(m) {
    m.addEventListener('downloadprogress', (e) => {
      console.log(`Downloaded ${Math.round(e.loaded / e.total * 100)}%`);
    });
  },
});
```

---

## Q&A

### 1. Project Vision & Goals
**Motivation?** 
Privacy is the primary factor, followed by availability without internet. Regarding privacy, data leaving the local device represents a "loss of control." For sensitive business documents or personal data, offline tools are the only acceptable option.

### 2. Technical Implementation Choices
**The Onion Model (IOProcessor)?**
Translation is a pure Input/Output process. I implemented a middleware pattern (Onion Model) to layer the I/O. This allows for easy extensions (like emoji handling) without interfering with the core translation logic.

**Future Middlewares?**
Currently, I handle Emojis. I am considering "Content Preservation" middlewares for code blocks, URLs, and specific technical formatting that should remain untranslated.

**API Testing?**
Yes, `LanguageDetector` and `Translator` APIs have been verified on Chrome (Production, Canary, and Dev channels).

### 3. UI/UX Decisions
**Why Glassmorphism?**
It creates depth and hierarchy without adding visual clutter. It feels premium and lightweight, floating over the web content rather than blocking it.

**User Preferences?**
Currently storing the last used language. More customization (e.g., UI opacity, font size) is planned.

### 4. Known Issues & Future Plans
**Streaming Translation?**
The current `translator.translate()` API returns a Promise for the full text. Unlike LLMs, these Encoder-Decoder models need the full context for accuracy. True character-by-character streaming is not yet supported by the underlying API, though I am exploring "Chunked Translation" for large texts.

### 5. Privacy & Security
**Visual Audit Logs?**
A great suggestion. I plan to add a "Privacy Shield" status indicator to show zero network egress during active translations.

**History Storage?**
Currently, only settings are stored. No user data or translation history is sent to any server. Since the API is offline (except for the initial model download), the network footprint is effectively zero.

### 6. Performance & Edge Cases
**Long Texts?**
The plan is to implement "Text Chunking" while maintaining context (e.g., splitting by sentence/paragraph) to simulate a faster response for long articles.

**Concurrent Selections?**
The extension follows a "last-win" strategy: it aborts the previous translation and focuses on the newest selection.