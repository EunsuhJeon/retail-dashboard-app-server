import express from 'express';
import { readJSONFile } from '../utils/data-manager.js';
import { analyzeAllReviews } from '../utils/review-analyzer.js';

const router = express.Router();

// Get dashboard data
router.get('/', (req, res) => {
  try {
    const products = readJSONFile('products.json');
    if (!products) {
      return res.status(500).json({ error: 'Failed to load products' });
    }

    // Calculate metrics
    const totalProducts = products.length;
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    
    // Calculate total sales from sales data
    const sales = readJSONFile('sales.json') || [];
    const totalSales = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    
    const avgRating =
      products.reduce((sum, p) => sum + (p.rating || 0), 0) / products.length || 0;

    // Category data
    const categoryData = products.reduce((acc, product) => {
      const existing = acc.find((item) => item.category === product.category);
      if (existing) {
        existing.stock += product.stock;
        existing.products += 1;
      } else {
        acc.push({
          category: product.category,
          stock: product.stock,
          products: 1,
        });
      }
      return acc;
    }, []);

    // Stock status distribution
    const stockStatusData = [
      { name: 'In Stock', value: products.filter((p) => p.stock >= 10).length },
      {
        name: 'Low Stock',
        value: products.filter((p) => p.stock < 10 && p.stock > 0).length,
      },
      { name: 'Out of Stock', value: products.filter((p) => p.stock === 0).length },
    ];

    // Review distribution
    const reviewData = [
      { rating: '5★', count: products.filter((p) => (p.rating || 0) >= 4.5).length },
      {
        rating: '4★',
        count: products.filter((p) => (p.rating || 0) >= 3.5 && (p.rating || 0) < 4.5).length,
      },
      {
        rating: '3★',
        count: products.filter((p) => (p.rating || 0) >= 2.5 && (p.rating || 0) < 3.5).length,
      },
      {
        rating: '2★',
        count: products.filter((p) => (p.rating || 0) >= 1.5 && (p.rating || 0) < 2.5).length,
      },
      { rating: '1★', count: products.filter((p) => (p.rating || 0) < 1.5).length },
    ];

    // Review keyword analysis
    const reviewKeywordAnalysis = analyzeAllReviews(products);

    // Low stock products
    const lowStockProducts = products
      .filter((p) => p.stock < 10)
      .slice(0, 5)
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        stock: p.stock,
        price: p.price,
      }));

    res.json({
      totalProducts,
      totalStock,
      totalSales,
      avgRating,
      categoryData,
      stockStatusData,
      reviewData,
      reviewKeywordAnalysis,
      lowStockProducts,
    });
  } catch (error) {
    console.error('Error loading dashboard data:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
