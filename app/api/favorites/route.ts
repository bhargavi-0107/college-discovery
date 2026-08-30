import { db } from "@/src/prisma/db";

function getSessionToken(request: Request) {
  const cookieHeader = request.headers.get("cookie");

  if (!cookieHeader) return null;

  const cookie = cookieHeader
    .split(";")
    .find((item) =>
      item.trim().startsWith("collegefinder_session=")
    );

  if (!cookie) return null;

  return cookie
    .trim()
    .slice("collegefinder_session=".length);
}

async function getCurrentUser(request: Request) {
  const token = getSessionToken(request);

  if (!token) return null;

  const sessions = await db.orm.public.Session.all();

  const session = sessions.find(
    (item) => item.token === token
  );

  if (!session) return null;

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

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return Response.json(
        {
          success: false,
          error: "Please sign in first",
        },
        { status: 401 }
      );
    }

    const favorites =
      await db.orm.public.Favorite.all();

    const userFavorites = favorites.filter(
      (favorite) => favorite.userId === user.id
    );

    return Response.json({
      success: true,
      data: userFavorites,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        success: false,
        error: "Failed to fetch favorites",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return Response.json(
        {
          success: false,
          error: "Please sign in first",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const collegeId = Number(body.collegeId);

    if (Number.isNaN(collegeId)) {
      return Response.json(
        {
          success: false,
          error: "Invalid college ID",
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
          error: "College not found",
        },
        { status: 404 }
      );
    }

    const favorites =
      await db.orm.public.Favorite.all();

    const existing = favorites.find(
      (favorite) =>
        favorite.userId === user.id &&
        favorite.collegeId === collegeId
    );

    if (existing) {
      await db.orm.public.Favorite
        .where({ id: existing.id })
        .delete();

      return Response.json({
        success: true,
        saved: false,
      });
    }

    await db.orm.public.Favorite.create({
      userId: user.id,
      collegeId,
    });

    return Response.json({
      success: true,
      saved: true,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        success: false,
        error: "Failed to update favorite",
      },
      { status: 500 }
    );
  }
}