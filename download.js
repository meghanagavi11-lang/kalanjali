const { connectDB, Registration } = require('./db');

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

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'GET') {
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
      body: JSON.stringify({ error: 'Database connection failed.' })
    };
  }

  try {
    const records = await Registration.find({}, { _id: 0, __v: 0 }).lean();
    
    let csvString = CSV_HEADERS.join(',') + '\n';
    
    for (const record of records) {
      const row = CSV_HEADERS.map(key => escapeCsvValue(record[key])).join(',') + '\n';
      csvString += row;
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="registrations.csv"'
      },
      body: csvString
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Failed to generate CSV download.', details: err.message })
    };
  }
};
