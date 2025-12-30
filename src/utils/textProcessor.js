/**
 * The Onion Model Processor
 * Manages a pipeline of middlewares for pre-processing (downstream) and post-processing (upstream).
 */
class IOProcessor {
  constructor(middlewares = []) {
    this.middlewares = middlewares;
  }

  /**
   * Use a middleware
   * @param {Object} middleware - { process: fn, restore: fn }
   */
  use(middleware) {
    this.middlewares.push(middleware);
  }

  /**
   * Process text through the pipeline (Pre-processing)
   * @param {string} text - The input text
   * @param {Object} context - Shared context object
   * @returns {string} - Processed text
   */
  process(text, context = {}) {
    let result = text;
    for (const middleware of this.middlewares) {
      if (middleware.process) {
        result = middleware.process(result, context);
      }
    }
    return result;
  }

  /**
   * Restore text through the pipeline in reverse (Post-processing)
   * @param {string} text - The translated/processed text
   * @param {Object} context - Shared context object (must be same instance as process)
   * @returns {string} - Restored text
   */
  restore(text, context = {}) {
    let result = text;
    // Iterate in reverse for onion restoration
    for (let i = this.middlewares.length - 1; i >= 0; i--) {
      const middleware = this.middlewares[i];
      if (middleware.restore) {
        result = middleware.restore(result, context);
      }
    }
    return result;
  }
}

/**
 * Middleware to preserve emojis during translation.
 * Replaces emojis with placeholders [[E_index]] and restores them.
 */
class EmojiMiddleware {
  constructor() {
    // Matches most emoji characters
    // Using a broad range for better coverage
    this.emojiRegex = /(\p{Emoji_Presentation}|\p{Extended_Pictographic})/gu;
  }

  process(text, context) {
    if (!context.emojiMap) {
        context.emojiMap = [];
    }
    
    // Replace emojis with placeholders
    return text.replace(this.emojiRegex, (match) => {
        const index = context.emojiMap.length;
        context.emojiMap.push(match);
        // Using a distinct placeholder format that shouldn't be translated
        return ` [[E_${index}]] `; // Add spaces to ensure separation
    });
  }

  restore(text, context) {
    if (!context.emojiMap || context.emojiMap.length === 0) {
        return text;
    }

    // Replace placeholders [[E_index]] back to emojis
    // We allow optional spaces around the placeholder that might have been added/removed by translator
    return text.replace(/\s*\[\[E_(\d+)\]\]\s*/g, (match, index) => {
        const emoji = context.emojiMap[parseInt(index, 10)];
        return emoji || match; // If index not found (weird), return placeholder
    });
  }
}

// Make globally available
window.IOProcessor = IOProcessor;
window.EmojiMiddleware = EmojiMiddleware;
