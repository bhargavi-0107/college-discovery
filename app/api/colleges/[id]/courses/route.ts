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

    const courses = await db.orm.public.Course.all();

    const collegeCourses = courses.filter(
      (course) => course.collegeId === collegeId
    );

    return Response.json({
      success: true,
      data: collegeCourses,
    });
  } catch (error) {
    console.error("Failed to fetch courses:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to fetch courses",
      },
      { status: 500 }
    );
  }
}