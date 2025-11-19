const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/user');
const Portfolio = require('./models/portfolio');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fyntra';

async function run() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('mongodb connected for seed-users');

  const users = [
    { email: 'alice@example.com', displayName: 'Alice', password: 'AlicePass123!', phone: '+10000000001' },
    { email: 'bob@example.com', displayName: 'Bob', password: 'BobPass123!', phone: '+10000000002' },
    { email: 'carol@example.com', displayName: 'Carol', password: 'CarolPass123!', phone: '+10000000003' },
  ];

  for (const u of users) {
    let user = await User.findOne({ email: u.email });
    if (!user) {
      const hash = await bcrypt.hash(u.password, 10);
      // use an upsert to ensure phone is set on insert (avoids inserting a doc with null phone that can collide with unique index)
      user = await User.findOneAndUpdate(
        { email: u.email },
        { $set: { displayName: u.displayName, passwordHash: hash, phone: u.phone } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      console.log('created user', user.email, user._id.toString());
    } else {
      // if user exists but passwordHash is not set to a bcrypt hash, update it
      if (!user.passwordHash || !user.passwordHash.startsWith('$2')) {
        const hash = await bcrypt.hash(u.password, 10);
        user.passwordHash = hash;
        if (u.phone) user.phone = u.phone;
        await user.save();
        console.log('updated password for existing user', user.email);
      } else {
        // ensure phone is set to avoid unique-null collisions
        if (u.phone && user.phone !== u.phone) {
          user.phone = u.phone;
          await user.save();
          console.log('updated phone for existing user', user.email);
        } else {
          console.log('user exists', user.email);
        }
      }
    }

    // create a simple portfolio for each
    const existing = await Portfolio.findOne({ uid: user._id.toString() });
    if (!existing) {
      const p = new Portfolio({
        uid: user._id.toString(),
        holdings: [
          { symbol: 'TCS', name: 'Tata Consultancy Services', quantity: 10, avgPrice: 3200, currentPrice: 3250, type: 'EQ' },
          { symbol: 'INFY', name: 'Infosys', quantity: 5, avgPrice: 1450, currentPrice: 1480, type: 'EQ' },
        ],
      });
      await p.save();
      console.log('created portfolio for', user.email);
    } else {
      console.log('portfolio exists for', user.email);
    }
  }

  console.log('seed-users complete');
  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
