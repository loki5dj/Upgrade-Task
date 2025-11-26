const { listProducts } = require('../services/productService');

async function handleListProducts(req, res, next) {
  try {
    const products = await listProducts();
    res.json(products);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  handleListProducts,
};


