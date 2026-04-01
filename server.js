const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// STRICT RULE: Handle JSON parsing errors gracefully
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    res.setHeader('Content-Type', 'application/json');
    return res.status(400).json({ error: 'Invalid JSON payload format' });
  }
  next(err);
});

app.use(express.static(__dirname));

let isConnected = false;
const connectDB = async () => {
  if (isConnected || mongoose.connection.readyState >= 1) {
    isConnected = true;
    return;
  }
  const MONGO_URI = `mongodb+srv://Meghana:AHLITES%402007@cluster0.febgehw.mongodb.net/kalanjali?retryWrites=true&w=majority`;
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    isConnected = true;
    console.log('Connected to MongoDB Atlas');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    throw err;
  }
};

const registrationSchema = new mongoose.Schema({
  timestamp: String, name: String, className: String, usn: String, staff: String,
  event: String, ptype: String, num: String, costume: String, pnames: String,
  leader: String, mobile: String, alt: String, email: String, audio: String,
  props: String, propsdesc: String, notes: String
}, { strict: false, collection: 'registrations' });

const Registration = mongoose.models.Registration || mongoose.model('Registration', registrationSchema);

const CSV_HEADERS = [
  'timestamp', 'name', 'className', 'usn', 'staff',
  'event', 'ptype', 'num', 'costume', 'pnames',
  'leader', 'mobile', 'alt', 'email',
  'audio', 'props', 'propsdesc', 'notes'
];

function escapeCsvValue(value) {
  const str = String(value == null ? '' : value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

const registerHandler = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  try { await connectDB(); } 
  catch (dbErr) { return res.status(500).json({ error: 'Database connection failed. Please try again.' }); }

  try {
    const data = req.body || {};
    const required = ['name', 'className', 'usn', 'staff', 'event', 'ptype', 'num', 'pnames', 'leader', 'mobile', 'email'];
    for (const field of required) {
      if (!data[field] || String(data[field]).trim() === '') {
        return res.status(400).json({ error: `Missing required field: ${field}` });
      }
    }

    data.timestamp = new Date().toISOString();
    const newRegistration = new Registration(data);
    await newRegistration.save();
    return res.status(201).json({ message: 'Registration saved successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save registration. Please try again.', details: err.message });
  }
};

app.post('/api/register', registerHandler);
app.post('/register', registerHandler);

app.get('/api/admin/registrations', async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  try { await connectDB(); } 
  catch (dbErr) { return res.status(500).json({ error: 'Database connection failed.' }); }

  try {
    const records = await Registration.find({}, { _id: 0, __v: 0 }).lean();
    return res.json(records);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to read registrations.' });
  }
});

app.get('/download', async (req, res) => {
  try { await connectDB(); } 
  catch (dbErr) { 
    res.setHeader('Content-Type', 'application/json');
    return res.status(500).json({ error: 'Database connection failed.' }); 
  }

  try {
    const records = await Registration.find({}, { _id: 0, __v: 0 }).lean();
    let csvString = CSV_HEADERS.join(',') + '\n';
    for (const record of records) {
      csvString += CSV_HEADERS.map(key => escapeCsvValue(record[key])).join(',') + '\n';
    }
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="registrations.csv"');
    return res.send(csvString);
  } catch (err) {
    res.setHeader('Content-Type', 'application/json');
    return res.status(500).json({ error: 'Failed to generate CSV download.', details: err.message });
  }
});

app.use('/api', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  return res.status(404).json({ error: 'API endpoint not found' });
});

app.use((err, req, res, next) => {
  if (!res.headersSent) {
    res.setHeader('Content-Type', 'application/json');
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
