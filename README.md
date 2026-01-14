# Retail Dashboard App Server

Express.js backend server that handles product data management, review processing, checkout processing, and dashboard data provision.

## Author

**Eunsuh Jeon**  
Design & Development

## Features

- **Product Management**: Load and serve product data from JSON files
- **Review Processing**: Store product reviews and calculate ratings
- **Review Analysis**: Sentiment analysis using regular expressions (positive/negative keywords)
- **Checkout Processing**: Stock validation and updates
- **Dashboard Data**: Provide aggregated data for charts
- **Static File Serving**: Serve image files from public folder

## Tech Stack

- Node.js
- Express.js
- CORS
- ES6 Modules

## Installation & Setup

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Installation

```bash
npm install
```

### Running the Server

Production mode:
```bash
npm start
```

Development mode (auto-restart):
```bash
npm run dev
```

The server will run at `http://localhost:3001`.

### Changing Port

You can change the port using an environment variable:

```bash
PORT=3002 npm start
```

## API Endpoints

### Products

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get specific product by ID
- `POST /api/products/:id/reviews` - Submit a review for a product
  - Body: `{ rating: number (1-5), comment: string }`

### Checkout

- `POST /api/checkout` - Process checkout
  - Body: `{ items: Array<{ id, name, price, quantity }> }`
  - Validates stock, updates inventory, and records sale

### Dashboard

- `GET /api/dashboard` - Get dashboard data
  - Total products, total stock, total sales, average rating
  - Category data, stock status distribution
  - Review rating distribution, review keyword analysis
  - Low stock products list

### Health Check

- `GET /api/health` - Server health check

## Data Storage

The server uses file-based data storage:

- **products.json**: Stores product data and reviews
- **sales.json**: Stores sales records

Data files are located in the `data/` directory.

## Static Files

Static files from the `public/` folder are served:

- Images: `http://localhost:3001/images/products/*.jpg`

## Project Structure

```
retail-dashboard-app-server/
├── src/
│   ├── index.js              # Server entry point
│   ├── routes/               # API routes
│   │   ├── products.js       # Product routes
│   │   ├── checkout.js       # Checkout routes
│   │   └── dashboard.js      # Dashboard routes
│   └── utils/                # Utility functions
│       ├── data-manager.js   # JSON file read/write
│       └── review-analyzer.js # Review sentiment analysis
├── data/                     # JSON data files
│   ├── products.json
│   └── sales.json
├── public/                   # Static files (images)
│   └── images/
│       └── products/
├── package.json
└── README.md
```

## Environment Variables

- `PORT`: Server port (default: 3001)

## Error Handling

All API endpoints return appropriate HTTP status codes:

- `200`: Success
- `400`: Bad Request (validation failures, etc.)
- `404`: Resource Not Found
- `500`: Server Error

## CORS

The server has CORS enabled to allow requests from different domains.

## Development Notes

- Uses ES6 module system (`type: "module"`)
- Data is stored in JSON files (consider using a database for production)
- Review sentiment analysis uses simple keyword matching
- Image files are served using `express.static` middleware
