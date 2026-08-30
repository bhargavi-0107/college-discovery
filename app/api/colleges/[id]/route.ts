import { db } from "@/src/prisma/db";

function getSessionToken(request: Request) {
  const cookieHeader = request.headers.get("cookie");

  if (!cookieHeader) {
    return null;
  }

  const sessionCookie = cookieHeader
    .split(";")
    .find((cookie) =>
      cookie.trim().startsWith("collegefinder_session=")
    );

  if (!sessionCookie) {
    return null;
  }

  return sessionCookie
    .trim()
    .slice("collegefinder_session=".length);
}

async function getCurrentUser(request: Request) {
  const token = getSessionToken(request);

  if (!token) {
    return null;
  }

  const sessions = await db.orm.public.Session.all();

  const session = sessions.find(
    (item) => item.token === token
  );

  if (!session) {
    return null;
  }

  if (
    new Date(session.expiresAt).getTime() <=
    Date.now()
  ) {
    return null;
  }

  const users = await db.orm.public.User.all();

  return (
    users.find(
      (user) => user.id === session.userId
    ) ?? null
  );
}

async function isAdmin(request: Request) {
  const user = await getCurrentUser(request);

  if (!user) {
    return false;
  }

  const adminEmail =
    process.env.ADMIN_EMAIL
      ?.trim()
      .toLowerCase();

  return (
    Boolean(adminEmail) &&
    user.email.toLowerCase() === adminEmail
  );
}

export async function GET(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await params;
    const collegeId = Number(id);

    if (Number.isNaN(collegeId)) {
      return Response.json(
        {
          success: false,
          error: "Invalid college ID.",
        },
        { status: 400 }
      );
    }

    const colleges =
      await db.orm.public.College.all();

    const college = colleges.find(
      (item) => item.id === collegeId
    );

    if (!college) {
      return Response.json(
        {
          success: false,
          error: "College not found.",
        },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: college,
    });
  } catch (error) {
    console.error(
      "Failed to fetch college:",
      error
    );

    return Response.json(
      {
        success: false,
        error: "Failed to fetch college.",
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const admin = await isAdmin(request);

    if (!admin) {
      return Response.json(
        {
          success: false,
          error:
            "You are not authorized to edit colleges.",
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const collegeId = Number(id);

    if (Number.isNaN(collegeId)) {
      return Response.json(
        {
          success: false,
          error: "Invalid college ID.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const location = String(body.location ?? "").trim();
    const state = String(body.state ?? "").trim();

    const fees = Number(body.fees);
    const rating = Number(body.rating);

    const description =
      String(body.description ?? "").trim();

    const nirfRank =
      body.nirfRank === "" ||
      body.nirfRank === null ||
      body.nirfRank === undefined
        ? null
        : Number(body.nirfRank);

    const averagePackage =
      body.averagePackage === "" ||
      body.averagePackage === null ||
      body.averagePackage === undefined
        ? null
        : Number(body.averagePackage);

    const highestPackage =
      body.highestPackage === "" ||
      body.highestPackage === null ||
      body.highestPackage === undefined
        ? null
        : Number(body.highestPackage);

    const entranceExam =
      String(body.entranceExam ?? "").trim() || null;

    const eligibility =
      String(body.eligibility ?? "").trim() || null;

    const admissionProcess =
      String(body.admissionProcess ?? "").trim() || null;

    const applicationMode =
      String(body.applicationMode ?? "").trim() || null;

    if (
      !name ||
      !location ||
      !state ||
      Number.isNaN(fees) ||
      Number.isNaN(rating)
    ) {
      return Response.json(
        {
          success: false,
          error:
            "Name, location, state, fees and rating are required.",
        },
        { status: 400 }
      );
    }

    if (fees < 0) {
      return Response.json(
        {
          success: false,
          error: "Fees cannot be negative.",
        },
        { status: 400 }
      );
    }

    if (rating < 0 || rating > 5) {
      return Response.json(
        {
          success: false,
          error:
            "Rating must be between 0 and 5.",
        },
        { status: 400 }
      );
    }

    if (
      nirfRank !== null &&
      (!Number.isFinite(nirfRank) ||
        nirfRank <= 0)
    ) {
      return Response.json(
        {
          success: false,
          error:
            "NIRF rank must be a positive number.",
        },
        { status: 400 }
      );
    }

    if (
      averagePackage !== null &&
      (!Number.isFinite(averagePackage) ||
        averagePackage < 0)
    ) {
      return Response.json(
        {
          success: false,
          error:
            "Average package must be a valid positive number.",
        },
        { status: 400 }
      );
    }

    if (
      highestPackage !== null &&
      (!Number.isFinite(highestPackage) ||
        highestPackage < 0)
    ) {
      return Response.json(
        {
          success: false,
          error:
            "Highest package must be a valid positive number.",
        },
        { status: 400 }
      );
    }

    const colleges =
      await db.orm.public.College.all();

    const currentCollege = colleges.find(
      (item) => item.id === collegeId
    );

    if (!currentCollege) {
      return Response.json(
        {
          success: false,
          error: "College not found.",
        },
        { status: 404 }
      );
    }

    const duplicate = colleges.find(
      (college) =>
        college.id !== collegeId &&
        college.name.toLowerCase() ===
          name.toLowerCase()
    );

    if (duplicate) {
      return Response.json(
        {
          success: false,
          error:
            "Another college with this name already exists.",
        },
        { status: 409 }
      );
    }

    const updatedCollege =
      await db.orm.public.College
        .where({ id: collegeId })
        .update({
          name,
          location,
          state,
          fees,
          rating,
          description:
            description || null,
          nirfRank,
          averagePackage,
          highestPackage,
          entranceExam,
          eligibility,
          admissionProcess,
          applicationMode,
        });

    return Response.json({
      success: true,
      data: updatedCollege,
    });
  } catch (error) {
    console.error(
      "Failed to update college:",
      error
    );

    return Response.json(
      {
        success: false,
        error:
          "Failed to update college.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const admin = await isAdmin(request);

    if (!admin) {
      return Response.json(
        {
          success: false,
          error:
            "You are not authorized to delete colleges.",
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const collegeId = Number(id);

    if (Number.isNaN(collegeId)) {
      return Response.json(
        {
          success: false,
          error: "Invalid college ID.",
        },
        { status: 400 }
      );
    }

    const colleges =
      await db.orm.public.College.all();

    const college = colleges.find(
      (item) => item.id === collegeId
    );

    if (!college) {
      return Response.json(
        {
          success: false,
          error: "College not found.",
        },
        { status: 404 }
      );
    }

    await db.orm.public.College
      .where({ id: collegeId })
      .delete();

    return Response.json({
      success: true,
      message:
        "College deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Failed to delete college:",
      error
    );

    return Response.json(
      {
        success: false,
        error:
          "Could not delete college. It may have related courses, placements, favorites, or other records.",
      },
      { status: 500 }
    );
  }
}