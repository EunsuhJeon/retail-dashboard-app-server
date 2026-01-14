import express from 'express';
import { readJSONFile, writeJSONFile } from '../utils/data-manager.js';

const router = express.Router();

// Process checkout
router.post('/', (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Load products
    const products = readJSONFile('products.json');
    if (!products) {
      return res.status(500).json({ error: 'Failed to load products' });
    }

    // Validate and update stock
    const errors = [];
    const updatedProducts = [...products];

    for (const cartItem of items) {
      const productIndex = updatedProducts.findIndex((p) => p.id === cartItem.id);
      
      if (productIndex === -1) {
        errors.push(`Product ${cartItem.name} not found`);
        continue;
      }

      const product = updatedProducts[productIndex];

      if (product.stock < cartItem.quantity) {
        errors.push(
          `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${cartItem.quantity}`
        );
        continue;
      }

      // Update stock
      updatedProducts[productIndex].stock -= cartItem.quantity;
    }

    if (errors.length > 0) {
      return res.status(400).json({ 
        success: false,
        message: 'Checkout failed',
        errors 
      });
    }

    // Save updated products
    if (writeJSONFile('products.json', updatedProducts)) {
      // Record sale
      const sales = readJSONFile('sales.json') || [];
      const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const sale = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        totalAmount,
      };
      sales.push(sale);
      writeJSONFile('sales.json', sales);
      
      res.json({
        success: true,
        message: 'Checkout completed successfully',
      });
    } else {
      res.status(500).json({ error: 'Failed to update products' });
    }
  } catch (error) {
    console.error('Error processing checkout:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
