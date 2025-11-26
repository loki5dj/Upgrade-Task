const { Router } = require('express');
const {
  handleCreateUser,
  handleListUsers,
  handleGetUser,
  handleGetUserBonuses,
} = require('../controllers/userController');

const router = Router();

router.post('/', handleCreateUser);
router.get('/', handleListUsers);
router.get('/:userId/bonuses', handleGetUserBonuses);
router.get('/:userId', handleGetUser);

module.exports = router;


