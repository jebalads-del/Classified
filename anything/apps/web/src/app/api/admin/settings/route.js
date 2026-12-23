import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function isAdmin(session) {
  if (!session?.user?.email) return false;
  const adminEmails = process.env.ADMIN_EMAILS?.split(",") || [];
  return adminEmails.includes(session.user.email);
}

export async function GET(request) {
  try {
    const session = await auth();
    if (!(await isAdmin(session))) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const settings = await sql`
      SELECT key, value FROM system_settings
    `;

    const settingsObj = {};
    settings.forEach((setting) => {
      settingsObj[setting.key] = setting.value;
    });

    return Response.json({ settings: settingsObj });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return Response.json(
      { error: "Failed to fetch settings" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!(await isAdmin(session))) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { key, value } = body;

    if (!key || !value) {
      return Response.json(
        { error: "Key and value are required" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO system_settings (key, value)
      VALUES (${key}, ${JSON.stringify(value)})
      ON CONFLICT (key)
      DO UPDATE SET value = ${JSON.stringify(value)}
      RETURNING *
    `;

    return Response.json({ setting: result[0] });
  } catch (error) {
    console.error("Error updating setting:", error);
    return Response.json(
      { error: "Failed to update setting" },
      { status: 500 },
    );
  }
}
