import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-1.5-flash'];

export async function generateWithGemini(prompt, modelIndex = 0) {
    if (modelIndex >= MODELS.length) {
        throw new Error('All Gemini models failed');
    }

    const modelName = MODELS[modelIndex];

    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        console.log(`✅ Gemini [${modelName}] responded successfully`);
        return { text, provider: 'gemini', model: modelName };
    } catch (err) {
        console.warn(`⚠️ Gemini [${modelName}] failed: ${err.message}`);
        return generateWithGemini(prompt, modelIndex + 1);
    }
}
