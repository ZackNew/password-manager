import { sql } from '@vercel/postgres';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { username, masterHash, encryptedPlatforms } = body;

  // Validate input
  if (!username || !masterHash || !encryptedPlatforms) {
    throw createError({
      statusCode: 400,
      message: 'Username, master hash, and encrypted platforms are required'
    });
  }

  try {
    // Update platforms for authenticated user
    const result = await sql`
      UPDATE users
      SET encrypted_platforms = ${encryptedPlatforms}
      WHERE username = ${username} AND master_hash = ${masterHash}
      RETURNING id, username
    `;

    if (result.rows.length === 0) {
      throw createError({
        statusCode: 401,
        message: 'Invalid username or password'
      });
    }

    return {
      success: true,
      message: 'Platforms updated successfully'
    };

  } catch (error: any) {
    if (error.statusCode) throw error;
    
    throw createError({
      statusCode: 500,
      message: 'Failed to update platforms'
    });
  }
});