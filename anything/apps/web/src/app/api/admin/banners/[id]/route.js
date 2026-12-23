import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function isAdmin(session) {
  if (!session?.user?.email) return false;
  const adminEmails = process.env.ADMIN_EMAILS?.split(",") || [];
  return adminEmails.includes(session.user.email);
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!(await isAdmin(session))) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = params;
    const body = await request.json();

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (body.image_url !== undefined) {
      updates.push(`image_url = $${paramIndex}`);
      values.push(body.image_url);
      paramIndex++;
    }
    if (body.link_url !== undefined) {
      updates.push(`link_url = $${paramIndex}`);
      values.push(body.link_url);
      paramIndex++;
    }
    if (body.position !== undefined) {
      updates.push(`position = $${paramIndex}`);
      values.push(body.position);
      paramIndex++;
    }
    if (body.active !== undefined) {
      updates.push(`active = $${paramIndex}`);
      values.push(body.active);
      paramIndex++;
    }

    if (updates.length === 0) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(id);
    const query = `UPDATE banners SET ${updates.join(", ")} WHERE id = $${paramIndex} RETURNING *`;

    const result = await sql(query, values);

    if (result.length === 0) {
      return Response.json({ error: "Banner not found" }, { status: 404 });
    }

    return Response.json({ banner: result[0] });
  } catch (error) {
    console.error("Error updating banner:", error);
    return Response.json({ error: "Failed to update banner" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!(await isAdmin(session))) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = params;

    const result = await sql`
      DELETE FROM banners WHERE id = ${id}
      RETURNING id
    `;

    if (result.length === 0) {
      return Response.json({ error: "Banner not found" }, { status: 404 });
    }

    return Response.json({ message: "Banner deleted successfully" });
  } catch (error) {
    console.error("Error deleting banner:", error);
    return Response.json({ error: "Failed to delete banner" }, { status: 500 });
  }
}
