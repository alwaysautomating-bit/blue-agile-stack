import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb } from "../../../_lib/db";
import { decrypt } from "../../../_lib/crypto";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const db = await getDb();
  const { projectId } = req.query as { projectId: string };

  const result = await db.execute({
    sql: "SELECT * FROM credentials WHERE project_id = ? ORDER BY created_at DESC",
    args: [projectId],
  });

  const decrypted = result.rows.map((row) => ({
    id: row.id,
    project_id: row.project_id,
    key_name: row.key_name,
    key_value: decrypt(row.key_value as string),
    context: row.context,
    created_at: row.created_at,
  }));

  res.json(decrypted);
}
