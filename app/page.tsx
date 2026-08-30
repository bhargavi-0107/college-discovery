"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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

type User = {
  id: number;
  name: string;
  email: string;
};

type Favorite = {
  collegeId: number;
};

const indianStates = [
  "All States",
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

const destinations = [
  { city: "Hyderabad", state: "Telangana" },
  { city: "Bangalore", state: "Karnataka" },
  { city: "Chennai", state: "Tamil Nadu" },
  { city: "Mumbai", state: "Maharashtra" },
  { city: "Delhi", state: "Delhi" },
  { city: "Pune", state: "Maharashtra" },
  { city: "Kolkata", state: "West Bengal" },
  { city: "Guntur", state: "Andhra Pradesh" },
];

export default function Home() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("All States");
  const [ratingFilter, setRatingFilter] = useState("Any Rating");
  const [feeFilter, setFeeFilter] = useState("Any Fees");
  const [sortBy, setSortBy] = useState("Recommended");

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  useEffect(() => {
    async function loadPageData() {
      try {
        const collegesResponse = await fetch(
          "/api/colleges"
        );

        if (collegesResponse.ok) {
          const collegesResult =
            await collegesResponse.json();

          if (collegesResult.success) {
            setColleges(collegesResult.data);
          }
        }

        const userResponse = await fetch(
          "/api/auth/me"
        );

        if (userResponse.ok) {
          const userResult =
            await userResponse.json();

          if (userResult.success) {
            setUser(userResult.user);

            const favoritesResponse =
              await fetch("/api/favorites");

            if (favoritesResponse.ok) {
              const favoritesResult =
                await favoritesResponse.json();

              if (favoritesResult.success) {
                setFavoriteIds(
                  favoritesResult.data.map(
                    (favorite: Favorite) =>
                      favorite.collegeId
                  )
                );
              }
            }
          }
        }
      } catch (error) {
        console.error(
          "Failed to load page data:",
          error
        );
      } finally {
        setLoading(false);
        setAuthLoading(false);
      }
    }

    loadPageData();
  }, []);

  const filteredColleges = useMemo(() => {
    const searchValue = search
      .trim()
      .toLowerCase();

    let result = colleges.filter((college) => {
      const searchableText =
        `${college.name} ${college.location} ${college.state}`.toLowerCase();

      const matchesSearch =
        searchValue === "" ||
        searchableText.includes(searchValue);

      const matchesState =
        stateFilter === "All States" ||
        college.state === stateFilter;

      const matchesRating =
        ratingFilter === "Any Rating" ||
        college.rating >= Number(ratingFilter);

      const matchesFees =
        feeFilter === "Any Fees" ||
        college.fees <= Number(feeFilter);

      return (
        matchesSearch &&
        matchesState &&
        matchesRating &&
        matchesFees
      );
    });

    if (sortBy === "Rating") {
      result = [...result].sort(
        (a, b) => b.rating - a.rating
      );
    }

    if (sortBy === "NIRF Rank") {
      result = [...result].sort(
        (a, b) =>
          (a.nirfRank ?? 9999) -
          (b.nirfRank ?? 9999)
      );
    }

    if (sortBy === "Highest Package") {
      result = [...result].sort(
        (a, b) =>
          (b.highestPackage ?? 0) -
          (a.highestPackage ?? 0)
      );
    }

    if (sortBy === "Lowest Fees") {
      result = [...result].sort(
        (a, b) => a.fees - b.fees
      );
    }

    return result;
  }, [
    colleges,
    search,
    stateFilter,
    ratingFilter,
    feeFilter,
    sortBy,
  ]);

  const selectedColleges = selectedIds
    .map((id) =>
      colleges.find(
        (college) => college.id === id
      )
    )
    .filter(
      (college): college is College =>
        Boolean(college)
    );

  async function toggleFavorite(
    collegeId: number
  ) {
    if (!user) {
      window.location.href = "/signin";
      return;
    }

    setSavingId(collegeId);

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
          result.error ||
            "Failed to update favorite"
        );
      }

      if (result.saved) {
        setFavoriteIds((current) =>
          current.includes(collegeId)
            ? current
            : [...current, collegeId]
        );
      } else {
        setFavoriteIds((current) =>
          current.filter(
            (id) => id !== collegeId
          )
        );
      }
    } catch (error) {
      console.error(
        "Failed to update favorite:",
        error
      );
    } finally {
      setSavingId(null);
    }
  }

  async function handleSignout() {
    try {
      await fetch(
        "/api/auth/signout",
        {
          method: "POST",
        }
      );
    } catch (error) {
      console.error(
        "Signout failed:",
        error
      );
    } finally {
      setUser(null);
      setFavoriteIds([]);
      window.location.href = "/";
    }
  }

  function toggleCompare(id: number) {
    setSelectedIds((current) => {
      if (current.includes(id)) {
        return current.filter(
          (item) => item !== id
        );
      }

      if (current.length >= 3) {
        return current;
      }

      return [...current, id];
    });
  }

  function clearCompare() {
    setSelectedIds([]);
  }

  function goToCompare() {
    if (selectedIds.length < 2) {
      document
        .getElementById("compare")
        ?.scrollIntoView({
          behavior: "smooth",
        });

      return;
    }

    window.location.href =
      `/compare?ids=${selectedIds.join(",")}`;
  }

  function clearFilters() {
    setSearch("");
    setStateFilter("All States");
    setRatingFilter("Any Rating");
    setFeeFilter("Any Fees");
    setSortBy("Recommended");
  }

  function scrollToColleges() {
    document
      .getElementById("colleges")
      ?.scrollIntoView({
        behavior: "smooth",
      });
  }

  function searchDestination(city: string) {
    setSearch(city);
    setStateFilter("All States");
    setRatingFilter("Any Rating");
    setFeeFilter("Any Fees");
    setSortBy("Recommended");

    setTimeout(() => {
      scrollToColleges();
    }, 50);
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

    return `₹${value.toLocaleString(
      "en-IN"
    )}`;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fb] text-[#172033]">

      {/* NAVBAR */}

      <header className="sticky top-0 z-50 border-b border-[#e7e9ef] bg-white/95 backdrop-blur">

        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-6 lg:px-10">

          <button
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              })
            }
            className="flex items-center gap-3"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#243b6b] text-lg font-bold text-white">
              C
            </div>

            <div className="text-left">

              <p className="text-[17px] font-bold">
                College
                <span className="text-[#243b6b]">
                  Finder
                </span>
              </p>

              <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#8a91a0]">
                Find your future
              </p>

            </div>

          </button>

          <nav className="hidden items-center gap-7 md:flex">

            <a
              href="#colleges"
              className="text-sm font-medium text-[#4f5665] hover:text-[#243b6b]"
            >
              Colleges
            </a>

            <a
              href="#destinations"
              className="text-sm font-medium text-[#4f5665] hover:text-[#243b6b]"
            >
              Destinations
            </a>

            <a
              href="#compare"
              className="text-sm font-medium text-[#4f5665] hover:text-[#243b6b]"
            >
              Compare
            </a>

            <Link
              href="/recommend"
              className="text-sm font-semibold text-[#b28a32] hover:text-[#243b6b]"
            >
              Find My College
            </Link>

            <a
              href="#why"
              className="text-sm font-medium text-[#4f5665] hover:text-[#243b6b]"
            >
              Why us
            </a>

          </nav>

          {authLoading ? (

            <div className="h-10 w-24 animate-pulse rounded-lg bg-[#eef1f6]" />

          ) : user ? (

            <div className="flex items-center gap-3">

              <div className="hidden text-right lg:block">

                <p className="text-sm font-semibold">
                  Hi, {user.name}
                </p>

                <p className="max-w-[150px] truncate text-xs text-[#8a91a0]">
                  {user.email}
                </p>

              </div>

              <Link
                href="/saved"
                className="rounded-lg border border-[#dfe3eb] px-4 py-2.5 text-sm font-semibold text-[#4f5665] hover:border-[#243b6b] hover:text-[#243b6b]"
              >
                Saved
              </Link>

              <button
                onClick={handleSignout}
                className="rounded-lg border border-[#243b6b] px-4 py-2.5 text-sm font-semibold text-[#243b6b] hover:bg-[#243b6b] hover:text-white"
              >
                Sign out
              </button>

            </div>

          ) : (

            <div className="flex items-center gap-2">

              <Link
                href="/signin"
                className="rounded-lg border border-[#dfe3eb] px-4 py-2.5 text-sm font-semibold text-[#4f5665] hover:border-[#243b6b] hover:text-[#243b6b]"
              >
                Sign in
              </Link>

              <Link
                href="/signup"
                className="rounded-lg bg-[#243b6b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1b2f58]"
              >
                Sign up
              </Link>

            </div>

          )}

        </div>
      </header>

      {/* HERO */}

      <section className="relative overflow-hidden bg-white">

        <div className="absolute right-[-180px] top-[-180px] h-[500px] w-[500px] rounded-full border-[80px] border-[#eef1f7]" />

        <div className="absolute bottom-[-150px] left-[-150px] h-[400px] w-[400px] rounded-full bg-[#f2f4f9]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-24 pt-20 lg:grid-cols-[1.1fr_.9fr] lg:px-10">

          <div>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#e1e5ed] bg-[#f8f9fc] px-4 py-2">

              <span className="h-2 w-2 rounded-full bg-[#d6a84f]" />

              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5d6574]">
                India&apos;s college discovery platform
              </span>

            </div>

            <h1 className="max-w-3xl text-5xl font-bold leading-[1.05] tracking-[-0.045em] md:text-7xl">

              Choose a college

              <br />

              <span className="text-[#243b6b]">
                with confidence.
              </span>

            </h1>

            <p className="mt-7 max-w-2xl text-base leading-7 text-[#697181] md:text-lg">
              Discover colleges, compare fees and
              placements, explore destinations, and
              find the right place for your next chapter.
            </p>

            <div className="mt-9 flex max-w-2xl overflow-hidden rounded-xl border border-[#dfe3eb] bg-white p-1.5 shadow-[0_12px_40px_rgba(36,59,107,0.08)]">

              <div className="flex min-w-0 flex-1 items-center gap-3 px-4">

                <span className="text-xl text-[#7e8796]">
                  ⌕
                </span>

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      scrollToColleges();
                    }
                  }}
                  placeholder="Search college, city or state"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-[#9ba1ad]"
                />

              </div>

              <button
                onClick={scrollToColleges}
                className="rounded-lg bg-[#243b6b] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1b2f58]"
              >
                Search
              </button>

            </div>

            <Link
              href="/recommend"
              className="mt-5 inline-flex rounded-lg border border-[#243b6b] px-5 py-3 text-sm font-semibold text-[#243b6b] hover:bg-[#243b6b] hover:text-white"
            >
              Find my best college →
            </Link>

            <div className="mt-10 flex flex-wrap gap-8">

              <div>

                <p className="text-2xl font-bold">
                  {colleges.length}+
                </p>

                <p className="mt-1 text-xs text-[#8a91a0]">
                  Featured colleges
                </p>

              </div>

              <div className="h-10 w-px bg-[#e0e3e9]" />

              <div>

                <p className="text-2xl font-bold">
                  36
                </p>

                <p className="mt-1 text-xs text-[#8a91a0]">
                  States &amp; UTs
                </p>

              </div>

              <div className="h-10 w-px bg-[#e0e3e9]" />

              <div>

                <p className="text-2xl font-bold">
                  100+
                </p>

                <p className="mt-1 text-xs text-[#8a91a0]">
                  Courses
                </p>

              </div>

            </div>

          </div>

          <div className="relative hidden lg:block">

            <div className="relative mx-auto max-w-[470px]">

              <div className="rounded-[28px] bg-[#243b6b] p-3 shadow-[0_30px_80px_rgba(36,59,107,0.18)]">

                <div className="rounded-[22px] bg-[#f6f7fa] p-5">

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-xs text-[#8a91a0]">
                        Featured institution
                      </p>

                      <h3 className="mt-1 text-xl font-bold">
                        IIT Bombay
                      </h3>

                    </div>

                    <div className="rounded-lg bg-[#fff8e8] px-3 py-2 text-sm font-bold text-[#a47a1d]">
                      ★ 4.9
                    </div>

                  </div>

                  <div className="mt-5 flex h-48 items-center justify-center rounded-2xl bg-[#dfe4ed]">

                    <div className="text-center">

                      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-2xl font-bold text-[#243b6b] shadow-sm">
                        IIT
                      </div>

                      <p className="mt-3 text-sm text-[#687181]">
                        Mumbai, Maharashtra
                      </p>

                    </div>

                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2">

                    <MiniStat
                      label="NIRF"
                      value="#3"
                    />

                    <MiniStat
                      label="Avg."
                      value="₹28 L"
                    />

                    <MiniStat
                      label="Fees"
                      value="₹2.3 L"
                    />

                  </div>

                </div>
              </div>

              <div className="absolute -bottom-5 -left-8 rounded-2xl border border-[#eadfbf] bg-white px-5 py-4 shadow-xl">

                <p className="text-[10px] uppercase tracking-wider text-[#9b8b5c]">
                  Highest package
                </p>

                <p className="mt-1 text-xl font-bold">
                  ₹65 L
                </p>

              </div>

            </div>
          </div>

        </div>
      </section>

      {/* COLLEGES */}

      <section
        id="colleges"
        className="scroll-mt-24 mx-auto max-w-7xl px-6 py-20 lg:px-10"
      >

        <div className="mb-8">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
            Discover
          </p>

          <h2 className="mt-2 text-3xl font-bold md:text-4xl">
            Find your college
          </h2>

          <p className="mt-3 max-w-xl text-sm text-[#737b8a]">
            Search and filter colleges based on what matters to you.
          </p>

        </div>

        {/* FILTERS */}

        <div className="rounded-2xl border border-[#e1e5eb] bg-white p-5 shadow-sm">

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">

            <FilterSelect
              label="State"
              value={stateFilter}
              onChange={setStateFilter}
              options={indianStates}
            />

            <FilterSelect
              label="Minimum rating"
              value={ratingFilter}
              onChange={setRatingFilter}
              options={[
                "Any Rating",
                "4.8",
                "4.5",
                "4.0",
                "3.5",
              ]}
              labels={{
                "Any Rating": "Any Rating",
                "4.8": "4.8+",
                "4.5": "4.5+",
                "4.0": "4.0+",
                "3.5": "3.5+",
              }}
            />

            <FilterSelect
              label="Maximum fees"
              value={feeFilter}
              onChange={setFeeFilter}
              options={[
                "Any Fees",
                "150000",
                "200000",
                "250000",
                "400000",
              ]}
              labels={{
                "Any Fees": "Any Fees",
                "150000": "Up to ₹1.5 L",
                "200000": "Up to ₹2 L",
                "250000": "Up to ₹2.5 L",
                "400000": "Up to ₹4 L",
              }}
            />

            <FilterSelect
              label="Sort by"
              value={sortBy}
              onChange={setSortBy}
              options={[
                "Recommended",
                "Rating",
                "NIRF Rank",
                "Highest Package",
                "Lowest Fees",
              ]}
              labels={{
                Recommended: "Recommended",
                Rating: "Highest Rating",
                "NIRF Rank": "Best NIRF Rank",
                "Highest Package": "Highest Package",
                "Lowest Fees": "Lowest Fees",
              }}
            />

            <div className="flex items-end">

              <button
                onClick={clearFilters}
                className="w-full rounded-lg border border-[#dfe3eb] px-4 py-3 text-sm font-semibold text-[#4f5665] hover:border-[#243b6b] hover:text-[#243b6b]"
              >
                Clear filters
              </button>

            </div>

          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between border-t border-[#edf0f4] pt-5">

            <p className="text-sm text-[#737b8a]">
              Showing{" "}
              <span className="font-semibold text-[#172033]">
                {filteredColleges.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#172033]">
                {colleges.length}
              </span>{" "}
              colleges
            </p>

            {search && (

              <button
                onClick={() => setSearch("")}
                className="text-xs font-semibold text-[#243b6b]"
              >
                Clear search: &quot;
                {search}
                &quot;
              </button>

            )}

          </div>

        </div>

        {/* COLLEGE CARDS */}

        {loading ? (

          <div className="mt-8 rounded-2xl border border-[#e4e7ed] bg-white py-20 text-center">

            <p className="text-sm text-[#737b8a]">
              Loading colleges...
            </p>

          </div>

        ) : filteredColleges.length === 0 ? (

          <div className="mt-8 rounded-2xl border border-dashed border-[#ccd2dc] bg-white py-20 text-center">

            <h3 className="font-bold">
              No matching colleges
            </h3>

            <p className="mt-2 text-sm text-[#737b8a]">
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-6 rounded-lg bg-[#243b6b] px-5 py-3 text-sm font-semibold text-white"
            >
              Reset filters
            </button>

          </div>

        ) : (

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {filteredColleges.map(
              (college, index) => {

                const isSelected =
                  selectedIds.includes(
                    college.id
                  );

                const compareDisabled =
                  !isSelected &&
                  selectedIds.length >= 3;

                const isFavorite =
                  favoriteIds.includes(
                    college.id
                  );

                const isSaving =
                  savingId === college.id;

                return (

                  <article
                    key={college.id}
                    className={`group overflow-hidden rounded-2xl border bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                      isSelected
                        ? "border-[#243b6b] ring-2 ring-[#243b6b]/10"
                        : "border-[#e3e6ec]"
                    }`}
                  >

                    <div
                      className={`relative h-32 ${
                        index % 3 === 0
                          ? "bg-[#e4e9f1]"
                          : index % 3 === 1
                            ? "bg-[#ececef]"
                            : "bg-[#e4e9e7]"
                      }`}
                    >

                      {college.nirfRank && (

                        <span className="absolute left-4 top-4 rounded-md bg-white px-3 py-1.5 text-xs font-bold text-[#243b6b] shadow-sm">
                          NIRF #{college.nirfRank}
                        </span>

                      )}

                      <button
                        onClick={() =>
                          toggleFavorite(
                            college.id
                          )
                        }
                        disabled={isSaving}
                        aria-label={
                          isFavorite
                            ? "Remove saved college"
                            : "Save college"
                        }
                        className={`absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg shadow-sm ${
                          isFavorite
                            ? "text-[#243b6b]"
                            : "text-[#8b93a0] hover:text-[#243b6b]"
                        }`}
                      >
                        {isSaving
                          ? "..."
                          : isFavorite
                            ? "♥"
                            : "♡"}
                      </button>

                      <span className="absolute bottom-4 left-5 text-xs font-medium text-[#697181]">
                        {college.location}
                      </span>

                    </div>

                    <div className="p-5">

                      <div className="flex items-start justify-between gap-3">

                        <div>

                          <h3 className="text-lg font-bold leading-tight group-hover:text-[#243b6b]">
                            {college.name}
                          </h3>

                          <p className="mt-1 text-xs text-[#858c99]">
                            {college.location},{" "}
                            {college.state}
                          </p>

                        </div>

                        <span className="shrink-0 rounded-lg bg-[#fff8e8] px-2.5 py-1.5 text-xs font-bold text-[#9a741f]">
                          ★ {college.rating}
                        </span>

                      </div>

                      <p className="mt-4 line-clamp-2 text-sm leading-6 text-[#737b8a]">
                        {college.description ||
                          "Explore courses, fees, placements and opportunities."}
                      </p>

                      <div className="my-5 grid grid-cols-2 gap-3 border-y border-[#edf0f4] py-4">

                        <Metric
                          label="Annual fees"
                          value={formatMoney(
                            college.fees
                          )}
                        />

                        <Metric
                          label="Avg. package"
                          value={formatMoney(
                            college.averagePackage
                          )}
                        />

                        <Metric
                          label="Highest package"
                          value={formatMoney(
                            college.highestPackage
                          )}
                        />

                        <Metric
                          label="Rating"
                          value={`${college.rating} / 5`}
                        />

                      </div>

                      <div className="flex gap-2">

                        <Link
                          href={`/colleges/${college.id}`}
                          className="flex-1 rounded-lg bg-[#243b6b] px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-[#1b2f58]"
                        >
                          View details
                        </Link>

                        <button
                          disabled={
                            compareDisabled
                          }
                          onClick={() =>
                            toggleCompare(
                              college.id
                            )
                          }
                          className={`rounded-lg px-4 py-2.5 text-xs font-semibold ${
                            isSelected
                              ? "border border-[#243b6b] bg-[#eef1f6] text-[#243b6b]"
                              : compareDisabled
                                ? "cursor-not-allowed border border-gray-200 text-gray-300"
                                : "border border-[#dfe3eb] text-[#4f5665] hover:border-[#243b6b] hover:text-[#243b6b]"
                          }`}
                        >
                          {isSelected
                            ? "Selected"
                            : "Compare"}
                        </button>

                      </div>

                    </div>
                  </article>
                );
              }
            )}

          </div>
        )}

      </section>

      {/* ================= COMPARE BAR ================= */}

      {selectedColleges.length > 0 && (

        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#dfe3eb] bg-white shadow-[0_-10px_35px_rgba(23,32,51,0.12)]">

          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">

            <div>

              <p className="text-sm font-bold">
                Compare colleges
              </p>

              <p className="mt-1 text-xs text-[#737b8a]">
                {selectedColleges.length} of 3 selected
              </p>

            </div>

            <div className="flex flex-1 flex-wrap gap-2 lg:justify-center">

              {selectedColleges.map(
                (college) => (

                  <button
                    key={college.id}
                    onClick={() =>
                      toggleCompare(
                        college.id
                      )
                    }
                    className="rounded-lg border border-[#dfe3eb] bg-[#f8f9fb] px-4 py-2 text-xs font-semibold"
                  >

                    {college.name}

                    <span className="ml-2 text-gray-400">
                      ×
                    </span>

                  </button>

                )
              )}

            </div>

            <div className="flex gap-2">

              <button
                onClick={clearCompare}
                className="rounded-lg border border-[#dfe3eb] px-4 py-2.5 text-xs font-semibold text-[#697181]"
              >
                Clear
              </button>

              <button
                onClick={goToCompare}
                disabled={
                  selectedColleges.length < 2
                }
                className="rounded-lg bg-[#243b6b] px-5 py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Compare now →
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ================= DESTINATIONS ================= */}

      <section
        id="destinations"
        className="scroll-mt-24 border-y border-[#e5e8ee] bg-white"
      >

        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
            Explore locations
          </p>

          <h2 className="mt-2 text-3xl font-bold md:text-4xl">
            Popular study destinations
          </h2>

          <p className="mt-3 text-sm text-[#737b8a]">
            Choose a destination to find colleges there.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">

            {destinations.map(
              (destination, index) => (

                <button
                  key={destination.city}
                  onClick={() =>
                    searchDestination(
                      destination.city
                    )
                  }
                  className="group rounded-2xl border border-[#e2e5eb] bg-[#fafbfc] p-6 text-left transition hover:-translate-y-1 hover:border-[#bdc7d8] hover:bg-white hover:shadow-lg"
                >

                  <div className="flex items-center justify-between">

                    <span className="text-xs font-bold text-[#9aa1ad]">
                      {String(index + 1).padStart(
                        2,
                        "0"
                      )}
                    </span>

                    <span className="text-[#a1a7b2] group-hover:text-[#243b6b]">
                      →
                    </span>

                  </div>

                  <h3 className="mt-7 font-bold">
                    {destination.city}
                  </h3>

                  <p className="mt-1 text-xs text-[#858c99]">
                    {destination.state}
                  </p>

                </button>

              )
            )}

          </div>

        </div>
      </section>

      {/* ================= COMPARE ================= */}

      <section
        id="compare"
        className="scroll-mt-24 mx-auto max-w-7xl px-6 py-20 lg:px-10"
      >

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b28a32]">
          Compare
        </p>

        <h2 className="mt-2 text-3xl font-bold md:text-4xl">
          Compare your selected colleges
        </h2>

        <p className="mt-3 text-sm text-[#737b8a]">
          Select two or three colleges above to compare them.
        </p>

        {selectedColleges.length < 2 ? (

          <div className="mt-8 rounded-2xl border border-dashed border-[#ccd2dc] bg-white py-16 text-center">

            <p className="font-semibold">
              Select at least 2 colleges
            </p>

            <p className="mt-2 text-sm text-[#737b8a]">
              Use the Compare button on the college cards.
            </p>

            <button
              onClick={scrollToColleges}
              className="mt-6 rounded-lg bg-[#243b6b] px-5 py-3 text-sm font-semibold text-white"
            >
              Browse colleges
            </button>

          </div>

        ) : (

          <div className="mt-8 overflow-hidden rounded-2xl border border-[#e1e5eb] bg-white shadow-sm">

            <div className="overflow-x-auto">

              <table className="w-full min-w-[700px]">

                <thead>

                  <tr className="bg-[#f5f6f8]">

                    <th className="p-5 text-left text-xs uppercase tracking-wider text-[#7e8796]">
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

                </tbody>

              </table>

            </div>
          </div>

        )}

      </section>

      {/* ================= WHY US ================= */}

      <section
        id="why"
        className="scroll-mt-24 bg-[#243b6b] text-white"
      >

        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d8b967]">
            Why CollegeFinder
          </p>

          <h2 className="mt-3 text-4xl font-bold md:text-5xl">
            Less confusion.
            <br />
            Better decisions.
          </h2>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#cbd3e0]">
            Everything is organized in one place so
            students can discover, compare and decide
            more confidently.
          </p>

          <div className="mt-12 grid gap-5 md:grid-cols-3">

            <WhyCard
              number="01"
              title="Discover"
              text="Find colleges based on location, ranking, rating and important information."
            />

            <WhyCard
              number="02"
              title="Compare"
              text="Select colleges and compare their fees, packages and rankings side by side."
            />

            <WhyCard
              number="03"
              title="Decide"
              text="Use organized information to make a more confident college decision."
            />

          </div>

        </div>

      </section>

      {/* ================= FOOTER ================= */}

      <footer className="border-t border-[#e5e8ee] bg-white">

        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-9 md:flex-row md:items-center md:justify-between lg:px-10">

          <div>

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

          <div className="flex flex-wrap gap-6 text-xs text-[#697181]">

            <a href="#colleges">
              Colleges
            </a>

            <a href="#destinations">
              Destinations
            </a>

            <a href="#compare">
              Compare
            </a>

            <Link href="/recommend">
              Recommendations
            </Link>

          </div>

          <p className="text-xs text-[#9aa1ad]">
            © 2026 CollegeFinder
          </p>

        </div>

      </footer>

    </main>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  labels,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  labels?: Record<string, string>;
}) {
  return (
    <div>

      <label className="mb-2 block text-xs font-semibold text-[#697181]">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full rounded-lg border border-[#dfe3eb] bg-white px-3 py-3 text-sm outline-none focus:border-[#243b6b]"
      >

        {options.map((option) => (

          <option
            key={option}
            value={option}
          >
            {labels?.[option] ?? option}
          </option>

        ))}

      </select>

    </div>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>

      <p className="text-[10px] uppercase tracking-wider text-[#9aa1ad]">
        {label}
      </p>

      <p className="mt-1 text-sm font-bold text-[#172033]">
        {value}
      </p>

    </div>
  );
}

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-white p-3">

      <p className="text-[10px] uppercase text-[#9aa0ab]">
        {label}
      </p>

      <p className="mt-1 font-bold">
        {value}
      </p>

    </div>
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

      <td className="p-5 text-sm text-[#858c99]">
        {label}
      </td>

      {values.map((value, index) => (

        <td
          key={`${label}-${index}`}
          className="p-5 text-sm font-semibold text-[#172033]"
        >
          {value}
        </td>

      ))}

    </tr>
  );
}

function WhyCard({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-7">

      <p className="text-xs font-bold text-[#d8b967]">
        {number}
      </p>

      <h3 className="mt-12 text-2xl font-bold">
        {title}
      </h3>

      <p className="mt-4 text-sm leading-7 text-[#cbd3e0]">
        {text}
      </p>

    </div>
  );
}