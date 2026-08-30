import { db } from "@/src/prisma/db";

export async function GET() {
  try {
    const colleges = await db.orm.public.College.all();

    return Response.json({
      success: true,
      data: colleges,
    });
  } catch (error) {
    console.error("Failed to fetch colleges:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to fetch colleges",
      },
      { status: 500 }
    );
  }
}