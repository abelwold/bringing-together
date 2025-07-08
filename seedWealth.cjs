// ✅ use require instead of import
const fs = require('fs');
const admin = require('firebase-admin');

// Load your service account key
const serviceAccount = JSON.parse(fs.readFileSync('./serviceAccountKey.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// Sample data...


const testAssets = [
  {
    year: '2015-05-20',
    type: 'House',
    value: 120000,
    currency: 'USD',
    ownership: 'Father',
    source: 'Bought',
    status: 'Owned',
    location: 'Bahir Dar',
    note: 'Purchased family home',
    documentUrl: '',
    createdAt: admin.firestore.Timestamp.now(),
  },
  {
    year: '2018-11-10',
    type: 'Car',
    value: 20000,
    currency: 'USD',
    ownership: 'Mother',
    source: 'Gifted',
    status: 'Owned',
    location: 'Addis Ababa',
    note: 'Birthday gift',
    documentUrl: '',
    createdAt: admin.firestore.Timestamp.now(),
  },
  {
    year: '2020-01-01',
    type: 'Business',
    value: 50000,
    currency: 'USD',
    ownership: 'Both',
    source: 'Inherited',
    status: 'Owned',
    location: 'Gondar',
    note: 'Family shop taken over',
    documentUrl: '',
    createdAt: admin.firestore.Timestamp.now(),
  },
];

(async () => {
  try {
    const batch = db.batch();

    testAssets.forEach((asset) => {
      const docRef = db.collection('familyAssets').doc(); // Auto-ID
      batch.set(docRef, asset);
    });

    await batch.commit();
    console.log('✅ Test assets successfully seeded!');
  } catch (error) {
    console.error('❌ Error seeding test assets:', error);
  }
})();
