"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SigninPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/signin",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.error ||
            "Invalid email or password"
        );
        return;
      }

      router.push("/");
    } catch (error) {
      console.error(
        "Signin error:",
        error
      );

      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fb] px-6 py-10 text-black">

      <div className="w-full max-w-md">

        {/* LOGO */}

        <Link
          href="/"
          className="mx-auto flex w-fit items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#243b6b] text-lg font-bold text-white">
            C
          </div>

          <div>
            <p className="text-[17px] font-bold text-black">
              College
              <span className="text-[#243b6b]">
                Finder
              </span>
            </p>

            <p className="text-[9px] uppercase tracking-[0.22em] text-black">
              Find your future
            </p>
          </div>
        </Link>

        {/* CARD */}

        <div className="mt-8 rounded-2xl border border-[#cfd5df] bg-white p-8 shadow-sm">

          <div className="text-center">

            <h1 className="text-3xl font-bold text-black">
              Welcome back
            </h1>

            <p className="mt-2 text-sm text-black">
              Sign in to your CollegeFinder account.
            </p>

          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >

            {/* EMAIL */}

            <div>

              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-black"
              >
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="w-full rounded-lg border border-[#cfd5df] bg-white px-4 py-3 text-sm text-black caret-black outline-none placeholder:text-[#777777] focus:border-[#243b6b] focus:ring-2 focus:ring-[#243b6b]/10"
              />

            </div>

            {/* PASSWORD */}

            <div>

              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-black"
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full rounded-lg border border-[#cfd5df] bg-white px-4 py-3 text-sm text-black caret-black outline-none placeholder:text-[#777777] focus:border-[#243b6b] focus:ring-2 focus:ring-[#243b6b]/10"
              />

            </div>

            {/* ERROR */}

            {error && (
              <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-black">
                {error}
              </div>
            )}

            {/* SIGN IN BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#243b6b] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1b2f58] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Signing in..."
                : "Sign in"}
            </button>

          </form>

          {/* SIGN UP */}

          <p className="mt-6 text-center text-sm text-black">

            Don&apos;t have an account?{" "}

            <Link
              href="/signup"
              className="font-semibold text-[#243b6b] hover:underline"
            >
              Create account
            </Link>

          </p>

          {/* BACK */}

          <div className="mt-5 text-center">

            <Link
              href="/"
              className="text-xs text-black hover:text-[#243b6b]"
            >
              ← Back to CollegeFinder
            </Link>

          </div>

        </div>

      </div>

    </main>
  );
}