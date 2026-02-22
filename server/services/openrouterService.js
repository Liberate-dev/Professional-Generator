import dotenv from 'dotenv';

dotenv.config();

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export async function generateWithOpenRouter(prompt) {
    try {
        const response = await fetch(OPENROUTER_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'HTTP-Referer': 'http://localhost:5173',
                'X-Title': 'ProDocs AI',
            },
            body: JSON.stringify({
                models: [
                    'meta-llama/llama-3.3-70b-instruct:free',
                    'google/gemini-2.0-flash-exp:free',
                    'mistralai/mistral-small-3.1-24b-instruct:free'
                ],
                messages: [
                    {
                        role: 'system',
                        content: 'You are a professional document generation assistant. Respond in well-structured markdown format.',
                    },
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                max_tokens: 8192,
                temperature: 0.7,
            }),
        });

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`OpenRouter API error ${response.status}: ${errBody}`);
        }

        const data = await response.json();
        const text = data.choices[0].message.content;
        const usedModel = data.model || 'openrouter-free-fallback';

        console.log(`✅ OpenRouter responded successfully with model: ${usedModel}`);
        return { text, provider: 'openrouter', model: usedModel };
    } catch (err) {
        console.warn(`⚠️ OpenRouter failed: ${err.message}`);
        throw err;
    }
}
