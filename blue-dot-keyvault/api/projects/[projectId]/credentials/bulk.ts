import type { VercelRequest, VercelResponse } from "@vercel/node";
import crypto from "crypto";
import { getDb } from "../../../_lib/db";
import { encrypt } from "../../../_lib/crypto";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const db = await getDb();
  const { projectId } = req.query as { projectId: string };
  const { credentials } = req.body as {
    credentials: Array<{ key_name: string; key_value: string; context?: string }>;
  };

  const statements = credentials.map((cred) => ({
    sql: "INSERT INTO credentials (id, project_id, key_name, key_value, context) VALUES (?, ?, ?, ?, ?)",
    args: [
      crypto.randomUUID(),
      projectId,
      cred.key_name,
      encrypt(cred.key_value),
      cred.context ?? "",
    ],
  }));

  await db.batch(statements, "write");

  res.json({ success: true, count: credentials.length });
}
