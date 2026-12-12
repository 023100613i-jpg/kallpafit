import express from 'express';
import { errorHandler } from './middlewares/error.middleware.js';
import { fileURLToPath } from 'url';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes/index.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API Fitness funcionando correctamente' });
});

app.use('/api', routes);

const dist = fileURLToPath(new URL('../../frontend/dist', import.meta.url));
app.use(express.static(dist));
app.use(errorHandler);

export default app;