import dotenv from 'dotenv';
dotenv.config();

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

async function checkHeaders() {
    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'meta-llama/llama-3.3-70b-instruct:free',
                messages: [{ role: 'user', content: 'test' }],
                max_tokens: 1
            })
        });

        console.log('--- HEADERS ---');
        response.headers.forEach((val, key) => console.log(`${key}: ${val}`));
        const data = await response.json();
    } catch (e) {
        console.error(e);
    }
}

checkHeaders();
