const { Router } = require('express');
const {
  handleListBonuses,
  handleProcessBonuses,
} = require('../controllers/bonusController');

const router = Router();

router.get('/', handleListBonuses);
router.post('/process-team', handleProcessBonuses);

module.exports = router;


