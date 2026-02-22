import { generateWithCerebras } from './cerebrasService.js';
import { generateWithGemini } from './geminiService.js';
import { generateWithOpenRouter } from './openrouterService.js';

// Cache for suggestions (keyed by hash of input)
const cache = new Map();

function hashKey(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0;
    }
    return hash.toString();
}

/**
 * Smart AI Router
 * - 'fast' tasks → Cerebras (ultra-fast) → Gemini fallback → OpenRouter fallback
 * - 'quality' tasks → Gemini (main) → OpenRouter fallback
 */
export async function routeAIRequest(prompt, mode = 'quality') {
    // Check cache for fast tasks
    if (mode === 'fast') {
        const key = hashKey(prompt);
        if (cache.has(key)) {
            console.log('📦 Returning cached response');
            return cache.get(key);
        }
    }

    let result;

    if (mode === 'fast') {
        // Fast chain: Cerebras → Gemini → OpenRouter
        try {
            result = await generateWithCerebras(prompt);
        } catch {
            try {
                result = await generateWithGemini(prompt);
            } catch {
                result = await generateWithOpenRouter(prompt);
            }
        }
    } else {
        // Quality chain: Gemini → OpenRouter
        try {
            result = await generateWithGemini(prompt);
        } catch {
            try {
                result = await generateWithOpenRouter(prompt);
            } catch {
                // Last resort: Cerebras
                result = await generateWithCerebras(prompt);
            }
        }
    }

    // Cache fast results
    if (mode === 'fast') {
        const key = hashKey(prompt);
        cache.set(key, result);
        // Auto-expire cache after 10 min
        setTimeout(() => cache.delete(key), 10 * 60 * 1000);
    }

    return result;
}
