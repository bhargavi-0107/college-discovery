"use client";

import { useState } from "react";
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

type Recommendation = College & {
  score: number;
  reasons: string[];
};

const states = [
  "Any State",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
];

export default function RecommendPage() {
  const [budget, setBudget] = useState("250000");
  const [minimumRating, setMinimumRating] = useState("4");
  const [preferredState, setPreferredState] =
    useState("Any State");
  const [minimumPackage, setMinimumPackage] =
    useState("1000000");

  const [recommendations, setRecommendations] =
    useState<Recommendation[]>([]);

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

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

  async function getRecommendations() {
    setLoading(true);
    setError("");
    setSearched(true);

    try {
      const response = await fetch("/api/colleges");

      if (!response.ok) {
        throw new Error(
          "Failed to fetch college data"
        );
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(
          "College data could not be loaded"
        );
      }

      const colleges = result.data as College[];

      const budgetValue = Number(budget);
      const ratingValue = Number(minimumRating);
      const packageValue = Number(minimumPackage);

      const scored = colleges
        .map((college) => {
          let score = 0;
          const reasons: string[] = [];

          // Budget
          if (college.fees <= budgetValue) {
            score += 30;
            reasons.push("Fits your budget");
          } else {
            const difference =
              college.fees - budgetValue;

            if (
              difference <=
              budgetValue * 0.15
            ) {
              score += 12;
              reasons.push(
                "Slightly above your budget"
              );
            }
          }

          // Rating
          if (
            college.rating >= ratingValue
          ) {
            score += 25;
            reasons.push(
              `Rating ${college.rating}/5`
            );
          } else if (
            college.rating >=
            ratingValue - 0.3
          ) {
            score += 10;
          }

          // State
          if (
            preferredState ===
            "Any State"
          ) {
            score += 10;
          } else if (
            college.state ===
            preferredState
          ) {
            score += 20;
            reasons.push(
              `Located in ${college.state}`
            );
          }

          // Average package
          if (
            (college.averagePackage ?? 0) >=
            packageValue
          ) {
            score += 20;
            reasons.push(
              `Average package ${formatMoney(
                college.averagePackage
              )}`
            );
          }

          // NIRF
          if (
            college.nirfRank !== null
          ) {
            if (college.nirfRank <= 10) {
              score += 10;
              reasons.push(
                `NIRF rank #${college.nirfRank}`
              );
            } else if (
              college.nirfRank <= 25
            ) {
              score += 5;
            }
          }

          return {
            ...college,
            score,
            reasons,
          };
        })
        .filter(
          (college) =>
            college.score > 0
        )
        .sort(
          (a, b) =>
            b.score - a.score
        )
        .slice(0, 5);

      setRecommendations(scored);
    } catch (error) {
      console.error(
        "Recommendation error:",
        error
      );

      setError(
        "Unable to generate recommendations. Please try again."
      );
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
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

          <div className="flex items-center gap-4">

            <Link
              href="/saved"
              className="text-sm font-semibold text-[#4f5665] hover:text-[#243b6b]"
            >
              Saved
            </Link>

            <Link
              href="/"
              className="rounded-lg border border-[#dfe3eb] px-4 py-2.5 text-sm font-semibold text-[#243b6b]"
            >
              ← Colleges
            </Link>

          </div>

        </div>

      </header>

      {/* HERO */}

      <section className="bg-white">

        <div className="mx-auto max-w-5xl px-6 py-16 text-center">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
            Smart recommendations
          </p>

          <h1 className="mt-3 text-4xl font-bold md:text-6xl">
            Find colleges that fit you
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#737b8a] md:text-base">
            Tell us what matters to you and CollegeFinder
            will rank the colleges in your database based on
            your preferences.
          </p>

        </div>

      </section>

      {/* PREFERENCES */}

      <section className="mx-auto max-w-5xl px-6 py-12">

        <div className="rounded-2xl border border-[#e1e5eb] bg-white p-7 shadow-sm md:p-9">

          <h2 className="text-2xl font-bold">
            Your preferences
          </h2>

          <p className="mt-2 text-sm text-[#737b8a]">
            Adjust the preferences below to get personalized
            college matches.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-2">

            {/* BUDGET */}

            <div>

              <label className="mb-2 block text-sm font-semibold">
                Maximum annual fees
              </label>

              <select
                value={budget}
                onChange={(event) =>
                  setBudget(event.target.value)
                }
                className="w-full rounded-lg border border-[#dfe3eb] bg-white px-4 py-3 text-sm outline-none focus:border-[#243b6b]"
              >

                <option value="150000">
                  ₹1.5 L
                </option>

                <option value="200000">
                  ₹2 L
                </option>

                <option value="250000">
                  ₹2.5 L
                </option>

                <option value="300000">
                  ₹3 L
                </option>

                <option value="400000">
                  ₹4 L
                </option>

                <option value="500000">
                  ₹5 L
                </option>

              </select>

            </div>

            {/* RATING */}

            <div>

              <label className="mb-2 block text-sm font-semibold">
                Minimum rating
              </label>

              <select
                value={minimumRating}
                onChange={(event) =>
                  setMinimumRating(
                    event.target.value
                  )
                }
                className="w-full rounded-lg border border-[#dfe3eb] bg-white px-4 py-3 text-sm outline-none focus:border-[#243b6b]"
              >

                <option value="3">
                  3.0+
                </option>

                <option value="3.5">
                  3.5+
                </option>

                <option value="4">
                  4.0+
                </option>

                <option value="4.5">
                  4.5+
                </option>

                <option value="4.8">
                  4.8+
                </option>

              </select>

            </div>

            {/* STATE */}

            <div>

              <label className="mb-2 block text-sm font-semibold">
                Preferred state
              </label>

              <select
                value={preferredState}
                onChange={(event) =>
                  setPreferredState(
                    event.target.value
                  )
                }
                className="w-full rounded-lg border border-[#dfe3eb] bg-white px-4 py-3 text-sm outline-none focus:border-[#243b6b]"
              >

                {states.map((state) => (

                  <option
                    key={state}
                    value={state}
                  >
                    {state}
                  </option>

                ))}

              </select>

            </div>

            {/* PACKAGE */}

            <div>

              <label className="mb-2 block text-sm font-semibold">
                Desired average package
              </label>

              <select
                value={minimumPackage}
                onChange={(event) =>
                  setMinimumPackage(
                    event.target.value
                  )
                }
                className="w-full rounded-lg border border-[#dfe3eb] bg-white px-4 py-3 text-sm outline-none focus:border-[#243b6b]"
              >

                <option value="500000">
                  ₹5 L+
                </option>

                <option value="800000">
                  ₹8 L+
                </option>

                <option value="1000000">
                  ₹10 L+
                </option>

                <option value="1500000">
                  ₹15 L+
                </option>

                <option value="2000000">
                  ₹20 L+
                </option>

                <option value="2500000">
                  ₹25 L+
                </option>

              </select>

            </div>

          </div>

          <button
            onClick={getRecommendations}
            disabled={loading}
            className="mt-8 w-full rounded-lg bg-[#243b6b] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#1b2f58] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Analyzing colleges..."
              : "Find my best colleges →"}
          </button>

        </div>

      </section>

      {/* RESULTS */}

      <section className="mx-auto max-w-5xl px-6 pb-20">

        {error && (

          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>

        )}

        {!loading &&
          searched &&
          !error &&
          recommendations.length === 0 && (

            <div className="rounded-2xl border border-dashed border-[#ccd2dc] bg-white py-16 text-center">

              <h2 className="text-xl font-bold">
                No strong matches found
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#737b8a]">
                Try increasing your budget, lowering the
                minimum rating, or changing your preferred
                state.
              </p>

            </div>
          )}

        {!loading &&
          recommendations.length > 0 && (

            <div>

              <div className="flex items-end justify-between">

                <div>

                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
                    Results
                  </p>

                  <h2 className="mt-2 text-3xl font-bold">
                    Your best matches
                  </h2>

                </div>

                <p className="text-sm text-[#737b8a]">
                  Top {recommendations.length}
                </p>

              </div>

              <div className="mt-8 space-y-5">

                {recommendations.map(
                  (college, index) => (

                    <article
                      key={college.id}
                      className="rounded-2xl border border-[#e1e5eb] bg-white p-6 shadow-sm"
                    >

                      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">

                        <div className="flex gap-4">

                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eef1f6] text-lg font-bold text-[#243b6b]">
                            #{index + 1}
                          </div>

                          <div>

                            <div className="flex flex-wrap items-center gap-3">

                              <h3 className="text-xl font-bold">
                                {college.name}
                              </h3>

                              <span className="rounded-lg bg-[#fff8e8] px-2.5 py-1.5 text-xs font-bold text-[#9a741f]">
                                ★ {college.rating}
                              </span>

                            </div>

                            <p className="mt-1 text-sm text-[#858c99]">
                              {college.location},{" "}
                              {college.state}
                            </p>

                          </div>

                        </div>

                        <div className="rounded-xl bg-[#eef1f6] px-5 py-3 text-center">

                          <p className="text-xs text-[#7e8796]">
                            Match score
                          </p>

                          <p className="mt-1 text-2xl font-bold text-[#243b6b]">
                            {college.score}
                          </p>

                        </div>

                      </div>

                      <div className="mt-6 grid gap-4 border-y border-[#edf0f4] py-5 sm:grid-cols-3">

                        <div>
                          <p className="text-xs text-[#9aa1ad]">
                            Annual fees
                          </p>

                          <p className="mt-1 font-bold">
                            {formatMoney(
                              college.fees
                            )}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#9aa1ad]">
                            Average package
                          </p>

                          <p className="mt-1 font-bold">
                            {formatMoney(
                              college.averagePackage
                            )}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#9aa1ad]">
                            Highest package
                          </p>

                          <p className="mt-1 font-bold">
                            {formatMoney(
                              college.highestPackage
                            )}
                          </p>
                        </div>

                      </div>

                      {college.reasons.length > 0 && (

                        <div className="mt-5">

                          <p className="text-xs font-bold uppercase tracking-wider text-[#9aa1ad]">
                            Why this matches
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">

                            {college.reasons.map(
                              (reason) => (

                                <span
                                  key={reason}
                                  className="rounded-full bg-[#f3f5f8] px-3 py-1.5 text-xs font-medium text-[#596273]"
                                >
                                  {reason}
                                </span>

                              )
                            )}

                          </div>

                        </div>

                      )}

                      <div className="mt-6">

                        <Link
                          href={`/colleges/${college.id}`}
                          className="inline-block rounded-lg bg-[#243b6b] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1b2f58]"
                        >
                          View college details →
                        </Link>

                      </div>

                    </article>

                  )
                )}

              </div>

            </div>
          )}

      </section>

      {/* FOOTER */}

      <footer className="border-t border-[#e5e8ee] bg-white">

        <div className="mx-auto max-w-5xl px-6 py-8">

          <p className="font-bold">
            College
            <span className="text-[#243b6b]">
              Finder
            </span>
          </p>

          <p className="mt-1 text-xs text-[#8a91a0]">
            Helping students discover better opportunities.
          </p>

        </div>

      </footer>

    </main>
  );
}