const express = require('express');
const mysql = require('mysql2');
const crypto = require('crypto');

const app = express();
const port = 3000;
app.use(express.json());

// MySQL Connection
const conn = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'justdial_db'
});

conn.connect(err => {
  if (err) {
    console.error('DB connection failed:', err);
  } else {
    console.log('MySQL Connected');
  }
});

// Hash Password
function hashPassword(password) {
  return crypto.createHash('sha384').update(password).digest('hex');
}

app.post('/api/auth/local/register', (req, res) => {
  const { username, password , email } = req.body;
  // Validation
  if (!username || !password || !email) {
    return res.status(400).json({ error: 'Username, password and email required' });
  }
  const hashedPassword = hashPassword(password);
  const query = 'INSERT INTO user_tbl (username, password, email) VALUES (?, ?, ?)';

  conn.execute(query, [username, hashedPassword, email], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.status(201).json({
      data:{
        id: results.insertId,
        username,
        email
      }
    });
  });
});

// Home
app.get('/', (req, res) => {
  res.send('Welcome to JustDial User Management API');
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
