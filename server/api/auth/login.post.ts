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

  try {
    // Find user by username and master_hash
    const result = await sql`
      SELECT id, username, encrypted_platforms, created_at
      FROM users
      WHERE username = ${username} AND master_hash = ${masterHash}
    `;

    if (result.rows.length === 0) {
      throw createError({
        statusCode: 401,
        message: 'Invalid username or password'
      });
    }

    const user = result.rows[0];

    return {
      success: true,
      user: {
        id: user.id,
        username: user.username,
        encryptedPlatforms: user.encrypted_platforms,
        createdAt: user.created_at
      }
    };

  } catch (error: any) {
    if (error.statusCode) throw error;
    
    throw createError({
      statusCode: 500,
      message: 'Failed to login'
    });
  }
});