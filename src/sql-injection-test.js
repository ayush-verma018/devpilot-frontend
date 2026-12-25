// Should be detected
const userId = req.params.id;
db.query("SELECT * FROM users WHERE id = " + userId);

// Should be detected
db.query(`SELECT * FROM users WHERE name = '${req.query.name}'`);

// Should be detected
prisma.$queryRawUnsafe(`SELECT * FROM users WHERE id = ${userId}`);

// Should NOT be detected
db.query("SELECT * FROM users WHERE id = $1", [userId]);

// Should NOT be detected
db.query("SELECT * FROM users WHERE email = ?", [email]);
