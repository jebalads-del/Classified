import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function isAdmin(session) {
  if (!session?.user?.email) return false;
  const adminEmails = process.env.ADMIN_EMAILS?.split(",") || [];
  return adminEmails.includes(session.user.email);
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const position = searchParams.get("position");
    const activeOnly = searchParams.get("active") === "true";

    let query = "SELECT * FROM banners WHERE 1=1";
    const params = [];
    let paramIndex = 1;

    if (position) {
      query += ` AND position = $${paramIndex}`;
      params.push(position);
      paramIndex++;
    }

    if (activeOnly) {
      query += ` AND active = true`;
    }

    query += " ORDER BY created_at DESC";

    const banners = await sql(query, params);
    return Response.json({ banners });
  } catch (error) {
    console.error("Error fetching banners:", error);
    return Response.json({ error: "Failed to fetch banners" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!(await isAdmin(session))) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { image_url, link_url, position, active } = body;

    if (!image_url || !position) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO banners (image_url, link_url, position, active)
      VALUES (${image_url}, ${link_url || null}, ${position}, ${active !== false})
      RETURNING *
    `;

    return Response.json({ banner: result[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating banner:", error);
    return Response.json({ error: "Failed to create banner" }, { status: 500 });
  }
}
