const mongoose = require('mongoose');
const Expert = require('./models/Expert');
require('dotenv').config();

const generateSlots = () => {
  const slots = [];
  const times = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const date = d.toISOString().split('T')[0];
    times.forEach((time) => slots.push({ date, time, isBooked: false }));
  }
  return slots;
};

const experts = [
  { name: 'Priya Sharma', category: 'Finance', experience: 8, rating: 4.8, bio: 'Investment & wealth management expert.' },
  { name: 'Rahul Mehta', category: 'Technology', experience: 12, rating: 4.9, bio: 'Full-stack architect and system design mentor.' },
  { name: 'Sneha Iyer', category: 'Marketing', experience: 6, rating: 4.7, bio: 'Growth hacking and digital marketing strategist.' },
  { name: 'Arjun Kapoor', category: 'Legal', experience: 15, rating: 4.6, bio: 'Corporate law and startup compliance advisor.' },
  { name: 'Meera Nair', category: 'Health', experience: 10, rating: 4.8, bio: 'Holistic wellness and nutrition consultant.' },
  { name: 'Vikram Singh', category: 'Technology', experience: 9, rating: 4.5, bio: 'AI/ML engineer and data science coach.' },
  { name: 'Anjali Verma', category: 'Finance', experience: 7, rating: 4.7, bio: 'Personal finance and tax planning specialist.' },
  { name: 'Rajan Patel', category: 'Marketing', experience: 11, rating: 4.6, bio: 'Brand strategy and content marketing expert.' },
  { name: 'Divya Nambiar', category: 'Legal', experience: 5, rating: 4.4, bio: 'IP rights and startup legal advisory.' },
].map((e) => ({ ...e, availableSlots: generateSlots() }));

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/expertbooking')
  .then(async () => {
    await Expert.deleteMany({});
    await Expert.insertMany(experts);
    console.log('✅ Seeded', experts.length, 'experts');
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });