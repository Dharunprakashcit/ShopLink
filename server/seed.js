if (require.main === module) {
  require('dotenv').config();
}

const { Shop, Customer, Product, Transaction } = require('./models');

async function seedIfEmpty() {
  const shopCount = await Shop.count();
  if (shopCount > 0) {
    console.log('Data already seeded, skipping');
    return;
  }

  const shop = await Shop.create({
    name: 'Sri Murugan Stores',
    ownerName: 'Murugan K',
    phone: '9000000001',
    address: '12 Market Street, Coimbatore',
    upiId: 'murugan@upi',
  });

  const products = await Product.bulkCreate([
    { shopId: shop.id, name: 'Sona Masoori Rice', description: 'Premium quality rice, 1kg pack', price: 65, category: 'Rice', unit: 'kg', stock: 40, lowStockThreshold: 10, imageUrl: 'https://picsum.photos/seed/rice/400/300' },
    { shopId: shop.id, name: 'Toor Dal', description: 'Fresh toor dal, rich in protein', price: 120, category: 'Dal', unit: 'kg', stock: 25, lowStockThreshold: 5, imageUrl: 'https://picsum.photos/seed/daal/400/300' },
    { shopId: shop.id, name: 'Sunflower Oil', description: 'Pure cold-pressed sunflower oil, 1L', price: 145, category: 'Oil', unit: 'litre', stock: 3, lowStockThreshold: 5, imageUrl: 'https://picsum.photos/seed/oil/400/300' },
    { shopId: shop.id, name: 'Sugar', description: 'Fine granulated sugar, 1kg', price: 45, category: 'Essentials', unit: 'kg', stock: 30, lowStockThreshold: 8, imageUrl: 'https://picsum.photos/seed/sugar/400/300' },
  ]);

  const customer1 = await Customer.create({
    shopId: shop.id,
    name: 'Ravi Kumar',
    phone: '9123456789',
    type: 'regular',
    creditLimit: 5000,
    balance: 0,
    address: '45 Gandhi Road, Coimbatore',
  });

  const customer2 = await Customer.create({
    shopId: shop.id,
    name: 'Lakshmi Priya',
    phone: '9123456788',
    type: 'regular',
    creditLimit: 3000,
    balance: 0,
    address: '7 Nehru Nagar, Coimbatore',
  });

  const dueDate1 = new Date();
  dueDate1.setDate(dueDate1.getDate() + 15);

  const billItems1 = [
    { productId: products[0].id, name: products[0].name, price: products[0].price, quantity: 2 },
    { productId: products[1].id, name: products[1].name, price: products[1].price, quantity: 1 },
  ];
  const billTotal1 = billItems1.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  await Transaction.create({
    shopId: shop.id,
    customerId: customer1.id,
    type: 'credit',
    amount: billTotal1,
    dueDate: dueDate1,
    items: billItems1,
    note: 'Weekly groceries',
  });
  customer1.balance = billTotal1;
  customer1.dueDate = dueDate1;
  await customer1.save();
  products[0].stock -= 2;
  products[1].stock -= 1;
  await products[0].save();
  await products[1].save();

  const overdueDate = new Date();
  overdueDate.setDate(overdueDate.getDate() - 5);
  const billItems2 = [{ productId: products[2].id, name: products[2].name, price: products[2].price, quantity: 1 }];
  const billTotal2 = billItems2.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  await Transaction.create({
    shopId: shop.id,
    customerId: customer2.id,
    type: 'credit',
    amount: billTotal2,
    dueDate: overdueDate,
    items: billItems2,
    note: 'Cooking oil',
  });
  customer2.balance = billTotal2;
  customer2.dueDate = overdueDate;
  await customer2.save();
  products[2].stock -= 1;
  await products[2].save();

  console.log('Seeded 1 shop, 2 customers, 4 products, 2 credit transactions');
  console.log(`Owner login phone: ${shop.phone}`);
  console.log(`Customer login phones: ${customer1.phone} (Ravi Kumar), ${customer2.phone} (Lakshmi Priya)`);
}

module.exports = { seedIfEmpty };

if (require.main === module) {
  const { connectDB } = require('./config/db');
  connectDB()
    .then(seedIfEmpty)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
