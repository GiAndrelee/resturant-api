// server.js
const express = require('express');
const { body, validationResult } = require('express-validator');

const app = express();
const PORT = process.env.PORT || 3000;

// Built in JSON body parser
app.use(express.json());

/**
 * Custom middleware #1: Request logging
 * Logs method, URL, timestamp, and body (for write requests).
 */
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const baseLog = `[${timestamp}] ${req.method} ${req.originalUrl}`;

  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    console.log(`${baseLog} - body: ${JSON.stringify(req.body)}`);
  } else {
    console.log(baseLog);
  }

  next();
};

app.use(requestLogger);

/**
 * In memory menu items for Tasty Bites
 * This is your menu array.
 */
let menuItems = [
  {
    id: 1,
    name: "Classic Burger",
    description: "Beef patty with lettuce, tomato, and cheese on a sesame seed bun",
    price: 12.99,
    category: "entree",
    ingredients: ["beef", "lettuce", "tomato", "cheese", "bun"],
    available: true
  },
  {
    id: 2,
    name: "Chicken Caesar Salad",
    description: "Grilled chicken breast over romaine lettuce with parmesan and croutons",
    price: 11.50,
    category: "entree",
    ingredients: ["chicken", "romaine lettuce", "parmesan cheese", "croutons", "caesar dressing"],
    available: true
  },
  {
    id: 3,
    name: "Mozzarella Sticks",
    description: "Crispy breaded mozzarella served with marinara sauce",
    price: 8.99,
    category: "appetizer",
    ingredients: ["mozzarella cheese", "breadcrumbs", "marinara sauce"],
    available: true
  },
  {
    id: 4,
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with molten center, served with vanilla ice cream",
    price: 7.99,
    category: "dessert",
    ingredients: ["chocolate", "flour", "eggs", "butter", "vanilla ice cream"],
    available: true
  },
  {
    id: 5,
    name: "Fresh Lemonade",
    description: "House-made lemonade with fresh lemons and mint",
    price: 3.99,
    category: "beverage",
    ingredients: ["lemons", "sugar", "water", "mint"],
    available: true
  },
  {
    id: 6,
    name: "Fish and Chips",
    description: "Beer-battered cod with seasoned fries and coleslaw",
    price: 14.99,
    category: "entree",
    ingredients: ["cod", "beer batter", "potatoes", "coleslaw", "tartar sauce"],
    available: false
  }
];

let nextId = 7; // next id after your existing items

/**
 * Custom middleware #2: Validation for menu items (POST/PUT)
 */
const validateMenuItem = [
  body('name')
    .trim()
    .isString().withMessage('Name must be a string.')
    .isLength({ min: 3 }).withMessage('Name must be at least 3 characters long.'),

  body('description')
    .trim()
    .isString().withMessage('Description must be a string.')
    .isLength({ min: 10 }).withMessage('Description must be at least 10 characters long.'),

  body('price')
    .notEmpty().withMessage('Price is required.')
    .isFloat({ gt: 0 }).withMessage('Price must be a number greater than 0.'),

  body('category')
    .isString().withMessage('Category must be a string.')
    .isIn(['appetizer', 'entree', 'dessert', 'beverage'])
    .withMessage('Category must be one of: appetizer, entree, dessert, beverage.'),

  body('ingredients')
    .isArray({ min: 1 }).withMessage('Ingredients must be an array with at least one ingredient.'),
  body('ingredients.*')
    .isString().withMessage('Each ingredient must be a string.')
    .notEmpty().withMessage('Ingredients cannot be empty.'),

  body('available')
    .optional()
    .isBoolean().withMessage('Available must be a boolean.'),

  // final validation handler
  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation error',
        errors: errors.array(),
      });
    }

    next();
  },
];


app.get('/api/menu', (req, res) => {
  res.status(200).json(menuItems);
});


app.get('/api/menu/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const menuItem = menuItems.find(item => item.id === id);

  if (!menuItem) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }

  res.status(200).json(menuItem);
});


app.post('/api/menu', validateMenuItem, (req, res) => {
  const {
    name,
    description,
    price,
    category,
    ingredients,
    available = true, // default true
  } = req.body;

  const newMenuItem = {
    id: nextId++,
    name,
    description,
    price: Number(price),
    category,
    ingredients,
    available,
  };

  menuItems.push(newMenuItem);
  res.status(201).json(newMenuItem);
});


app.put('/api/menu/:id', validateMenuItem, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = menuItems.findIndex(item => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }

  const {
    name,
    description,
    price,
    category,
    ingredients,
    available = true,
  } = req.body;

  const updatedMenuItem = {
    id,
    name,
    description,
    price: Number(price),
    category,
    ingredients,
    available,
  };

  menuItems[index] = updatedMenuItem;
  res.status(200).json(updatedMenuItem);
});


app.delete('/api/menu/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = menuItems.findIndex(item => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }

  const deletedItem = menuItems.splice(index, 1)[0];

  res.status(200).json({
    message: 'Menu item deleted successfully.',
    deletedItem,
  });
});


app.use((err, req, res, next) => {
  console.error('Unexpected error:', err.stack);
  res.status(500).json({
    message: 'Internal server error.',
    error: err.message,
  });
});

app.listen(PORT, () => {
  console.log(`Tasty Bites API is running on port ${PORT}`);
});

module.exports = app;
