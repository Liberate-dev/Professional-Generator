import { Router } from 'express';
import { routeAIRequest } from '../services/aiRouter.js';
import { buildPRDPrompt } from '../prompts/prdPrompt.js';
import { buildSRSPrompt, buildSRSSuggestionPrompt } from '../prompts/srsPrompt.js';
import { buildBudgetPrompt, buildBudgetSuggestionPrompt } from '../prompts/budgetPrompt.js';
import { buildInvoicePrompt } from '../prompts/invoicePrompt.js';

const router = Router();

// Generate document
router.post('/generate', async (req, res) => {
    try {
        const { type, data, prdContext, srsContext } = req.body;

        let prompt;
        switch (type) {
            case 'prd':
                prompt = buildPRDPrompt(data);
                break;
            case 'srs':
                prompt = buildSRSPrompt(data, prdContext);
                break;
            case 'budget':
                prompt = buildBudgetPrompt(data, prdContext, srsContext);
                break;
            case 'invoice':
                prompt = buildInvoicePrompt(data);
                break;
            default:
                return res.status(400).json({ error: 'Invalid document type' });
        }

        console.log(`📄 Generating ${type.toUpperCase()} document...`);
        const result = await routeAIRequest(prompt, 'quality');

        res.json({
            success: true,
            document: result.text,
            meta: {
                provider: result.provider,
                model: result.model,
                type,
                generatedAt: new Date().toISOString(),
            },
        });
    } catch (err) {
        console.error('❌ Generation error:', err.message);
        res.status(500).json({
            error: 'Failed to generate document',
            details: err.message,
        });
    }
});

// Get AI suggestions (fast mode)
router.post('/suggest', async (req, res) => {
    try {
        const { type, context } = req.body;

        let prompt;
        switch (type) {
            case 'srs':
                prompt = buildSRSSuggestionPrompt(context.prd);
                break;
            case 'budget':
                prompt = buildBudgetSuggestionPrompt(context.prd, context.srs);
                break;
            default:
                return res.status(400).json({ error: 'Invalid suggestion type' });
        }

        console.log(`💡 Getting ${type.toUpperCase()} suggestions (fast mode)...`);
        const result = await routeAIRequest(prompt, 'fast');

        // Parse JSON from response
        let suggestions;
        try {
            const cleanText = result.text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
            suggestions = JSON.parse(cleanText);
        } catch {
            suggestions = { raw: result.text };
        }

        res.json({
            success: true,
            suggestions,
            meta: {
                provider: result.provider,
                model: result.model,
            },
        });
    } catch (err) {
        console.error('❌ Suggestion error:', err.message);
        res.status(500).json({
            error: 'Failed to get suggestions',
            details: err.message,
        });
    }
});

// Revise document based on user comments
router.post('/revise', async (req, res) => {
    try {
        const { type, document: currentDoc, comments } = req.body;

        if (!currentDoc || !comments) {
            return res.status(400).json({ error: 'Document and comments are required' });
        }

        const typeLabels = { prd: 'PRD', srs: 'SRS', budget: 'Budget Plan', invoice: 'Invoice' };
        const label = typeLabels[type] || 'Document';

        const prompt = `You are a professional document editor. You have a ${label} document that needs to be revised based on user feedback.

CURRENT DOCUMENT:
${currentDoc}

USER REVISION COMMENTS:
${comments}

INSTRUCTIONS:
1. Carefully read the user's comments and feedback
2. Revise the document accordingly, addressing each point raised
3. Maintain the same professional format and structure
4. Keep sections that weren't mentioned in the comments unchanged
5. Output ONLY the revised document in markdown format — no explanations or meta-commentary
6. Make sure all tables use proper markdown table syntax`;

        console.log(`✏️ Revising ${label} based on user comments...`);
        const result = await routeAIRequest(prompt, 'quality');

        res.json({
            success: true,
            document: result.text,
            meta: {
                provider: result.provider,
                model: result.model,
                type,
                revisedAt: new Date().toISOString(),
            },
        });
    } catch (err) {
        console.error('❌ Revision error:', err.message);
        res.status(500).json({
            error: 'Failed to revise document',
            details: err.message,
        });
    }
});

export { router as generateRoute };
