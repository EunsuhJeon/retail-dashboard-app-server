import express from 'express';
import { readJSONFile, writeJSONFile } from '../utils/data-manager.js';
import { analyzeReviewSentiment } from '../utils/review-analyzer.js';

const router = express.Router();

// Get all products
router.get('/', (req, res) => {
  try {
    const products = readJSONFile('products.json');
    if (!products) {
      return res.status(500).json({ error: 'Failed to load products' });
    }
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get product by ID
router.get('/:id', (req, res) => {
  try {
    const products = readJSONFile('products.json');
    if (!products) {
      return res.status(500).json({ error: 'Failed to load products' });
    }
    
    const product = products.find((p) => p.id === parseInt(req.params.id));
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Submit a review for a product
router.post('/:id/reviews', (req, res) => {
  try {
    const { rating, comment } = req.body;
    const productId = parseInt(req.params.id);

    // Validate input
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    if (!comment || comment.trim().length === 0) {
      return res.status(400).json({ error: 'Comment is required' });
    }

    // Load products
    const products = readJSONFile('products.json');
    if (!products) {
      return res.status(500).json({ error: 'Failed to load products' });
    }

    // Find product
    const productIndex = products.findIndex((p) => p.id === productId);
    if (productIndex === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = products[productIndex];

    // Create new review
    const newReview = {
      id: Date.now(),
      author: 'Current User',
      rating: parseInt(rating),
      comment: comment.trim(),
      date: new Date().toISOString().split('T')[0],
    };

    // Add review to product
    if (!product.reviews) {
      product.reviews = [];
    }
    product.reviews.push(newReview);

    // Calculate new average rating
    const totalRating = product.reviews.reduce((sum, r) => sum + r.rating, 0);
    product.rating = totalRating / product.reviews.length;

    // Save updated products
    if (writeJSONFile('products.json', products)) {
      res.json(product);
    } else {
      res.status(500).json({ error: 'Failed to save review' });
    }
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update product stock
router.patch('/:id/stock', (req, res) => {
  try {
    const { quantity } = req.body;
    const productId = parseInt(req.params.id);

    // Validate input
    if (quantity === undefined || quantity === null) {
      return res.status(400).json({ error: 'Quantity is required' });
    }
    if (typeof quantity !== 'number' || !Number.isInteger(quantity)) {
      return res.status(400).json({ error: 'Quantity must be an integer' });
    }

    // Load products
    const products = readJSONFile('products.json');
    if (!products) {
      return res.status(500).json({ error: 'Failed to load products' });
    }

    // Find product
    const productIndex = products.findIndex((p) => p.id === productId);
    if (productIndex === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = products[productIndex];
    const newStock = product.stock + quantity;

    // Validate stock cannot go below 0
    if (newStock < 0) {
      return res.status(400).json({ error: 'Stock cannot be negative' });
    }

    // Update stock
    products[productIndex].stock = newStock;

    // Save updated products
    if (writeJSONFile('products.json', products)) {
      res.json(products[productIndex]);
    } else {
      res.status(500).json({ error: 'Failed to update stock' });
    }
  } catch (error) {
    console.error('Error updating stock:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
