import Link from "next/link";
import { db } from "@/src/prisma/db";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function CollegeDetails({
  params,
}: PageProps) {
  const { id } = await params;
  const collegeId = Number(id);

  if (Number.isNaN(collegeId)) {
    return <NotFound />;
  }

  const colleges = await db.orm.public.College.all();

  const college = colleges.find(
    (item) => item.id === collegeId
  );

  if (!college) {
    return <NotFound />;
  }

  const allCourses = await db.orm.public.Course.all();

  const courses = allCourses.filter(
    (course) => course.collegeId === collegeId
  );

  const allPlacements =
    await db.orm.public.Placement.all();

  const placements = allPlacements
    .filter(
      (placement) =>
        placement.collegeId === collegeId
    )
    .sort((a, b) => b.year - a.year);

  const formatMoney = (value: number | null) => {
    if (value === null) return "—";

    if (value >= 10000000) {
      return `₹${(value / 10000000).toFixed(1)} Cr`;
    }

    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)} L`;
    }

    return `₹${value.toLocaleString("en-IN")}`;
  };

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
            className="text-sm font-semibold text-[#243b6b] hover:underline"
          >
            ← Back to colleges
          </Link>
        </div>
      </header>

      {/* HERO */}

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">

          <div className="grid gap-10 lg:grid-cols-[1.15fr_.85fr]">

            <div>

              <div className="flex flex-wrap gap-3">

                {college.nirfRank && (
                  <span className="rounded-lg bg-[#eef1f6] px-3 py-2 text-xs font-bold text-[#243b6b]">
                    NIRF #{college.nirfRank}
                  </span>
                )}

                <span className="rounded-lg bg-[#fff8e8] px-3 py-2 text-xs font-bold text-[#9a741f]">
                  ★ {college.rating}
                </span>

              </div>

              <h1 className="mt-6 text-4xl font-bold tracking-tight md:text-6xl">
                {college.name}
              </h1>

              <p className="mt-4 text-base text-[#737b8a]">
                {college.location}, {college.state}
              </p>

              <p className="mt-7 max-w-2xl text-base leading-8 text-[#697181]">
                {college.description ||
                  "Explore courses, fees, placements and admission information at this institution."}
              </p>

            </div>

            <div className="flex min-h-[300px] items-center justify-center rounded-[28px] bg-[#e5e9f0]">

              <div className="text-center">

                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-3xl bg-white px-4 text-3xl font-bold text-[#243b6b] shadow-lg">
                  {college.name
                    .split(" ")
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join("")}
                </div>

                <p className="mt-5 text-sm font-medium text-[#697181]">
                  {college.location}, {college.state}
                </p>

              </div>

            </div>

          </div>
        </div>
      </section>

      {/* OVERVIEW */}

      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-10">

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
          Overview
        </p>

        <h2 className="mt-2 text-3xl font-bold">
          College information
        </h2>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <InfoCard
            label="NIRF Rank"
            value={
              college.nirfRank
                ? `#${college.nirfRank}`
                : "—"
            }
          />

          <InfoCard
            label="Rating"
            value={`★ ${college.rating}`}
          />

          <InfoCard
            label="Average Package"
            value={formatMoney(
              college.averagePackage
            )}
          />

          <InfoCard
            label="Highest Package"
            value={formatMoney(
              college.highestPackage
            )}
          />

        </div>
      </section>

      {/* COURSES */}

      <section className="mx-auto max-w-7xl px-6 pb-12 lg:px-10">

        <div className="rounded-2xl border border-[#e1e5eb] bg-white p-7 md:p-9">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
            Academics
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Courses offered
          </h2>

          <p className="mt-2 text-sm text-[#737b8a]">
            Programs available at {college.name}.
          </p>

          {courses.length === 0 ? (

            <div className="mt-7 rounded-xl bg-[#f7f8fb] p-8 text-center text-sm text-[#737b8a]">
              Course information is not available yet.
            </div>

          ) : (

            <div className="mt-7 grid gap-4 md:grid-cols-2">

              {courses.map((course) => (

                <div
                  key={course.id}
                  className="rounded-xl border border-[#e5e8ee] p-5 transition hover:border-[#cbd2df] hover:shadow-sm"
                >

                  <div className="flex items-start justify-between gap-4">

                    <div>

                      <h3 className="font-bold">
                        {course.name}
                      </h3>

                      <p className="mt-2 text-sm text-[#737b8a]">
                        {course.degree} •{" "}
                        {course.duration}
                      </p>

                    </div>

                    <span className="rounded-lg bg-[#eef1f6] px-3 py-1.5 text-xs font-semibold text-[#243b6b]">
                      {course.degree}
                    </span>

                  </div>

                  <div className="mt-5 border-t border-[#edf0f4] pt-4">

                    <p className="text-xs text-[#9aa1ad]">
                      Course fees
                    </p>

                    <p className="mt-1 font-bold">
                      {formatMoney(course.fees)}
                    </p>

                  </div>

                </div>

              ))}

            </div>
          )}

        </div>
      </section>

      {/* ADMISSIONS */}

      <section className="mx-auto max-w-7xl px-6 pb-12 lg:px-10">

        <div className="rounded-2xl border border-[#e1e5eb] bg-white p-7 md:p-9">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
            Admissions
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Admission information
          </h2>

          <p className="mt-2 text-sm text-[#737b8a]">
            General undergraduate admission information.
          </p>

          <div className="mt-7 grid gap-4 md:grid-cols-2">

            <AdmissionCard
              label="Entrance Exam"
              value={
                college.entranceExam ||
                "Information unavailable"
              }
            />

            <AdmissionCard
              label="Application Mode"
              value={
                college.applicationMode ||
                "Information unavailable"
              }
            />

            <div className="rounded-xl border border-[#e5e8ee] p-5 md:col-span-2">

              <p className="text-xs font-bold uppercase tracking-wider text-[#9aa1ad]">
                Eligibility
              </p>

              <p className="mt-3 text-sm leading-7 text-[#697181]">
                {college.eligibility ||
                  "Eligibility information is not available yet."}
              </p>

            </div>

            <div className="rounded-xl border border-[#e5e8ee] p-5 md:col-span-2">

              <p className="text-xs font-bold uppercase tracking-wider text-[#9aa1ad]">
                Admission Process
              </p>

              <p className="mt-3 text-sm leading-7 text-[#697181]">
                {college.admissionProcess ||
                  "Admission process information is not available yet."}
              </p>

            </div>

          </div>
        </div>
      </section>

      {/* PLACEMENTS */}

      <section className="mx-auto max-w-7xl px-6 pb-12 lg:px-10">

        <div className="rounded-2xl border border-[#e1e5eb] bg-white p-7 md:p-9">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
            Placements
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Placement history
          </h2>

          <p className="mt-2 text-sm text-[#737b8a]">
            Year-wise placement performance.
          </p>

          {placements.length === 0 ? (

            <div className="mt-7 rounded-xl bg-[#f7f8fb] p-8 text-center text-sm text-[#737b8a]">
              Placement information is not available yet.
            </div>

          ) : (

            <div className="mt-7 overflow-hidden rounded-xl border border-[#e5e8ee]">

              <div className="overflow-x-auto">

                <table className="w-full min-w-[650px]">

                  <thead>

                    <tr className="bg-[#f5f6f8]">

                      <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                        Year
                      </th>

                      <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                        Average Package
                      </th>

                      <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                        Highest Package
                      </th>

                      <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                        Placement Rate
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {placements.map((placement) => (

                      <tr
                        key={placement.id}
                        className="border-t border-[#edf0f4]"
                      >

                        <td className="p-4 font-semibold">
                          {placement.year}
                        </td>

                        <td className="p-4 font-semibold">
                          {formatMoney(
                            placement.averagePackage
                          )}
                        </td>

                        <td className="p-4 font-semibold">
                          {formatMoney(
                            placement.highestPackage
                          )}
                        </td>

                        <td className="p-4">

                          {placement.placementRate !== null ? (
                            <span className="rounded-full bg-[#edf4ed] px-3 py-1.5 text-xs font-semibold text-[#397653]">
                              {placement.placementRate}%
                            </span>
                          ) : (
                            "—"
                          )}

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>
            </div>
          )}

        </div>
      </section>

      {/* FEES */}

      <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">

        <div className="rounded-2xl border border-[#e1e5eb] bg-white p-7">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
            Fees
          </p>

          <h2 className="mt-3 text-2xl font-bold">
            Annual tuition fees
          </h2>

          <p className="mt-5 text-4xl font-bold text-[#243b6b]">
            {formatMoney(college.fees)}
          </p>

          <p className="mt-2 text-sm text-[#858c99]">
            Approximate annual fees listed in the database.
          </p>

        </div>
      </section>

      {/* FOOTER */}

      <footer className="border-t border-[#e5e8ee] bg-white">

        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">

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

function InfoCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#e1e5eb] bg-white p-6">

      <p className="text-xs uppercase tracking-wider text-[#9aa1ad]">
        {label}
      </p>

      <p className="mt-3 text-2xl font-bold">
        {value}
      </p>

    </div>
  );
}

function AdmissionCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-[#e5e8ee] p-5">

      <p className="text-xs font-bold uppercase tracking-wider text-[#9aa1ad]">
        {label}
      </p>

      <p className="mt-3 font-semibold text-[#172033]">
        {value}
      </p>

    </div>
  );
}

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f7f8fb]">

      <h1 className="text-2xl font-bold text-[#172033]">
        College not found
      </h1>

      <Link
        href="/"
        className="mt-5 rounded-lg bg-[#243b6b] px-5 py-3 text-sm font-semibold text-white"
      >
        Back to colleges
      </Link>

    </main>
  );
}