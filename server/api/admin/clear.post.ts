import { sql } from '@vercel/postgres';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { adminPassword } = body;

  // Check admin password from environment
  const correctPassword = process.env.ADMIN_PASSWORD;

  if (!correctPassword) {
    throw createError({
      statusCode: 500,
      message: 'Admin password not configured'
    });
  }

  if (adminPassword !== correctPassword) {
    throw createError({
      statusCode: 401,
      message: 'Invalid admin password'
    });
  }

  try {
    // Delete all users
    const result = await sql`DELETE FROM users`;

    return {
      success: true,
      message: `Database cleared. ${result.rowCount} users deleted.`
    };

  } catch (error: any) {
    console.error('Clear DB error:', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to clear database'
    });
  }
});