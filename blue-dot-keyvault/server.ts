import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import fs from "fs";
import crypto from "crypto";

// Encryption settings
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // 12 bytes for GCM
const AUTH_TAG_LENGTH = 16; // 16 bytes for GCM

// Get encryption key from environment or use a fallback for development
// In production, this MUST be a 32-byte (64 hex chars) string
const getEncryptionKey = () => {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    console.warn("⚠️ ENCRYPTION_KEY not set. Using insecure fallback. Please set a 32-byte hex key in your environment.");
    // Fallback for development - 32 bytes of zeros
    return Buffer.alloc(32, 0);
  }
  try {
    const buffer = Buffer.from(key, 'hex');
    if (buffer.length !== 32) {
      throw new Error("Key must be 32 bytes (64 hex characters)");
    }
    return buffer;
  } catch (err) {
    console.error("❌ Invalid ENCRYPTION_KEY format. Must be a 64-character hex string.");
    return Buffer.alloc(32, 0);
  }
};

const encrypt = (text: string): string => {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag().toString('hex');
  
  // Format: iv:authTag:encrypted
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
};

const decrypt = (encryptedText: string): string => {
  try {
    const parts = encryptedText.split(':');
    if (parts.length !== 3) return encryptedText; // Not encrypted or invalid format

    const [ivHex, authTagHex, ciphertextHex] = parts;
    const key = getEncryptionKey();
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(ciphertextHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (err) {
    console.error("Decryption failed:", err);
    return "[DECRYPTION ERROR]";
  }
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Database setup
  const db = new Database("vault.db");
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS credentials (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      key_name TEXT NOT NULL,
      key_value TEXT NOT NULL,
      context TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
  `);

  // API Routes
  app.get("/api/projects", (req, res) => {
    const projects = db.prepare("SELECT * FROM projects ORDER BY created_at DESC").all();
    res.json(projects);
  });

  app.post("/api/projects", (req, res) => {
    const { id, name, description } = req.body;
    db.prepare("INSERT INTO projects (id, name, description) VALUES (?, ?, ?)").run(id, name, description);
    res.json({ success: true });
  });

  app.delete("/api/projects/:id", (req, res) => {
    db.prepare("DELETE FROM projects WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/projects/:projectId/credentials", (req, res) => {
    const credentials = db.prepare("SELECT * FROM credentials WHERE project_id = ? ORDER BY created_at DESC").all(req.params.projectId) as any[];
    
    // Decrypt keys before sending to client
    const decryptedCredentials = credentials.map(c => ({
      ...c,
      key_value: decrypt(c.key_value)
    }));
    
    res.json(decryptedCredentials);
  });

  app.post("/api/credentials", (req, res) => {
    const { id, project_id, key_name, key_value, context } = req.body;
    
    // Encrypt the sensitive key value
    const encryptedValue = encrypt(key_value);
    
    db.prepare("INSERT INTO credentials (id, project_id, key_name, key_value, context) VALUES (?, ?, ?, ?, ?)").run(id, project_id, key_name, encryptedValue, context);
    res.json({ success: true });
  });

  app.post("/api/projects/:projectId/credentials/bulk", (req, res) => {
    const { projectId } = req.params;
    const { credentials } = req.body;
    
    const insert = db.prepare("INSERT INTO credentials (id, project_id, key_name, key_value, context) VALUES (?, ?, ?, ?, ?)");
    
    const insertMany = db.transaction((creds) => {
      for (const cred of creds) {
        const id = crypto.randomUUID();
        const encryptedValue = encrypt(cred.key_value);
        insert.run(id, projectId, cred.key_name, encryptedValue, cred.context || "");
      }
    });
    
    insertMany(credentials);
    res.json({ success: true, count: credentials.length });
  });

  app.delete("/api/credentials/:id", (req, res) => {
    db.prepare("DELETE FROM credentials WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
