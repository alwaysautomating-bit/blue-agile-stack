import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb } from "../_lib/db";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = await getDb();

  if (req.method === "GET") {
    const result = await db.execute({
      sql: "SELECT * FROM projects ORDER BY created_at DESC",
      args: [],
    });
    return res.json(result.rows);
  }

  if (req.method === "POST") {
    const { id, name, description } = req.body as {
      id: string;
      name: string;
      description?: string;
    };
    await db.execute({
      sql: "INSERT INTO projects (id, name, description) VALUES (?, ?, ?)",
      args: [id, name, description ?? null],
    });
    return res.json({ success: true });
  }

  res.status(405).json({ error: "Method not allowed" });
}
