const knex = require('../db/knex');
const ApiError = require('../utils/apiError');

async function createUser({ name, email, inviterId }) {
  if (!name || !email) {
    throw new ApiError(400, 'Name and email are required');
  }

  return knex.transaction(async (trx) => {
    let inviter = null;

    if (inviterId) {
      inviter = await getUserById(inviterId, trx);
      if (!inviter) {
        throw new ApiError(400, 'Inviter not found');
      }
    }

    const existingEmail = await trx('users').where({ email }).first();
    if (existingEmail) {
      throw new ApiError(400, 'Email already exists');
    }

    const [user] = await trx('users')
      .insert({
        name,
        email,
        parent_id: inviter ? inviter.id : null,
      })
      .returning('*');

    return user;
  });
}

function getUserById(id, db = knex) {
  return db('users').where({ id }).first();
}

async function getUplineFromUser(user, db = knex) {
  const chain = [];
  let currentParentId = user.parent_id;

  while (currentParentId) {
    const parent = await getUserById(currentParentId, db);
    if (!parent) {
      break;
    }
    chain.push(parent);
    currentParentId = parent.parent_id;
  }

  return chain;
}

async function listUsers(db = knex) {
  return db('users').select('*').orderBy('id', 'asc');
}

module.exports = {
  createUser,
  getUserById,
  getUplineFromUser,
  listUsers,
};


