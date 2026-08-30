import { db } from "@/src/prisma/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const collegeId = Number(id);

    if (Number.isNaN(collegeId)) {
      return Response.json(
        {
          success: false,
          error: "Invalid college ID",
        },
        { status: 400 }
      );
    }

    const placements = await db.orm.public.Placement.all();

    const collegePlacements = placements
      .filter((placement) => placement.collegeId === collegeId)
      .sort((a, b) => b.year - a.year);

    return Response.json({
      success: true,
      data: collegePlacements,
    });
  } catch (error) {
    console.error("Failed to fetch placements:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to fetch placements",
      },
      { status: 500 }
    );
  }
}
