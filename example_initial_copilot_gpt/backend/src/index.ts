import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import axios from 'axios';

const app: Express = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Endpoint para obter o preço do bitcoin
app.get('/bitcoin-price', async (req: Request, res: Response) => {
  try {
    const response = await axios.get('https://api.api-ninjas.com/v1/bitcoin', {
      headers: {
        'X-Api-Key': process.env.BITCOIN_API_KEY
      }
    });
    res.json(response.data);
  } catch (error: any) {
    res.status(500).json({ error: 'Erro ao obter preço do bitcoin', details: error.message });
  }
});
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

app.use((err: Error, req: Request, res: Response, next: any) => {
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