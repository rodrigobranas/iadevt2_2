import { Hono } from 'hono';
import { z } from 'zod';
import { getStatements } from './db';
import crypto from 'crypto';

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  createdAt: string;
};

// Validation schemas
const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.number().positive('Price must be positive'),
  sku: z.string().min(1, 'SKU is required')
});

const updateProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.number().positive('Price must be positive'),
  sku: z.string().min(1, 'SKU is required')
});

const productsRouter = new Hono();

// Create product - POST /api/products
productsRouter.post('/', async (c) => {
  try {
    const body = await c.req.json();
    
    // Validate request body
    const validationResult = createProductSchema.safeParse(body);
    if (!validationResult.success) {
      return c.json({
        error: 'Validation failed',
        details: validationResult.error.flatten()
      }, 400);
    }

    const data = validationResult.data;
    const statements = getStatements();
    
    // Check if SKU already exists
    const existingProduct = statements.getProductBySku.get({ $sku: data.sku }) as Product | undefined;
    if (existingProduct) {
      return c.json({
        error: 'SKU already exists'
      }, 400);
    }

    // Create new product
    const newProduct: Product = {
      id: crypto.randomUUID(),
      name: data.name,
      description: data.description,
      price: data.price,
      sku: data.sku,
      createdAt: new Date().toISOString()
    };

    // Insert into database
    statements.insertProduct.run({
      $id: newProduct.id,
      $name: newProduct.name,
      $description: newProduct.description,
      $price: newProduct.price,
      $sku: newProduct.sku,
      $createdAt: newProduct.createdAt
    });

    return c.json(newProduct, 201);
  } catch (error) {
    console.error('Error creating product:', error);
    return c.json({
      error: 'Internal server error'
    }, 500);
  }
});

// List all products - GET /api/products
productsRouter.get('/', (c) => {
  try {
    const statements = getStatements();
    const products = statements.getAllProducts.all() as Product[];
    return c.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return c.json({
      error: 'Internal server error'
    }, 500);
  }
});

// Get product by ID - GET /api/products/:id (bonus)
productsRouter.get('/:id', (c) => {
  try {
    const id = c.req.param('id');
    const statements = getStatements();
    const product = statements.getProductById.get({ $id: id }) as Product | undefined;
    
    if (!product) {
      return c.json({
        error: 'Product not found'
      }, 404);
    }

    return c.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return c.json({
      error: 'Internal server error'
    }, 500);
  }
});

// Update product - PUT /api/products/:id
productsRouter.put('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    
    // Validate request body
    const validationResult = updateProductSchema.safeParse(body);
    if (!validationResult.success) {
      return c.json({
        error: 'Validation failed',
        details: validationResult.error.flatten()
      }, 400);
    }

    const data = validationResult.data;
    const statements = getStatements();
    
    // Check if product exists
    const existingProduct = statements.getProductById.get({ $id: id }) as Product | undefined;
    if (!existingProduct) {
      return c.json({
        error: 'Product not found'
      }, 404);
    }

    // Check if SKU already exists (if different from current)
    if (data.sku !== existingProduct.sku) {
      const productWithSku = statements.getProductBySku.get({ $sku: data.sku }) as Product | undefined;
      if (productWithSku) {
        return c.json({
          error: 'SKU already exists'
        }, 400);
      }
    }

    // Update product
    statements.updateProduct.run({
      $id: id,
      $name: data.name,
      $description: data.description,
      $price: data.price,
      $sku: data.sku
    });

    // Return updated product
    const updatedProduct = statements.getProductById.get({ $id: id }) as Product;
    return c.json(updatedProduct, 200);
  } catch (error) {
    console.error('Error updating product:', error);
    return c.json({
      error: 'Internal server error'
    }, 500);
  }
});

// Delete product - DELETE /api/products/:id
productsRouter.delete('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const statements = getStatements();
    
    // Check if product exists
    const existingProduct = statements.getProductById.get({ $id: id }) as Product | undefined;
    if (!existingProduct) {
      return c.json({
        error: 'Product not found'
      }, 404);
    }

    // Delete product
    statements.deleteProduct.run({ $id: id });

    // Return 204 No Content
    return c.body(null, 204);
  } catch (error) {
    console.error('Error deleting product:', error);
    return c.json({
      error: 'Internal server error'
    }, 500);
  }
});

export default productsRouter;