import { db } from "@/src/prisma/db";
import {
  createSessionToken,
  getSessionExpiry,
  verifyPassword,
} from "@/src/lib/auth";

export async function POST(
  request: Request
) {
  try {
    const body = await request.json();

    const email = String(
      body.email ?? ""
    )
      .trim()
      .toLowerCase();

    const password = String(
      body.password ?? ""
    );

    if (!email || !password) {
      return Response.json(
        {
          success: false,
          error:
            "Email and password are required",
        },
        { status: 400 }
      );
    }

    const users =
      await db.orm.public.User.all();

    const user = users.find(
      (item) =>
        item.email.toLowerCase() ===
        email
    );

    if (!user) {
      return Response.json(
        {
          success: false,
          error:
            "Invalid email or password",
        },
        { status: 401 }
      );
    }

    const passwordValid =
      verifyPassword(
        password,
        user.passwordHash
      );

    if (!passwordValid) {
      return Response.json(
        {
          success: false,
          error:
            "Invalid email or password",
        },
        { status: 401 }
      );
    }

    const token =
      createSessionToken();

    const expiresAt =
      getSessionExpiry();

    await db.orm.public.Session.create({
      token,
      expiresAt,
      userId: user.id,
    });

    const response =
      Response.json({
        success: true,
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });

    response.headers.append(
      "Set-Cookie",
      [
        `collegefinder_session=${token}`,
        "Path=/",
        "HttpOnly",
        "SameSite=Lax",
        `Max-Age=${7 * 24 * 60 * 60}`,
        process.env.NODE_ENV ===
        "production"
          ? "Secure"
          : "",
      ]
        .filter(Boolean)
        .join("; ")
    );

    return response;
  } catch (error) {
    console.error(
      "Signin failed:",
      error
    );

    return Response.json(
      {
        success: false,
        error:
          "Failed to sign in",
      },
      { status: 500 }
    );
  }
}