import { Router } from 'express';
import dotenv from 'dotenv';

dotenv.config();

const router = Router();

// Get API usage / remaining quota
router.get('/usage', async (req, res) => {
    try {
        if (!process.env.OPENROUTER_API_KEY) {
            return res.json({ available: false, error: 'No API key configured' });
        }

        const response = await fetch('https://openrouter.ai/api/v1/auth/key', {
            headers: {
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`
            }
        });

        if (!response.ok) {
            throw new Error(`OpenRouter API error: ${response.status}`);
        }

        const data = await response.json();

        // Return only the safe data to the frontend
        res.json({
            available: true,
            usage: data.data.usage || 0,
            limit: data.data.limit || null,
            is_free_tier: data.data.is_free_tier || false,
            timestamp: new Date().toISOString()
        });

    } catch (err) {
        console.error('❌ Usage API Error:', err.message);
        res.status(500).json({
            available: false,
            error: 'Failed to fetch usage data'
        });
    }
});

export { router as usageRoute };
