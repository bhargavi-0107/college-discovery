"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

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

function CompareContent() {
  const searchParams = useSearchParams();

  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const ids = useMemo(() => {
    const value = searchParams.get("ids");

    if (!value) {
      return [];
    }

    return value
      .split(",")
      .map((id) => Number(id.trim()))
      .filter((id) => Number.isFinite(id));
  }, [searchParams]);

  useEffect(() => {
    async function loadColleges() {
      try {
        const response = await fetch(
          "/api/colleges"
        );

        if (!response.ok) {
          throw new Error(
            "Failed to fetch colleges"
          );
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(
            result.error ||
              "Failed to fetch colleges"
          );
        }

        setColleges(result.data);
      } catch (error) {
        console.error(error);

        setError(
          "Failed to load college information."
        );
      } finally {
        setLoading(false);
      }
    }

    loadColleges();
  }, []);

  const selectedColleges = ids
    .map((id) =>
      colleges.find(
        (college) => college.id === id
      )
    )
    .filter(
      (college): college is College =>
        Boolean(college)
    );

  function formatMoney(
    value: number | null
  ) {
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

    return `₹${value.toLocaleString(
      "en-IN"
    )}`;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fb] text-[#172033]">

      {/* NAVBAR */}

      <header className="sticky top-0 z-50 border-b border-[#e5e8ee] bg-white/95 backdrop-blur">

        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-6 lg:px-10">

          <Link
            href="/"
            className="flex items-center gap-3"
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

          <div className="flex items-center gap-4">

            <Link
              href="/saved"
              className="text-sm font-semibold text-black hover:text-[#243b6b]"
            >
              Saved
            </Link>

            <Link
              href="/recommend"
              className="text-sm font-semibold text-black hover:text-[#243b6b]"
            >
              Recommendations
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

      {/* CONTENT */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
          Compare
        </p>

        <h1 className="mt-2 text-4xl font-bold md:text-5xl">
          College comparison
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#555d6b]">
          Compare important college information side by side
          before making your decision.
        </p>

        {loading && (

          <div className="mt-10 rounded-2xl border border-[#e1e5eb] bg-white py-20 text-center">

            <p className="text-sm text-black">
              Loading comparison...
            </p>

          </div>

        )}

        {!loading && error && (

          <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

            <p className="font-semibold text-red-700">
              {error}
            </p>

            <Link
              href="/"
              className="mt-5 inline-block rounded-lg bg-[#243b6b] px-5 py-3 text-sm font-semibold text-white"
            >
              Back to colleges
            </Link>

          </div>

        )}

        {!loading &&
          !error &&
          selectedColleges.length < 2 && (

            <div className="mt-10 rounded-2xl border border-dashed border-[#ccd2dc] bg-white py-20 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eef1f6] text-2xl text-black">
                ⇄
              </div>

              <h2 className="mt-5 text-xl font-bold text-black">
                Select at least 2 colleges
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#555d6b]">
                Go back to the college list and select
                two or three colleges to compare.
              </p>

              <Link
                href="/"
                className="mt-6 inline-block rounded-lg bg-[#243b6b] px-6 py-3 text-sm font-semibold text-white"
              >
                Browse colleges
              </Link>

            </div>

          )}

        {!loading &&
          !error &&
          selectedColleges.length >= 2 && (

            <>

              {/* COLLEGE HEADERS */}

              <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

                {selectedColleges.map(
                  (college) => (

                    <div
                      key={college.id}
                      className="rounded-2xl border border-[#e1e5eb] bg-white p-6"
                    >

                      <div className="flex items-start justify-between gap-3">

                        <div>

                          <h2 className="text-lg font-bold text-black">
                            {college.name}
                          </h2>

                          <p className="mt-1 text-xs text-black">
                            {college.location},{" "}
                            {college.state}
                          </p>

                        </div>

                        <span className="rounded-lg bg-[#fff8e8] px-2.5 py-1.5 text-xs font-bold text-[#9a741f]">
                          ★ {college.rating}
                        </span>

                      </div>

                    </div>

                  )
                )}

              </div>

              {/* TABLE */}

              <div className="mt-8 overflow-hidden rounded-2xl border border-[#e1e5eb] bg-white shadow-sm">

                <div className="overflow-x-auto">

                  <table className="w-full min-w-[760px]">

                    <thead>

                      <tr className="bg-[#243b6b] text-white">

                        <th className="p-5 text-left text-xs uppercase tracking-wider">
                          Details
                        </th>

                        {selectedColleges.map(
                          (college) => (

                            <th
                              key={college.id}
                              className="p-5 text-left text-sm font-bold"
                            >
                              {college.name}
                            </th>

                          )
                        )}

                      </tr>

                    </thead>

                    <tbody>

                      <ComparisonRow
                        label="Location"
                        values={selectedColleges.map(
                          (college) =>
                            `${college.location}, ${college.state}`
                        )}
                      />

                      <ComparisonRow
                        label="Rating"
                        values={selectedColleges.map(
                          (college) =>
                            `★ ${college.rating}`
                        )}
                      />

                      <ComparisonRow
                        label="NIRF Rank"
                        values={selectedColleges.map(
                          (college) =>
                            college.nirfRank
                              ? `#${college.nirfRank}`
                              : "—"
                        )}
                      />

                      <ComparisonRow
                        label="Annual Fees"
                        values={selectedColleges.map(
                          (college) =>
                            formatMoney(
                              college.fees
                            )
                        )}
                      />

                      <ComparisonRow
                        label="Average Package"
                        values={selectedColleges.map(
                          (college) =>
                            formatMoney(
                              college.averagePackage
                            )
                        )}
                      />

                      <ComparisonRow
                        label="Highest Package"
                        values={selectedColleges.map(
                          (college) =>
                            formatMoney(
                              college.highestPackage
                            )
                        )}
                      />

                      <ComparisonRow
                        label="Description"
                        values={selectedColleges.map(
                          (college) =>
                            college.description ||
                            "—"
                        )}
                      />

                    </tbody>

                  </table>

                </div>

              </div>

              {/* DETAILS LINKS */}

              <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">

                {selectedColleges.map(
                  (college) => (

                    <Link
                      key={college.id}
                      href={`/colleges/${college.id}`}
                      className="rounded-xl border border-[#e1e5eb] bg-white p-5 transition hover:border-[#bdc7d8] hover:shadow-sm"
                    >

                      <p className="text-xs uppercase tracking-wider text-black">
                        Full profile
                      </p>

                      <p className="mt-2 font-bold text-[#243b6b]">
                        {college.name} →
                      </p>

                    </Link>

                  )
                )}

              </div>

            </>

          )}

      </section>

      {/* FOOTER */}

      <footer className="border-t border-[#e5e8ee] bg-white">

        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">

          <p className="font-bold text-black">
            College
            <span className="text-[#243b6b]">
              Finder
            </span>
          </p>

          <p className="mt-1 text-xs text-black">
            Helping students discover better opportunities.
          </p>

        </div>

      </footer>

    </main>
  );
}

function ComparisonRow({
  label,
  values,
}: {
  label: string;
  values: string[];
}) {
  return (
    <tr className="border-t border-[#edf0f4]">

      <td className="p-5 text-sm font-medium text-black">
        {label}
      </td>

      {values.map((value, index) => (

        <td
          key={`${label}-${index}`}
          className="p-5 text-sm font-semibold text-black"
        >
          {value}
        </td>

      ))}

    </tr>
  );
}

function CompareLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fb]">
      <p className="text-black">
        Loading comparison...
      </p>
    </main>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<CompareLoading />}>
      <CompareContent />
    </Suspense>
  );
}