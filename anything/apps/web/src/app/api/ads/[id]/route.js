import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const ads = await sql`
      SELECT 
        a.id, a.title, a.description, a.price, a.currency,
        a.images, a.rating, a.created_at, a.status,
        c.name as category_name, c.slug as category_slug,
        u.name as user_name, u.phone as user_phone, u.email as user_email
      FROM ads a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.id = ${id}
    `;

    if (ads.length === 0) {
      return Response.json({ error: "Ad not found" }, { status: 404 });
    }

    return Response.json({ ad: ads[0] });
  } catch (error) {
    console.error("Error fetching ad:", error);
    return Response.json({ error: "Failed to fetch ad" }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (body.title !== undefined) {
      updates.push(`title = $${paramIndex}`);
      values.push(body.title);
      paramIndex++;
    }
    if (body.description !== undefined) {
      updates.push(`description = $${paramIndex}`);
      values.push(body.description);
      paramIndex++;
    }
    if (body.price !== undefined) {
      updates.push(`price = $${paramIndex}`);
      values.push(body.price);
      paramIndex++;
    }
    if (body.status !== undefined) {
      updates.push(`status = $${paramIndex}`);
      values.push(body.status);
      paramIndex++;
    }

    if (updates.length === 0) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(id);
    const query = `UPDATE ads SET ${updates.join(", ")} WHERE id = $${paramIndex} RETURNING *`;

    const result = await sql(query, values);

    if (result.length === 0) {
      return Response.json({ error: "Ad not found" }, { status: 404 });
    }

    return Response.json({ ad: result[0] });
  } catch (error) {
    console.error("Error updating ad:", error);
    return Response.json({ error: "Failed to update ad" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    const result = await sql`
      DELETE FROM ads WHERE id = ${id}
      RETURNING id
    `;

    if (result.length === 0) {
      return Response.json({ error: "Ad not found" }, { status: 404 });
    }

    return Response.json({ message: "Ad deleted successfully" });
  } catch (error) {
    console.error("Error deleting ad:", error);
    return Response.json({ error: "Failed to delete ad" }, { status: 500 });
  }
}
