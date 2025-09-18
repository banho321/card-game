const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/build')));

// Swagger setup
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Card Drawing API',
    version: '1.0.0',
    description: 'API documentation for the Card Drawing application',
  },
  servers: [
    {
      url: `http://localhost:${PORT}`,
      description: 'Local server',
    },
  ],
};

const swaggerOptions = {
  definition: swaggerDefinition,
  apis: [path.join(__dirname, './index.js')],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Database setup
const db = new sqlite3.Database('./database/cards.db', (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Connected to SQLite database');
    initDatabase();
  }
});

// Initialize database tables
function initDatabase() {
  db.serialize(() => {
    // Cards table
    db.run(`CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      image_url TEXT,
      category TEXT,
      rarity TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Drawing history table
    db.run(`CREATE TABLE IF NOT EXISTS drawing_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      card_id INTEGER NOT NULL,
      drawn_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      player_name TEXT,
      FOREIGN KEY (card_id) REFERENCES cards (id)
    )`);

    // Insert sample cards if table is empty
    db.get("SELECT COUNT(*) as count FROM cards", (err, row) => {
      if (err) {
        console.error('Error checking cards count:', err);
        return;
      }
      
      if (row.count === 0) {
        insertSampleCards();
      }
    });
  });
}

// Insert sample cards
function insertSampleCards() {
  const sampleCards = [
    // Bạn bè
    { name: 'Uống vì tình bạn', description: 'Mọi người cụng ly! Bạn và hai người bên cạnh mỗi người uống 1 ngụm.', category: 'Bạn bè', rarity: 'Phổ biến' },
    { name: 'Chỉ mặt gọi tên', description: 'Chỉ 1 người bạn và khen một điều thật lòng. Nếu không nghĩ ra, bạn uống 2 ngụm.', category: 'Bạn bè', rarity: 'Phổ biến' },
    { name: 'Bạn chí cốt', description: 'Người bạn thân nhất ở đây chọn 1 người uống 2 ngụm cùng bạn.', category: 'Bạn bè', rarity: 'Hiếm' },
    // Tình yêu
    { name: 'Thổ lộ thật thà', description: 'Kể một kỷ niệm tình yêu đáng nhớ. Ngại kể thì uống 2 ngụm.', category: 'Tình yêu', rarity: 'Phổ biến' },
    { name: 'Trao tim', description: 'Tặng một lời khen dễ thương cho người đối diện. Nếu người đó đỏ mặt, bạn được chỉ 1 người uống 2 ngụm.', category: 'Tình yêu', rarity: 'Hiếm' },
    { name: 'Tình yêu mặn mà', description: 'Ai đang hẹn hò uống 1 ngụm; ai độc thân uống 2 ngụm.', category: 'Tình yêu', rarity: 'Phổ biến' },
    // Đồng nghiệp
    { name: 'Deadline thần tốc', description: 'Mỗi người kể một pha “toang” trong công việc. Ai không có câu chuyện phải uống 2 ngụm.', category: 'Đồng nghiệp', rarity: 'Phổ biến' },
    { name: 'Standup nhanh', description: 'Từng người nói 1 câu mô tả công việc của mình. Ai nói quá 5 giây uống 1 ngụm.', category: 'Đồng nghiệp', rarity: 'Phổ biến' },
    { name: 'Boss gọi', description: 'Người từng bị sếp gọi ngoài giờ gần nhất uống 2 ngụm và chọn thêm 1 người uống 1 ngụm.', category: 'Đồng nghiệp', rarity: 'Hiếm' },
    // Gia đình
    { name: 'Cơm nhà', description: 'Kể món ăn gia đình bạn thích nhất. Không kể được thì uống 2 ngụm.', category: 'Gia đình', rarity: 'Phổ biến' },
    { name: 'Gọi điện liền', description: 'Gửi một tin nhắn quan tâm cho người thân. Từ chối thì uống 2 ngụm.', category: 'Gia đình', rarity: 'Phổ biến' },
    // Sức khỏe
    { name: 'Uống nước nha', description: 'Thay vì rượu, mọi người uống 1 ngụm nước (nếu có). Ai không có nước, uống rượu 1 ngụm.', category: 'Sức khỏe', rarity: 'Phổ biến' },
    { name: 'Vận động nhẹ', description: 'Tất cả đứng lên vươn vai 5 giây. Ai không làm uống 2 ngụm.', category: 'Sức khỏe', rarity: 'Phổ biến' },
    // Tài chính
    { name: 'Ví ai dày', description: 'Ai còn tiền mặt trong ví uống 1 ngụm; ai không có uống 2 ngụm.', category: 'Tài chính', rarity: 'Phổ biến' },
    { name: 'Bao nhẹ một round', description: 'Bạn được mời chọn 1 người: hoặc bạn uống 2 ngụm, hoặc người đó uống 1 ngụm và nói “Cảm ơn!”.', category: 'Tài chính', rarity: 'Hiếm' },
    // Sự nghiệp
    { name: 'Thăng tiến', description: 'Ai từng đổi việc trong 2 năm qua uống 1 ngụm và kể ngắn gọn lý do.', category: 'Sự nghiệp', rarity: 'Phổ biến' },
    { name: 'Pitch ý tưởng', description: 'Bạn có 10 giây để “pitch” một ý tưởng điên rồ. Không làm thì uống 2 ngụm.', category: 'Sự nghiệp', rarity: 'Hiếm' },
    // Tinh thần
    { name: 'Lời cảm ơn', description: 'Nói “cảm ơn” chân thành tới một người trong bàn. Nếu ngại, uống 2 ngụm.', category: 'Tinh thần', rarity: 'Phổ biến' },
    { name: 'Lan tỏa vui vẻ', description: 'Kể một chuyện vui. Nếu không ai cười, chính bạn uống 2 ngụm.', category: 'Tinh thần', rarity: 'Hiếm' },
    // May mắn
    { name: 'Vòng may mắn', description: 'Tất cả tung oẳn-tù-tì. Ai thua nhiều nhất uống 2 ngụm.', category: 'May mắn', rarity: 'Hiếm' },
    { name: 'Lắc xúc xắc ảo', description: 'Chọn số 1-6. Người bên trái “quăng” xúc xắc tưởng tượng. Nếu trúng, bạn chỉ 1 người uống 2 ngụm; sai, bạn uống 1 ngụm.', category: 'May mắn', rarity: 'Phổ biến' },
    // Khác
    { name: 'Sự thật hay uống', description: 'Trả lời một câu hỏi bất kỳ của bàn. Từ chối thì uống 2 ngụm.', category: 'Khác', rarity: 'Phổ biến' },
    { name: 'Đổi chỗ', description: 'Đổi chỗ cho người được bạn chỉ định. Nếu không đổi, cả hai mỗi người uống 1 ngụm.', category: 'Khác', rarity: 'Phổ biến' }
  ];

  const stmt = db.prepare('INSERT INTO cards (name, description, category, rarity) VALUES (?, ?, ?, ?)');
  
  sampleCards.forEach(card => {
    stmt.run(card.name, card.description, card.category, card.rarity);
  });
  
  stmt.finalize((err) => {
    if (err) {
      console.error('Error inserting sample cards:', err);
    } else {
      console.log('Sample cards inserted successfully');
    }
  });
}

// API Routes

// Get all cards
/**
 * @openapi
 * /api/cards:
 *   get:
 *     summary: Get all cards
 *     tags:
 *       - Cards
 *     responses:
 *       200:
 *         description: List of cards
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 */
app.get('/api/cards', (req, res) => {
  db.all('SELECT * FROM cards ORDER BY name', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Draw a random card
/**
 * @openapi
 * /api/draw:
 *   post:
 *     summary: Draw a random card
 *     tags:
 *       - Drawing
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sessionId:
 *                 type: string
 *               playerName:
 *                 type: string
 *               category:
 *                 type: string
 *                 description: Filter draw within a category (e.g. "Bạn bè")
 *     responses:
 *       200:
 *         description: Drawn card with session info
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 */
app.post('/api/draw', (req, res) => {
  const { sessionId, playerName, category } = req.body;
  
  const baseQuery = 'SELECT * FROM cards';
  const params = [];
  const where = category ? ' WHERE category = ?' : '';
  if (category) params.push(category);
  const sql = `${baseQuery}${where} ORDER BY RANDOM() LIMIT 1`;

  db.get(sql, params, (err, card) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    if (!card) {
      res.status(404).json({ error: 'No cards available' });
      return;
    }
    
    // Record the draw
    const drawId = uuidv4();
    db.run(
      'INSERT INTO drawing_history (session_id, card_id, player_name) VALUES (?, ?, ?)',
      [sessionId || drawId, card.id, playerName || 'Anonymous'],
      function(err) {
        if (err) {
          console.error('Error recording draw:', err);
        }
        
        res.json({
          card,
          drawId: this.lastID,
          sessionId: sessionId || drawId
        });
      }
    );
  });
});

// Get drawing history
/**
 * @openapi
 * /api/history:
 *   get:
 *     summary: Get drawing history
 *     tags:
 *       - Drawing
 *     parameters:
 *       - in: query
 *         name: sessionId
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter by session ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         required: false
 *         description: Max number of records to return
 *     responses:
 *       200:
 *         description: List of history entries
 */
app.get('/api/history', (req, res) => {
  const { sessionId, limit = 50 } = req.query;
  
  let query = `
    SELECT dh.*, c.name as card_name, c.description, c.category, c.rarity
    FROM drawing_history dh
    JOIN cards c ON dh.card_id = c.id
  `;
  
  const params = [];
  if (sessionId) {
    query += ' WHERE dh.session_id = ?';
    params.push(sessionId);
  }
  
  query += ' ORDER BY dh.drawn_at DESC LIMIT ?';
  params.push(parseInt(limit));
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Admin routes for future use
/**
 * @openapi
 * /api/admin/cards:
 *   get:
 *     summary: Get all cards (admin)
 *     tags:
 *       - Admin
 *     responses:
 *       200:
 *         description: List of cards
 */
app.get('/api/admin/cards', (req, res) => {
  db.all('SELECT * FROM cards ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Add new card (admin)
/**
 * @openapi
 * /api/admin/cards:
 *   post:
 *     summary: Add a new card
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               rarity:
 *                 type: string
 *               image_url:
 *                 type: string
 *     responses:
 *       200:
 *         description: Created card
 */
app.post('/api/admin/cards', (req, res) => {
  const { name, description, category, rarity, image_url } = req.body;
  
  if (!name) {
    res.status(400).json({ error: 'Card name is required' });
    return;
  }
  
  db.run(
    'INSERT INTO cards (name, description, category, rarity, image_url) VALUES (?, ?, ?, ?, ?)',
    [name, description, category, rarity, image_url],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      res.json({
        id: this.lastID,
        name,
        description,
        category,
        rarity,
        image_url
      });
    }
  );
});

/**
 * @openapi
 * /api/admin/seed:
 *   post:
 *     summary: Reseed database with Vietnamese grouped sample cards
 *     tags:
 *       - Admin
 *     responses:
 *       200:
 *         description: Seeded successfully
 */
app.post('/api/admin/seed', (req, res) => {
  db.serialize(() => {
    db.run('DELETE FROM drawing_history');
    db.run('DELETE FROM cards', (err) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      insertSampleCards();
      res.json({ message: 'Đã nạp dữ liệu mẫu (tiếng Việt) thành công' });
    });
  });
});

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});
