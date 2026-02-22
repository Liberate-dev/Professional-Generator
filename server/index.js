import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { generateRoute } from './routes/generate.js';
import { usageRoute } from './routes/usage.js';
import pptxRoute from './routes/pptx.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api', generateRoute);
app.use('/api', usageRoute);
app.use('/api/export/pptx', pptxRoute);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`⚡ ProDocs AI Server running on port ${PORT}`);
});
