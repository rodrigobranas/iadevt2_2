import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Simple proxy to hide API key and return bitcoin market data
app.get('/bitcoin-info', async (_req: Request, res: Response) => {
  try {
    const API_URL = 'https://api.api-ninjas.com/v1/bitcoin';
    // Use env var if available, fallback to provided key per requirements
    const API_KEY = process.env.API_NINJAS_KEY || 'kIwRwVNydIUrJzArE4LajA==xX81Zit9JC2zePiQ';

    const response = await fetch(API_URL, {
      headers: {
        'X-Api-Key': API_KEY,
      },
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: 'Upstream error', details: text });
    }

    const data = await response.json();
    // Return the payload exactly as received from API Ninjas
    return res.json(data);
  } catch (err: any) {
    console.error('Error fetching bitcoin info:', err);
    return res.status(500).json({ error: 'Internal server error', message: err?.message || String(err) });
  }
});

app.use((err: Error, _req: Request, res: Response, _next: any) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`⚡️[server]: Server is running at http://localhost:${PORT}`);
});