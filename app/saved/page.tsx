"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type College = {
  id: number;
  name: string;
  location: string;
  state: string;
  rating: number;
  nirfRank: number | null;
  fees: number;
  averagePackage: number | null;
  highestPackage: number | null;
  description: string | null;
};

type Favorite = {
  collegeId: number;
};

export default function SavedCollegesPage() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [signedOut, setSignedOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSavedColleges() {
      try {
        const favoritesResponse =
          await fetch("/api/favorites");

        if (favoritesResponse.status === 401) {
          setSignedOut(true);
          return;
        }

        if (!favoritesResponse.ok) {
          throw new Error("Failed to load favorites");
        }

        const favoritesResult =
          await favoritesResponse.json();

        const collegesResponse =
          await fetch("/api/colleges");

        if (!collegesResponse.ok) {
          throw new Error("Failed to load colleges");
        }

        const collegesResult =
          await collegesResponse.json();

        const favoriteIds = new Set(
          (favoritesResult.data as Favorite[]).map(
            (favorite) => favorite.collegeId
          )
        );

        const savedColleges =
          (collegesResult.data as College[]).filter(
            (college) => favoriteIds.has(college.id)
          );

        setColleges(savedColleges);
      } catch (error) {
        console.error(
          "Failed to load saved colleges:",
          error
        );

        setError(
          "Failed to load saved colleges. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }

    loadSavedColleges();
  }, []);

  async function removeFavorite(
    collegeId: number
  ) {
    try {
      const response = await fetch(
        "/api/favorites",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            collegeId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Failed to remove"
        );
      }

      setColleges((current) =>
        current.filter(
          (college) => college.id !== collegeId
        )
      );
    } catch (error) {
      console.error(
        "Failed to remove favorite:",
        error
      );

      setError(
        "Failed to remove college. Please try again."
      );
    }
  }

  function formatMoney(value: number | null) {
    if (value === null) {
      return "—";
    }

    if (value >= 10000000) {
      return `₹${(
        value / 10000000
      ).toFixed(1)} Cr`;
    }

    if (value >= 100000) {
      return `₹${(
        value / 100000
      ).toFixed(1)} L`;
    }

    return `₹${value.toLocaleString("en-IN")}`;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fb] text-[#172033]">

      {/* NAVBAR */}

      <header className="border-b border-[#e5e8ee] bg-white">

        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-6 lg:px-10">

          <Link
            href="/"
            className="flex items-center gap-3"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#243b6b] text-lg font-bold text-white">
              C
            </div>

            <div>

              <p className="text-[17px] font-bold">
                College
                <span className="text-[#243b6b]">
                  Finder
                </span>
              </p>

              <p className="text-[9px] uppercase tracking-[0.22em] text-[#8a91a0]">
                Find your future
              </p>

            </div>

          </Link>

          <Link
            href="/"
            className="text-sm font-semibold text-[#243b6b]"
          >
            ← Back to colleges
          </Link>

        </div>

      </header>

      {/* CONTENT */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
          Your collection
        </p>

        <h1 className="mt-2 text-4xl font-bold md:text-5xl">
          Saved Colleges
        </h1>

        <p className="mt-3 text-sm text-[#737b8a]">
          Colleges you saved for later.
        </p>

        {/* LOADING */}

        {loading && (
          <div className="mt-10 rounded-2xl border border-[#e1e5eb] bg-white py-20 text-center">

            <p className="text-sm text-[#737b8a]">
              Loading saved colleges...
            </p>

          </div>
        )}

        {/* SIGNED OUT */}

        {!loading && signedOut && (

          <div className="mt-10 rounded-2xl border border-[#e1e5eb] bg-white py-16 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eef1f6] text-2xl">
              🔒
            </div>

            <h2 className="mt-5 text-xl font-bold">
              Sign in to view saved colleges
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-[#737b8a]">
              Your saved colleges are connected to your account.
            </p>

            <Link
              href="/signin"
              className="mt-6 inline-block rounded-lg bg-[#243b6b] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1b2f58]"
            >
              Sign in
            </Link>

          </div>
        )}

        {/* ERROR */}

        {!loading && !signedOut && error && (

          <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

            <p className="font-semibold text-red-700">
              {error}
            </p>

          </div>
        )}

        {/* EMPTY */}

        {!loading &&
          !signedOut &&
          !error &&
          colleges.length === 0 && (

            <div className="mt-10 rounded-2xl border border-dashed border-[#ccd2dc] bg-white py-20 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eef1f6] text-2xl">
                ♡
              </div>

              <h2 className="mt-5 text-xl font-bold">
                No saved colleges yet
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm text-[#737b8a]">
                Browse colleges and save the ones you want to compare later.
              </p>

              <Link
                href="/"
                className="mt-6 inline-block rounded-lg bg-[#243b6b] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1b2f58]"
              >
                Browse colleges
              </Link>

            </div>
          )}

        {/* SAVED COLLEGES */}

        {!loading &&
          !signedOut &&
          !error &&
          colleges.length > 0 && (

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              {colleges.map((college) => (

                <article
                  key={college.id}
                  className="overflow-hidden rounded-2xl border border-[#e1e5eb] bg-white transition hover:-translate-y-1 hover:shadow-lg"
                >

                  {/* IMAGE PLACEHOLDER */}

                  <div className="relative flex h-32 items-center justify-center bg-[#e4e9f1]">

                    {college.nirfRank && (

                      <span className="absolute left-4 top-4 rounded-md bg-white px-3 py-1.5 text-xs font-bold text-[#243b6b] shadow-sm">
                        NIRF #{college.nirfRank}
                      </span>

                    )}

                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-2xl font-bold text-[#243b6b] shadow-sm">
                      {college.name.charAt(0)}
                    </div>

                  </div>

                  {/* CARD */}

                  <div className="p-5">

                    <div className="flex items-start justify-between gap-3">

                      <div>

                        <h2 className="text-lg font-bold">
                          {college.name}
                        </h2>

                        <p className="mt-1 text-xs text-[#858c99]">
                          {college.location},{" "}
                          {college.state}
                        </p>

                      </div>

                      <span className="rounded-lg bg-[#fff8e8] px-2.5 py-1.5 text-xs font-bold text-[#9a741f]">
                        ★ {college.rating}
                      </span>

                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#edf0f4] py-4">

                      <div>

                        <p className="text-[10px] uppercase tracking-wider text-[#9aa1ad]">
                          Annual fees
                        </p>

                        <p className="mt-1 text-sm font-bold">
                          {formatMoney(
                            college.fees
                          )}
                        </p>

                      </div>

                      <div>

                        <p className="text-[10px] uppercase tracking-wider text-[#9aa1ad]">
                          Avg. package
                        </p>

                        <p className="mt-1 text-sm font-bold">
                          {formatMoney(
                            college.averagePackage
                          )}
                        </p>

                      </div>

                      <div>

                        <p className="text-[10px] uppercase tracking-wider text-[#9aa1ad]">
                          Highest
                        </p>

                        <p className="mt-1 text-sm font-bold">
                          {formatMoney(
                            college.highestPackage
                          )}
                        </p>

                      </div>

                      <div>

                        <p className="text-[10px] uppercase tracking-wider text-[#9aa1ad]">
                          Rating
                        </p>

                        <p className="mt-1 text-sm font-bold">
                          {college.rating} / 5
                        </p>

                      </div>

                    </div>

                    <div className="flex gap-2">

                      <Link
                        href={`/colleges/${college.id}`}
                        className="flex-1 rounded-lg bg-[#243b6b] px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-[#1b2f58]"
                      >
                        View details
                      </Link>

                      <button
                        onClick={() =>
                          removeFavorite(
                            college.id
                          )
                        }
                        className="rounded-lg border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Remove
                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          )}

      </section>

    </main>
  );
}