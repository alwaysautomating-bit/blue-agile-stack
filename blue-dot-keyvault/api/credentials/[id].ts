import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb } from "../_lib/db";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "DELETE") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const db = await getDb();
  const { id } = req.query as { id: string };

  await db.execute({
    sql: "DELETE FROM credentials WHERE id = ?",
    args: [id],
  });

  res.json({ success: true });
}
