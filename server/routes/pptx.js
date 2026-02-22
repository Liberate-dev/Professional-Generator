import express from 'express';
import pptxgen from 'pptxgenjs';
import { routeAIRequest } from '../services/aiRouter.js';
import { buildPPTXPrompt } from '../prompts/pptxPrompt.js';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { content } = req.body;
        if (!content) {
            return res.status(400).json({ error: 'PRD content is required.' });
        }

        // 1. Get Slides JSON from AI
        const prompt = buildPPTXPrompt(content);

        // We use aiRouter to handle fallbacks automatically
        const result = await routeAIRequest(prompt, 'quality');

        // 2. Parse JSON
        let slidesData;
        try {
            // AI might wrap json in markdown like ```json ... ```
            const cleanText = result.text.replace(/```json/g, '').replace(/```/g, '').trim();
            slidesData = JSON.parse(cleanText);
        } catch (e) {
            console.error('Failed to parse AI PPTX JSON:', result.text);
            return res.status(500).json({ error: 'AI generated invalid presentation formatting.' });
        }

        const slides = slidesData.slides || [];
        if (!slides.length) {
            return res.status(500).json({ error: 'No slides generated.' });
        }

        // 3. Generate PPTX Binary
        const pres = new pptxgen();

        pres.layout = 'LAYOUT_16x9';
        pres.defineSlideMaster({
            title: 'MASTER_SLIDE',
            bkgd: 'FFFFFF',
            objects: [
                { rect: { x: 0, y: 0, w: '100%', h: 0.75, fill: '0f172a' } },
                { text: { text: 'ProDocs AI Presentation', options: { x: 0.3, y: 0.1, w: 5, h: 0.5, color: 'FFFFFF', fontSize: 16, fontFace: 'Segoe UI' } } }
            ],
            slideNumber: { x: 12.8, y: 7.0, color: '64748b' }
        });

        // Loop and add slides
        slides.forEach((slideObj, index) => {
            const slide = pres.addSlide('MASTER_SLIDE');

            // Title
            slide.addText(slideObj.title || 'Untitled Slide', {
                x: 1.0, y: 1.2, w: 8.0, h: 0.8,
                fontSize: 28, bold: true, color: '0f172a', fontFace: 'Segoe UI', valign: 'top'
            });

            // Bullets
            if (slideObj.bullets && Array.isArray(slideObj.bullets)) {
                const bulletTexts = slideObj.bullets.map(b => ({ text: b, options: { bullet: true } }));
                slide.addText(bulletTexts, {
                    x: 1.0, y: 2.2, w: 8.0, h: 3.0,
                    fontSize: 18, color: '334155', fontFace: 'Segoe UI',
                    valign: 'top'
                });
            }

            // Speaker Notes
            if (slideObj.notes) {
                slide.addNotes(slideObj.notes);
            }
        });

        // 4. Send Response as Binary Stream
        const fileName = 'Presentation.pptx';
        res.writeHead(200, {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'Content-Disposition': `attachment; filename="${fileName}"`
        });

        const buffer = await pres.write('nodebuffer');
        res.end(buffer);

    } catch (error) {
        console.error('PPTX Route Error:', error);
        res.status(500).json({ error: 'Failed to generate presentation', details: error.message });
    }
});

export default router;
