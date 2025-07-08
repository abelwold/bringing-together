import admin from 'firebase-admin';
import serviceAccount from './serviceAccountKey.json' assert { type: "json" };

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json'); // 🔑 your Firebase credentials file

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const seedData = [
  {
    type: 'income',
    category: 'Freelance',
    amount: 1200,
    currency: 'USD',
    paymentMethod: 'Bank Transfer',
    date: '2025-06-01',
    note: 'Client A',
    tags: ['freelance', 'client'],
    recurring: { type: 'monthly' },
    recurringEndDate: '2025-12-01',
    userId: 'demo-user-1'
  },
  {
    type: 'expense',
    category: 'Rent',
    amount: 3000,
    currency: 'PLN',
    paymentMethod: 'Bank Transfer',
    date: '2025-05-01',
    note: 'Quarterly rent',
    tags: ['housing'],
    recurring: { type: 'custom', every: 3, unit: 'months' },
    recurringEndDate: '2025-11-01',
    userId: 'demo-user-1'
  },
  {
    type: 'income',
    category: 'Salary',
    amount: 5000,
    currency: 'PLN',
    paymentMethod: 'Bank Transfer',
    date: '2025-05-15',
    tags: ['salary'],
    recurring: { type: 'monthly' },
    recurringEndDate: '2026-05-15',
    userId: 'demo-user-1'
  },
  {
    type: 'expense',
    category: 'Groceries',
    amount: 400,
    currency: 'PLN',
    paymentMethod: 'Card',
    date: '2025-05-10',
    tags: ['food'],
    userId: 'demo-user-1'
  },
  {
    type: 'expense',
    category: 'Internet',
    amount: 100,
    currency: 'PLN',
    paymentMethod: 'Card',
    date: '2025-05-03',
    recurring: { type: 'monthly' },
    recurringEndDate: '2025-12-03',
    userId: 'demo-user-1'
  },
  {
    type: 'income',
    category: 'Rental',
    amount: 1800,
    currency: 'PLN',
    paymentMethod: 'Bank Transfer',
    date: '2025-06-01',
    recurring: { type: 'custom', every: 3, unit: 'months' },
    recurringEndDate: '2026-06-01',
    userId: 'demo-user-1'
  },
  {
    type: 'expense',
    category: 'Streaming Services',
    amount: 50,
    currency: 'PLN',
    paymentMethod: 'Card',
    date: '2025-05-07',
    tags: ['entertainment'],
    recurring: { type: 'monthly' },
    recurringEndDate: '2025-11-07',
    userId: 'demo-user-1'
  },
  {
    type: 'income',
    category: 'Bonus',
    amount: 750,
    currency: 'PLN',
    paymentMethod: 'Bank Transfer',
    date: '2025-05-20',
    tags: ['work', 'bonus'],
    userId: 'demo-user-1'
  },
  {
    type: 'expense',
    category: 'Fuel',
    amount: 300,
    currency: 'PLN',
    paymentMethod: 'Cash',
    date: '2025-05-05',
    tags: ['transport'],
    userId: 'demo-user-1'
  },
  {
    type: 'expense',
    category: 'Phone Bill',
    amount: 70,
    currency: 'PLN',
    paymentMethod: 'Card',
    date: '2025-05-04',
    recurring: { type: 'monthly' },
    recurringEndDate: '2025-10-04',
    userId: 'demo-user-1'
  }
];

async function seedEntries() {
  for (const item of seedData) {
    item.timestamp = admin.firestore.Timestamp.now();
    await db.collection('incomeExpenses').add(item);
    console.log(`Seeded ${item.type}: ${item.category} on ${item.date}`);
  }
  console.log('✅ Seeding complete.');
}

seedEntries();
