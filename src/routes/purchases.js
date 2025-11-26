const { Router } = require('express');
const { handleCreatePurchase } = require('../controllers/purchaseController');

const router = Router();

router.post('/', handleCreatePurchase);

module.exports = router;


