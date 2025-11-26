exports.up = async (knex) => {
  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.string('email').notNullable().unique();
    table
      .integer('parent_id')
      .references('id')
      .inTable('users')
      .onDelete('SET NULL');
    table.timestamps(true, true);
  });

  await knex.schema.createTable('products', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.decimal('price', 12, 2).notNullable();
    table.timestamps(true, true);
  });

  await knex.schema.createTable('purchases', (table) => {
    table.increments('id').primary();
    table
      .integer('user_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table
      .integer('product_id')
      .notNullable()
      .references('id')
      .inTable('products')
      .onDelete('RESTRICT');
    table.decimal('price', 12, 2).notNullable();
    table.timestamps(true, true);
  });

  await knex.schema.createTable('bonuses', (table) => {
    table.increments('id').primary();
    table
      .integer('purchase_id')
      .notNullable()
      .references('id')
      .inTable('purchases')
      .onDelete('CASCADE');
    table
      .integer('user_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table.enu('type', ['direct', 'team']).notNullable();
    table.decimal('percentage', 5, 4).notNullable();
    table.decimal('amount', 12, 2).notNullable();
    table.string('status').notNullable().defaultTo('scheduled');
    table.timestamp('scheduled_at');
    table.timestamp('paid_at');
    table.timestamps(true, true);
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('bonuses');
  await knex.schema.dropTableIfExists('purchases');
  await knex.schema.dropTableIfExists('products');
  await knex.schema.dropTableIfExists('users');
};



