import { db } from "@/src/prisma/db";
import { hashPassword } from "@/src/lib/auth";

export async function POST(
  request: Request
) {
  try {
    const body = await request.json();

    const name = String(
      body.name ?? ""
    ).trim();

    const email = String(
      body.email ?? ""
    )
      .trim()
      .toLowerCase();

    const password = String(
      body.password ?? ""
    );

    if (
      !name ||
      !email ||
      !password
    ) {
      return Response.json(
        {
          success: false,
          error:
            "Name, email and password are required",
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        {
          success: false,
          error:
            "Password must be at least 6 characters",
        },
        { status: 400 }
      );
    }

    const users =
      await db.orm.public.User.all();

    const existingUser =
      users.find(
        (user) =>
          user.email.toLowerCase() ===
          email
      );

    if (existingUser) {
      return Response.json(
        {
          success: false,
          error:
            "An account with this email already exists",
        },
        { status: 409 }
      );
    }

    const passwordHash =
      hashPassword(password);

    const user =
      await db.orm.public.User.create({
        name,
        email,
        passwordHash,
      });

    return Response.json(
      {
        success: true,
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Signup failed:",
      error
    );

    return Response.json(
      {
        success: false,
        error:
          "Failed to create account",
      },
      { status: 500 }
    );
  }
}