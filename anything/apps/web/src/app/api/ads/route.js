import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const layout = searchParams.get("layout") || "grid";
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    let query = `
      SELECT 
        a.id, a.title, a.description, a.price, a.currency, 
        a.images, a.rating, a.created_at, a.status,
        c.name as category_name, c.slug as category_slug,
        u.name as user_name, u.phone as user_phone
      FROM ads a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.status = 'approved'
    `;

    const params = [];
    let paramIndex = 1;

    if (category) {
      query += ` AND c.slug = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (search) {
      query += ` AND (LOWER(a.title) LIKE LOWER($${paramIndex}) OR LOWER(a.description) LIKE LOWER($${paramIndex}))`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ` ORDER BY a.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const ads = await sql(query, params);

    return Response.json({ ads, layout });
  } catch (error) {
    console.error("Error fetching ads:", error);
    return Response.json({ error: "Failed to fetch ads" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, category_id, price, currency, images } = body;

    if (!title || !description || !category_id) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Get user by email
    const users = await sql`
      SELECT id FROM users WHERE email = ${session.user.email}
    `;

    let userId;
    if (users.length === 0) {
      // Create user if doesn't exist
      const newUsers = await sql`
        INSERT INTO users (email, name)
        VALUES (${session.user.email}, ${session.user.name || session.user.email})
        RETURNING id
      `;
      userId = newUsers[0].id;
    } else {
      userId = users[0].id;
    }

    const result = await sql`
      INSERT INTO ads (user_id, title, description, category_id, price, currency, images, status)
      VALUES (${userId}, ${title}, ${description}, ${category_id}, ${price || null}, ${currency || "KWD"}, ${JSON.stringify(images || [])}, 'pending')
      RETURNING *
    `;

    return Response.json({ ad: result[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating ad:", error);
    return Response.json({ error: "Failed to create ad" }, { status: 500 });
  }
}
