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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    let query = `
      SELECT 
        a.id, a.title, a.description, a.price, a.currency,
        a.images, a.rating, a.created_at, a.status,
        c.name as category_name,
        u.name as user_name, u.email as user_email
      FROM ads a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.user_id = u.id
      WHERE 1=1
    `;

    const params = [];
    if (status) {
      query += ` AND a.status = $1`;
      params.push(status);
    }

    query += ` ORDER BY a.created_at DESC`;

    const ads = await sql(query, params);

    return Response.json({ ads });
  } catch (error) {
    console.error("Error fetching ads:", error);
    return Response.json({ error: "Failed to fetch ads" }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const session = await auth();
    if (!(await isAdmin(session))) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return Response.json(
        { error: "ID and status are required" },
        { status: 400 },
      );
    }

    const result = await sql`
      UPDATE ads
      SET status = ${status}
      WHERE id = ${id}
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json({ error: "Ad not found" }, { status: 404 });
    }

    return Response.json({ ad: result[0] });
  } catch (error) {
    console.error("Error updating ad status:", error);
    return Response.json(
      { error: "Failed to update ad status" },
      { status: 500 },
    );
  }
}
