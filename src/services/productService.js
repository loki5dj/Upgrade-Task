const knex = require('../db/knex');
const ApiError = require('../utils/apiError');

async function getProductById(id, db = knex) {
  const product = await db('products').where({ id }).first();
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  return product;
}

function listProducts(db = knex) {
  return db('products').select('*').orderBy('id', 'asc');
}

module.exports = {
  getProductById,
  listProducts,
};


