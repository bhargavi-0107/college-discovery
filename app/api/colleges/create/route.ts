import { db } from "@/src/prisma/db";

function getSessionToken(request: Request) {
  const cookieHeader = request.headers.get("cookie");

  if (!cookieHeader) {
    return null;
  }

  const sessionCookie = cookieHeader
    .split(";")
    .find((cookie) =>
      cookie
        .trim()
        .startsWith("collegefinder_session=")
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

  const sessions =
    await db.orm.public.Session.all();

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

  const users =
    await db.orm.public.User.all();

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

export async function POST(
  request: Request
) {
  try {
    const admin = await isAdmin(request);

    if (!admin) {
      return Response.json(
        {
          success: false,
          error:
            "You are not authorized to add colleges.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    const name = String(
      body.name ?? ""
    ).trim();

    const location = String(
      body.location ?? ""
    ).trim();

    const state = String(
      body.state ?? ""
    ).trim();

    const fees = Number(body.fees);
    const rating = Number(body.rating);

    const description = String(
      body.description ?? ""
    ).trim();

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
      String(
        body.entranceExam ?? ""
      ).trim() || null;

    const eligibility =
      String(
        body.eligibility ?? ""
      ).trim() || null;

    const admissionProcess =
      String(
        body.admissionProcess ?? ""
      ).trim() || null;

    const applicationMode =
      String(
        body.applicationMode ?? ""
      ).trim() || null;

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
          error:
            "Fees cannot be negative.",
        },
        { status: 400 }
      );
    }

    if (
      rating < 0 ||
      rating > 5
    ) {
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
      (Number.isNaN(nirfRank) ||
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
      (Number.isNaN(averagePackage) ||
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
      (Number.isNaN(highestPackage) ||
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

    const duplicate =
      colleges.find(
        (college) =>
          college.name
            .toLowerCase() ===
          name.toLowerCase()
      );

    if (duplicate) {
      return Response.json(
        {
          success: false,
          error:
            "A college with this name already exists.",
        },
        { status: 409 }
      );
    }

    const college =
      await db.orm.public.College.create({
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

    return Response.json(
      {
        success: true,
        data: college,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Failed to create college:",
      error
    );

    return Response.json(
      {
        success: false,
        error:
          "Failed to create college.",
      },
      { status: 500 }
    );
  }
}