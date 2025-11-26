const { createPurchase } = require('../services/purchaseService');

async function handleCreatePurchase(req, res, next) {
  try {
    const result = await createPurchase(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  handleCreatePurchase,
};


