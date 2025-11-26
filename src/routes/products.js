const { Router } = require('express');
const { handleListProducts } = require('../controllers/productController');

const router = Router();

router.get('/', handleListProducts);

module.exports = router;



