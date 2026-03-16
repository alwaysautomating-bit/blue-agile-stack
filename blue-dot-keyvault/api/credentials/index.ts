import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb } from "../_lib/db";
import { encrypt } from "../_lib/crypto";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const db = await getDb();
  const { id, project_id, key_name, key_value, context } = req.body as {
    id: string;
    project_id: string;
    key_name: string;
    key_value: string;
    context?: string;
  };

  await db.execute({
    sql: "INSERT INTO credentials (id, project_id, key_name, key_value, context) VALUES (?, ?, ?, ?, ?)",
    args: [id, project_id, key_name, encrypt(key_value), context ?? ""],
  });

  res.json({ success: true });
}
