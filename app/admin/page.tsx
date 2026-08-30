"use client";

import { FormEvent, useEffect, useState } from "react";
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
  entranceExam: string | null;
  eligibility: string | null;
  admissionProcess: string | null;
  applicationMode: string | null;
};

const states = [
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
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

export default function AdminPage() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [state, setState] = useState("Andhra Pradesh");
  const [fees, setFees] = useState("");
  const [rating, setRating] = useState("");
  const [nirfRank, setNirfRank] = useState("");
  const [averagePackage, setAveragePackage] =
    useState("");
  const [highestPackage, setHighestPackage] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [entranceExam, setEntranceExam] =
    useState("");

  const [eligibility, setEligibility] =
    useState("");

  const [admissionProcess, setAdmissionProcess] =
    useState("");

  const [applicationMode, setApplicationMode] =
    useState("Online");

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
      setError("Failed to load colleges.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadColleges();
  }, []);

  function resetForm() {
    setName("");
    setLocation("");
    setState("Andhra Pradesh");
    setFees("");
    setRating("");
    setNirfRank("");
    setAveragePackage("");
    setHighestPackage("");
    setDescription("");
    setEntranceExam("");
    setEligibility("");
    setAdmissionProcess("");
    setApplicationMode("Online");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "/api/colleges/create",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            location,
            state,
            fees,
            rating,
            nirfRank,
            averagePackage,
            highestPackage,
            description,
            entranceExam,
            eligibility,
            admissionProcess,
            applicationMode,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
            "Failed to create college."
        );
      }

      setMessage(
        "College added successfully."
      );

      resetForm();
      setFormOpen(false);

      await loadColleges();
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to add college."
      );
    } finally {
      setSaving(false);
    }
  }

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
                Admin dashboard
              </p>

            </div>

          </Link>

          <Link
            href="/"
            className="rounded-lg border border-[#dfe3eb] px-4 py-2.5 text-sm font-semibold text-[#243b6b]"
          >
            ← Website
          </Link>

        </div>
      </header>

      {/* CONTENT */}

      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-10">

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

          <div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
              Administration
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              College management
            </h1>

            <p className="mt-3 text-sm text-[#737b8a]">
              Manage the colleges stored in your CollegeFinder database.
            </p>

          </div>

          <button
            onClick={() => {
              setFormOpen((open) => !open);
              setMessage("");
              setError("");
            }}
            className="rounded-lg bg-[#243b6b] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1b2f58]"
          >
            {formOpen
              ? "Close form"
              : "+ Add college"}
          </button>

        </div>

        {/* MESSAGES */}

        {message && (
          <div className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ADD FORM */}

        {formOpen && (

          <div className="mt-8 rounded-2xl border border-[#e1e5eb] bg-white p-7 shadow-sm">

            <h2 className="text-2xl font-bold">
              Add new college
            </h2>

            <p className="mt-2 text-sm text-[#737b8a]">
              Enter the college information below.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-7"
            >

              {/* BASIC INFORMATION */}

              <div>

                <h3 className="font-bold">
                  Basic information
                </h3>

                <div className="mt-4 grid gap-5 md:grid-cols-2">

                  <Input
                    label="College name"
                    value={name}
                    onChange={setName}
                    placeholder="Example: IIT Hyderabad"
                    required
                  />

                  <Input
                    label="City / Location"
                    value={location}
                    onChange={setLocation}
                    placeholder="Example: Hyderabad"
                    required
                  />

                  <div>

                    <label className="mb-2 block text-sm font-semibold">
                      State
                    </label>

                    <select
                      value={state}
                      onChange={(event) =>
                        setState(
                          event.target.value
                        )
                      }
                      className="w-full rounded-lg border border-[#dfe3eb] bg-white px-4 py-3 text-sm outline-none focus:border-[#243b6b]"
                    >

                      {states.map(
                        (item) => (
                          <option
                            key={item}
                            value={item}
                          >
                            {item}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  <Input
                    label="Annual fees (₹)"
                    type="number"
                    value={fees}
                    onChange={setFees}
                    placeholder="200000"
                    required
                  />

                  <Input
                    label="Rating"
                    type="number"
                    value={rating}
                    onChange={setRating}
                    placeholder="4.5"
                    required
                    step="0.1"
                    min="0"
                    max="5"
                  />

                  <Input
                    label="NIRF rank"
                    type="number"
                    value={nirfRank}
                    onChange={setNirfRank}
                    placeholder="10"
                  />

                </div>

              </div>

              {/* PLACEMENTS */}

              <div>

                <h3 className="font-bold">
                  Placement information
                </h3>

                <div className="mt-4 grid gap-5 md:grid-cols-2">

                  <Input
                    label="Average package (₹)"
                    type="number"
                    value={averagePackage}
                    onChange={setAveragePackage}
                    placeholder="1500000"
                  />

                  <Input
                    label="Highest package (₹)"
                    type="number"
                    value={highestPackage}
                    onChange={setHighestPackage}
                    placeholder="4000000"
                  />

                </div>

              </div>

              {/* DESCRIPTION */}

              <div>

                <label className="mb-2 block text-sm font-semibold">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) =>
                    setDescription(
                      event.target.value
                    )
                  }
                  rows={4}
                  placeholder="Brief description of the college..."
                  className="w-full resize-none rounded-lg border border-[#dfe3eb] px-4 py-3 text-sm outline-none focus:border-[#243b6b]"
                />

              </div>

              {/* ADMISSION */}

              <div>

                <h3 className="font-bold">
                  Admission information
                </h3>

                <div className="mt-4 grid gap-5">

                  <Input
                    label="Entrance exam"
                    value={entranceExam}
                    onChange={setEntranceExam}
                    placeholder="JEE Advanced"
                  />

                  <div>

                    <label className="mb-2 block text-sm font-semibold">
                      Eligibility
                    </label>

                    <textarea
                      value={eligibility}
                      onChange={(event) =>
                        setEligibility(
                          event.target.value
                        )
                      }
                      rows={3}
                      placeholder="General eligibility information..."
                      className="w-full resize-none rounded-lg border border-[#dfe3eb] px-4 py-3 text-sm outline-none focus:border-[#243b6b]"
                    />

                  </div>

                  <div>

                    <label className="mb-2 block text-sm font-semibold">
                      Admission process
                    </label>

                    <textarea
                      value={admissionProcess}
                      onChange={(event) =>
                        setAdmissionProcess(
                          event.target.value
                        )
                      }
                      rows={3}
                      placeholder="General admission process..."
                      className="w-full resize-none rounded-lg border border-[#dfe3eb] px-4 py-3 text-sm outline-none focus:border-[#243b6b]"
                    />

                  </div>

                  <div>

                    <label className="mb-2 block text-sm font-semibold">
                      Application mode
                    </label>

                    <select
                      value={applicationMode}
                      onChange={(event) =>
                        setApplicationMode(
                          event.target.value
                        )
                      }
                      className="w-full rounded-lg border border-[#dfe3eb] bg-white px-4 py-3 text-sm outline-none focus:border-[#243b6b]"
                    >

                      <option value="Online">
                        Online
                      </option>

                      <option value="Offline">
                        Offline
                      </option>

                      <option value="Online / Offline">
                        Online / Offline
                      </option>

                    </select>

                  </div>

                </div>

              </div>

              {/* BUTTONS */}

              <div className="flex gap-3 border-t border-[#edf0f4] pt-6">

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#243b6b] px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Adding college..."
                    : "Add college"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setFormOpen(false);
                  }}
                  className="rounded-lg border border-[#dfe3eb] px-6 py-3 text-sm font-semibold text-[#697181]"
                >
                  Cancel
                </button>

              </div>

            </form>
          </div>
        )}

        {/* SUMMARY */}

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            label="Total colleges"
            value={colleges.length.toString()}
          />

          <StatCard
            label="States represented"
            value={
              new Set(
                colleges.map(
                  (college) =>
                    college.state
                )
              ).size.toString()
            }
          />

          <StatCard
            label="Average rating"
            value={
              colleges.length > 0
                ? (
                    colleges.reduce(
                      (sum, college) =>
                        sum +
                        college.rating,
                      0
                    ) /
                    colleges.length
                  ).toFixed(1)
                : "0.0"
            }
          />

          <StatCard
            label="Top NIRF rank"
            value={
              colleges
                .map(
                  (college) =>
                    college.nirfRank
                )
                .filter(
                  (
                    rank
                  ): rank is number =>
                    rank !== null
                ).length > 0
                ? `#${Math.min(
                    ...colleges
                      .map(
                        (college) =>
                          college.nirfRank
                      )
                      .filter(
                        (
                          rank
                        ): rank is number =>
                          rank !== null
                      )
                  )}`
                : "—"
            }
          />

        </div>

        {/* COLLEGE TABLE */}

        <div className="mt-10 overflow-hidden rounded-2xl border border-[#e1e5eb] bg-white">

          {loading ? (

            <div className="py-20 text-center text-sm text-[#737b8a]">
              Loading colleges...
            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[950px]">

                <thead>

                  <tr className="bg-[#f5f6f8]">

                    <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                      College
                    </th>

                    <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                      Location
                    </th>

                    <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                      NIRF
                    </th>

                    <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                      Rating
                    </th>

                    <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                      Fees
                    </th>

                    <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                      Avg Package
                    </th>

                    <th className="p-4 text-left text-xs uppercase tracking-wider text-[#7e8796]">
                      Action
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {colleges.map(
                    (college) => (

                      <tr
                        key={college.id}
                        className="border-t border-[#edf0f4]"
                      >

                        <td className="p-4">

                          <p className="font-semibold">
                            {college.name}
                          </p>

                          <p className="mt-1 text-xs text-[#858c99]">
                            ID: {college.id}
                          </p>

                        </td>

                        <td className="p-4 text-sm text-[#697181]">
                          {college.location},{" "}
                          {college.state}
                        </td>

                        <td className="p-4 text-sm font-semibold">
                          {college.nirfRank
                            ? `#${college.nirfRank}`
                            : "—"}
                        </td>

                        <td className="p-4 text-sm font-semibold">
                          ★ {college.rating}
                        </td>

                        <td className="p-4 text-sm font-semibold">
                          {formatMoney(
                            college.fees
                          )}
                        </td>

                        <td className="p-4 text-sm font-semibold">
                          {formatMoney(
                            college.averagePackage
                          )}
                        </td>

                        <td className="p-4">

                          <Link
                            href={`/colleges/${college.id}`}
                            className="rounded-lg bg-[#243b6b] px-4 py-2 text-xs font-semibold text-white"
                          >
                            View
                          </Link>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </section>

    </main>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  step,
  min,
  max,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  step?: string;
  min?: string;
  max?: string;
}) {
  return (
    <div>

      <label className="mb-2 block text-sm font-semibold">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        required={required}
        step={step}
        min={min}
        max={max}
        className="w-full rounded-lg border border-[#dfe3eb] px-4 py-3 text-sm outline-none focus:border-[#243b6b]"
      />

    </div>
  );
}

function StatCard({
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

      <p className="mt-3 text-3xl font-bold text-[#243b6b]">
        {value}
      </p>

    </div>
  );
}