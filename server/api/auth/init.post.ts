import { sql } from '@vercel/postgres';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { username, masterHash } = body;

  // Validate input
  if (!username || !masterHash) {
    throw createError({
      statusCode: 400,
      message: 'Username and master hash are required'
    });
  }

  // Check if username already exists
  try {
    const existing = await sql`
      SELECT id FROM users WHERE username = ${username}
    `;

    if (existing.rows.length > 0) {
      throw createError({
        statusCode: 409,
        message: 'Username already exists'
      });
    }

    // Create new user
    const result = await sql`
      INSERT INTO users (username, master_hash, encrypted_platforms)
      VALUES (${username}, ${masterHash}, NULL)
      RETURNING id, username, created_at
    `;

    return {
      success: true,
      user: result.rows[0]
    };

  } catch (error: any) {
    // If it's our custom error, rethrow it
    if (error.statusCode) throw error;
    
    // Otherwise, internal server error
    throw createError({
      statusCode: 500,
      message: 'Failed to create user'
    });
  }
});