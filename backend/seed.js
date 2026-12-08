require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    const hubs = [
      {
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      },
      {
        name: 'Surat Express Hub',
        city: 'Surat',
        pincode: '395003',
        isOperational: true,
      },
      {
        name: 'Vadodara North Hub',
        city: 'Vadodara',
        pincode: '390001',
        isOperational: true,
      },
      {
        name: 'Rajkot Maintenance Hub',
        city: 'Rajkot',
        pincode: '360001',
        isOperational: false,
      },
    ];

    for (const hub of hubs) {
      await Hub.findOneAndUpdate(
        { name: hub.name },
        hub,
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log('Seeded 4 hubs (including 1 non-operational hub)');

    const agentPassword = await bcrypt.hash('agent123', 10);
    await Customer.findOneAndUpdate(
      { email: 'agent@swiftparcel.in' },
      {
        name: 'Ravi Patel (Agent)',
        email: 'agent@swiftparcel.in',
        password: agentPassword,
        phone: '9876543210',
        role: 'agent',
      },
      { upsert: true, new: true, runValidators: true }
    );

    const customerPassword = await bcrypt.hash('customer123', 10);
    await Customer.findOneAndUpdate(
      { email: 'customer@swiftparcel.in' },
      {
        name: 'Aarav Shah',
        email: 'customer@swiftparcel.in',
        password: customerPassword,
        phone: '9123456780',
        role: 'customer',
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('Seeded default agent (agent@swiftparcel.in / agent123) and customer (customer@swiftparcel.in / customer123)');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedData();
