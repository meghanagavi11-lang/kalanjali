const { connectDB, Registration } = require('./db');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };
  }

  try {
    await connectDB();
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Database connection failed. Please try again.' })
    };
  }

  let data;
  try {
    data = JSON.parse(event.body || '{}');
  } catch (err) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Invalid JSON payload format' })
    };
  }

  const required = ['name', 'className', 'usn', 'staff', 'event', 'ptype', 'num', 'pnames', 'leader', 'mobile', 'email'];
  for (const field of required) {
    if (!data[field] || String(data[field]).trim() === '') {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: `Missing required field: ${field}` })
      };
    }
  }

  data.timestamp = new Date().toISOString();

  try {
    const newRegistration = new Registration(data);
    await newRegistration.save();
    return {
      statusCode: 201,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Registration saved successfully.' })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Failed to save registration. Please try again.', details: err.message })
    };
  }
};
