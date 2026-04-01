const mongoose = require('mongoose');

let isConnected = false;
const connectDB = async () => {
  if (isConnected || mongoose.connection.readyState >= 1) {
    isConnected = true;
    return;
  }
  const MONGO_URI = `mongodb+srv://Meghana:AHLITES%402007@cluster0.febgehw.mongodb.net/kalanjali?retryWrites=true&w=majority`;
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  isConnected = true;
  console.log('Connected to MongoDB Atlas');
};

const registrationSchema = new mongoose.Schema({
  timestamp: String, name: String, className: String, usn: String, staff: String,
  event: String, ptype: String, num: String, costume: String, pnames: String,
  leader: String, mobile: String, alt: String, email: String, audio: String,
  props: String, propsdesc: String, notes: String
}, { strict: false, collection: 'registrations' });

const Registration = mongoose.models.Registration || mongoose.model('Registration', registrationSchema);

module.exports = { connectDB, Registration };
