const mongoose = require('mongoose');
const fs       = require('fs');
const path     = require('path');
const Trip     = require('./travlr');

const host  = process.env.DB_HOST || '127.0.0.1';
const dbURI = `mongodb://${host}/travlr`;

// perPerson values are now Numbers matching the updated schema
const tripsData = [
  {
    code: 'GALR210214', name: 'Gale Reef',
    length: '4 nights / 5 days', start: '2021-02-14T00:00:00Z',
    resort: 'Emerald Bay, Kauai, Hawaii', perPerson: 4999.00,
    image: 'reef1.jpg',
    description: 'Gale Reef – Come and dive in the crystal-clear waters of Kauai\'s famous Emerald Bay. This five-day adventure includes guided reef tours, snorkeling expeditions, and world-class underwater photography opportunities.'
  },
  {
    code: 'DAWR210315', name: "Dawson's Creek",
    length: '4 nights / 5 days', start: '2021-03-15T00:00:00Z',
    resort: 'Blue Lagoon, Juneau, Alaska', perPerson: 5500.00,
    image: 'reef2.jpg',
    description: "Dawson's Creek – Explore the breathtaking glacial fjords and pristine wilderness of Juneau's Blue Lagoon. Includes whale-watching cruises, kayaking, and guided hikes."
  },
  {
    code: 'BALI210521', name: 'Bali Getaway',
    length: '5 nights / 6 days', start: '2021-05-21T00:00:00Z',
    resort: 'Nusa Dua Beach Resort, Bali, Indonesia', perPerson: 3995.00,
    image: 'reef3.jpg',
    description: 'Bali Getaway – Immerse yourself in the spiritual culture and tropical beauty of Bali. Features temple tours, Balinese cooking classes, and rice terrace treks.'
  },
  {
    code: 'MALD210610', name: 'Maldives Dream',
    length: '7 nights / 8 days', start: '2021-06-10T00:00:00Z',
    resort: 'Overwater Villas, North Male Atoll, Maldives', perPerson: 7250.00,
    image: 'reef1.jpg',
    description: 'Maldives Dream – Luxury overwater bungalow retreat in the Indian Ocean. Includes butler service, sunset dolphin cruises, and spa treatments.'
  },
  {
    code: 'AMAL210720', name: 'Amalfi Coast Escape',
    length: '6 nights / 7 days', start: '2021-07-20T00:00:00Z',
    resort: 'Belmond Hotel Caruso, Ravello, Italy', perPerson: 6100.00,
    image: 'reef2.jpg',
    description: 'Amalfi Coast Escape – Private yacht tour of cliffside villages. Visits Positano, Ravello, and Capri with farm-to-table dining.'
  },
  {
    code: 'SAFA210901', name: 'Serengeti Safari',
    length: '8 nights / 9 days', start: '2021-09-01T00:00:00Z',
    resort: 'Four Seasons Serengeti, Tanzania', perPerson: 9800.00,
    image: 'reef3.jpg',
    description: 'Serengeti Safari – Daily game drives, bush dinners, Maasai cultural experiences, and hot-air balloon rides across Tanzania.'
  }
];

mongoose.connect(dbURI, {})
  .then(() => {
    console.log(`[Seed] Connected to ${dbURI}`);
    return Trip.deleteMany({});
  })
  .then(() => {
    console.log('[Seed] Trips collection cleared.');
    return Trip.insertMany(tripsData);
  })
  .then(docs => {
    console.log(`[Seed] ${docs.length} trips inserted:`);
    docs.forEach(d => console.log(`  [${d.code}] ${d.name} — $${d.perPerson}`));
  })
  .catch(err => console.error('[Seed] Error:', err.message))
  .finally(() => {
    mongoose.connection.close();
    console.log('[Seed] Done — connection closed.');
  });