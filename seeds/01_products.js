exports.seed = async (knex) => {
  const products = [
    { id: 1, name: 'Package 1', price: 100.0 },
    { id: 2, name: 'Package 2', price: 500.0 },
  ];

  for (const product of products) {
    await knex('products')
      .insert(product)
      .onConflict('id')
      .merge();
  }
};



