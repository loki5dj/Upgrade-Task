const {
  createUser,
  listUsers,
  getUserById,
} = require('../services/userService');
const { getBonusesByUser } = require('../services/bonusService');

async function handleCreateUser(req, res, next) {
  try {
    const user = await createUser(req.body);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

async function handleListUsers(req, res, next) {
  try {
    const users = await listUsers();
    res.json(users);
  } catch (error) {
    next(error);
  }
}

async function handleGetUser(req, res, next) {
  try {
    const userId = Number(req.params.userId);
    const user = await getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(user);
  } catch (error) {
    return next(error);
  }
}

async function handleGetUserBonuses(req, res, next) {
  try {
    const userId = Number(req.params.userId);
    const user = await getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const bonuses = await getBonusesByUser(userId);
    return res.json({ userId, bonuses });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  handleCreateUser,
  handleListUsers,
  handleGetUser,
  handleGetUserBonuses,
};


