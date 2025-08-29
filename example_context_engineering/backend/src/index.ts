import { Hono, type Context, type ErrorHandler } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import dotenv from 'dotenv';
import type { AddressInfo } from 'net';
import { initDatabase } from './db';
import productsRouter from './products';

dotenv.config();

// Initialize database on startup
initDatabase();

const app = new Hono();
const PORT = Number(process.env.PORT) || 3005;

// CORS middleware
app.use(
  '/*',
  cors({
    origin: ['http://localhost:5173'], // Vite frontend
    credentials: true,
  })
);

app.get('/health', (c: Context) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// Mount products router
app.route('/api/products', productsRouter);

// Error handler
const errorHandler: ErrorHandler = (err: Error, c: Context) => {
  console.error(err.stack);
  return c.json(
    {
      error: 'Something went wrong!',
      message: err.message,
    },
    500
  );
};

app.onError(errorHandler);

// Start server
serve(
  {
    fetch: app.fetch,
    port: PORT,
  },
  (info: AddressInfo) => {
    console.log(
      `⚡️[server]: Server is running at http://localhost:${info.port}`
    );
  }
);

export default app;
