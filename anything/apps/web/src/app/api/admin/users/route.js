import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Helper to check if user is admin (you can extend this logic)
async function isAdmin(session) {
  if (!session?.user?.email) return false;
  // For now, check if email is in admin list or has admin role
  // You can extend this to check a database role
  const adminEmails = process.env.ADMIN_EMAILS?.split(",") || [];
  return adminEmails.includes(session.user.email);
}

export async function GET(request) {
  try {
    const session = await auth();
    if (!(await isAdmin(session))) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const users = await sql`
      SELECT id, email, name, phone, created_at, updated_at
      FROM users
      ORDER BY created_at DESC
    `;

    return Response.json({ users });
  } catch (error) {
    console.error("Error fetching users:", error);
    return Response.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!(await isAdmin(session))) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { email, name, phone, password_hash } = body;

    if (!email) {
      return Response.json({ error: "Email is required" }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO users (email, name, phone, password_hash)
      VALUES (${email}, ${name || null}, ${phone || null}, ${password_hash || ""})
      RETURNING id, email, name, phone, created_at
    `;

    return Response.json({ user: result[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating user:", error);
    return Response.json({ error: "Failed to create user" }, { status: 500 });
  }
}
