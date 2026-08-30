import { db } from "@/src/prisma/db";

function getSessionToken(request: Request) {
  const cookieHeader = request.headers.get("cookie");

  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";");

  const sessionCookie = cookies.find((cookie) =>
    cookie.trim().startsWith("collegefinder_session=")
  );

  if (!sessionCookie) {
    return null;
  }

  return sessionCookie
    .trim()
    .slice("collegefinder_session=".length);
}

export async function GET(request: Request) {
  try {
    const token = getSessionToken(request);

    if (!token) {
      return Response.json(
        {
          success: false,
          user: null,
        },
        { status: 401 }
      );
    }

    const sessions = await db.orm.public.Session.all();

    const session = sessions.find(
      (item) => item.token === token
    );

    if (!session) {
      return Response.json(
        {
          success: false,
          user: null,
        },
        { status: 401 }
      );
    }

    if (
      new Date(session.expiresAt).getTime() <=
      Date.now()
    ) {
      return Response.json(
        {
          success: false,
          user: null,
          error: "Session expired",
        },
        { status: 401 }
      );
    }

    const users = await db.orm.public.User.all();

    const user = users.find(
      (item) => item.id === session.userId
    );

    if (!user) {
      return Response.json(
        {
          success: false,
          user: null,
        },
        { status: 401 }
      );
    }

    return Response.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Failed to get current user:", error);

    return Response.json(
      {
        success: false,
        user: null,
        error: "Failed to get current user",
      },
      { status: 500 }
    );
  }
}