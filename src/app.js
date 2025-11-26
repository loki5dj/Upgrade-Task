require('dotenv').config();
const express = require('express');
const errorHandler = require('./middleware/errorHandler');
const userRoutes = require('./routes/users');
const purchaseRoutes = require('./routes/purchases');
const bonusRoutes = require('./routes/bonuses');
const productRoutes = require('./routes/products');

const app = express();

app.use(express.json());

app.use('/users', userRoutes);
app.use('/purchases', purchaseRoutes);
app.use('/bonuses', bonusRoutes);
app.use('/products', productRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;


