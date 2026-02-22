import dotenv from 'dotenv';

dotenv.config();

const CEREBRAS_API_URL = 'https://api.cerebras.ai/v1/chat/completions';

export async function generateWithCerebras(prompt) {
    try {
        const response = await fetch(CEREBRAS_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.CEREBRAS_API_KEY}`,
            },
            body: JSON.stringify({
                model: 'llama3.1-8b',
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
                max_completion_tokens: 8192,
                temperature: 0.7,
            }),
        });

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`Cerebras API error ${response.status}: ${errBody}`);
        }

        const data = await response.json();
        const text = data.choices[0].message.content;

        console.log(`✅ Cerebras responded successfully`);
        return { text, provider: 'cerebras', model: 'llama3.1-8b' };
    } catch (err) {
        console.warn(`⚠️ Cerebras failed: ${err.message}`);
        throw err;
    }
}
