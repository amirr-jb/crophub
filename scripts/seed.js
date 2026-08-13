// One-time script to populate sample produce listings.
// Run with: node scripts/seed.js your-farmer-email@example.com

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const Listing = require('../models/Listing');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const SAMPLE_PRODUCE = [
  { cropName: 'Tomatoes', category: 'Vegetables', price: 12.5, quantity: 80, color: 'A63D2F', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tomato_je.jpg' },
  { cropName: 'Red Onions', category: 'Vegetables', price: 9.0, quantity: 60, color: '8B5E3C', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Onions.jpg' },
  { cropName: 'Green Peppers', category: 'Vegetables', price: 14.0, quantity: 45, color: '3C4E32', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bell_pepper.jpg' },
  { cropName: 'Cabbage', category: 'Vegetables', price: 8.5, quantity: 30, color: '5C7A4A', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Big_Cabbage.jpg' },
  { cropName: 'Bananas', category: 'Fruits', price: 6.0, quantity: 100, color: 'E8A33D', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bananas.jpg' },
  { cropName: 'Pineapples', category: 'Fruits', price: 15.0, quantity: 40, color: 'C98A2C', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pineapple.jpg' },
  { cropName: 'Oranges', category: 'Fruits', price: 10.0, quantity: 70, color: 'E8712C', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Oranges_-_whole-halved-segment.jpg' },
  { cropName: 'Mangoes', category: 'Fruits', price: 13.0, quantity: 55, color: 'D9A441', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mango_fruits.JPG' },
  { cropName: 'Maize', category: 'Grains & Cereals', price: 5.5, quantity: 200, color: 'C9A94A', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Corncobs.jpg' },
  { cropName: 'Rice (local)', category: 'Grains & Cereals', price: 18.0, quantity: 150, color: 'D8CBA0', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rice_grains_(IRRI).jpg' },
  { cropName: 'Cassava', category: 'Tubers & Roots', price: 7.0, quantity: 90, color: 'B98C5E', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRpWLW8usIYHCa3mBihGjHagkx7HTfu21H-O0b62e3GA&s' },
  { cropName: 'Yam', category: 'Tubers & Roots', price: 16.0, quantity: 65, color: 'A9793F', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/YamsatBrixtonMarket.jpg/250px-YamsatBrixtonMarket.jpg?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail' },
  { cropName: 'Sweet Potatoes', category: 'Tubers & Roots', price: 9.5, quantity: 50, color: 'C1622E', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7TceQEbt64K5LyIKaSHbKYMXTeF5ukBxEfWXYApKD4Q&s' },
  { cropName: 'Groundnuts', category: 'Legumes', price: 20.0, quantity: 35, color: 'B08752', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIIcTR09qOqv16wGlXdu4HTD__oDmwuJc9yy8lPVSoPA&s=10' },
  { cropName: 'Cowpeas (Beans)', category: 'Legumes', price: 17.5, quantity: 40, color: '6E4A2E', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/BlackEyedPeas.JPG/250px-BlackEyedPeas.JPG?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail' },
  { cropName: 'Ginger', category: 'Spices & Herbs', price: 22.0, quantity: 25, color: 'C6A15B', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Gingembre.jpg/250px-Gingembre.jpg?utm_source=en.wiktionary.org&utm_campaign=parser&utm_content=thumbnail' },
  { cropName: 'Garden Eggs', category: 'Vegetables', price: 11.0, quantity: 38, color: '4A5F3E', image: 'https://static.wikia.nocookie.net/recipes/images/1/1d/Garden_eggs.jpg/revision/latest/scale-to-width-down/300?cb=20110203012212' },
  { cropName: 'Watermelon', category: 'Fruits', price: 12.0, quantity: 28, color: '2F7A3C', image: 'https://live.staticflickr.com/3/5563390_2d68886926_o.jpg' },
];

async function seed() {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: node scripts/seed.js your-farmer-email@example.com');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB Atlas');

  const farmer = await User.findOne({ email, role: 'farmer' });
  if (!farmer) {
    console.error(`No farmer account found with email "${email}". Register that account first, then re-run this script.`);
    process.exit(1);
  }

  const locations = ['Accra', 'Kumasi', 'Tamale', 'Techiman', 'Ho'];

  const docs = SAMPLE_PRODUCE.map((item, i) => ({
    farmerId: farmer._id,
    cropName: item.cropName,
    category: item.category,
    price: item.price,
    quantity: item.quantity,
    location: locations[i % locations.length],
    imageUrl: item.image || `https://placehold.co/400x300/${item.color}/FFFDF8?text=${encodeURIComponent(item.cropName)}`,
  }));

  await Listing.insertMany(docs);
  console.log(`Inserted ${docs.length} sample listings for ${farmer.name} (${email}).`);

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});