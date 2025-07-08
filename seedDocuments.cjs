const admin = require('firebase-admin');
const fs = require('fs');

// Load credentials
const serviceAccount = JSON.parse(fs.readFileSync('./serviceAccountKey.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const testDocuments = [
  {
    title: 'National ID - Father',
    category: 'ID',
    uploadedBy: 'Abel',
    belongsTo: 'Father',
    dateUploaded: '2024-01-01',
    expirationDate: '2029-01-01',
    issuingAuthority: 'Government of Ethiopia',
    locationIssued: 'Addis Ababa',
    description: 'Official national ID',
    fileUrl: 'https://example.com/dummy1.pdf',
    fileName: 'father-id.pdf',
    uploadedAt: admin.firestore.Timestamp.now(),
    uploadedByUid: 'demo-user-abel'
  },
  {
    title: 'Degree Certificate - Winta',
    category: 'Certificate',
    uploadedBy: 'Winta',
    belongsTo: 'Winta',
    dateUploaded: '2022-07-15',
    expirationDate: '',
    issuingAuthority: 'Addis University',
    locationIssued: 'Addis Ababa',
    description: 'BSc in Computer Science',
    fileUrl: 'https://example.com/dummy2.pdf',
    fileName: 'winta-degree.pdf',
    uploadedAt: admin.firestore.Timestamp.now(),
    uploadedByUid: 'demo-user-winta'
  },
  {
    title: 'Mother\'s Passport',
    category: 'Official',
    uploadedBy: 'Abel',
    belongsTo: 'Mother',
    dateUploaded: '2023-05-10',
    expirationDate: '2033-05-10',
    issuingAuthority: 'Immigration Office',
    locationIssued: 'Mekelle',
    description: 'Passport scan',
    fileUrl: 'https://example.com/mother-passport.pdf',
    fileName: 'passport-mother.pdf',
    uploadedAt: admin.firestore.Timestamp.now(),
    uploadedByUid: 'demo-user-abel'
  }
];

(async () => {
  try {
    const batch = db.batch();
    testDocuments.forEach(doc => {
      const ref = db.collection('documents').doc(); // Auto-ID
      batch.set(ref, doc);
    });

    await batch.commit();
    console.log('✅ Test documents seeded to Firestore!');
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  }
})();
