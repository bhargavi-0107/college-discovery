import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import type { Contract } from "../src/prisma/contract.d";
import contractJson from "../src/prisma/contract.json" with { type: "json" };

const db = postgres<Contract>({
  contractJson,
  url: process.env["DATABASE_URL"]!,
});

const placements = [
  // IIT Hyderabad
  {
    year: 2025,
    averagePackage: 2000000,
    highestPackage: 5000000,
    placementRate: 92,
    collegeId: 1,
  },
  {
    year: 2024,
    averagePackage: 1850000,
    highestPackage: 4500000,
    placementRate: 90,
    collegeId: 1,
  },

  // IIT Madras
  {
    year: 2025,
    averagePackage: 2200000,
    highestPackage: 6000000,
    placementRate: 95,
    collegeId: 2,
  },
  {
    year: 2024,
    averagePackage: 2100000,
    highestPackage: 5500000,
    placementRate: 94,
    collegeId: 2,
  },

  // IIT Delhi
  {
    year: 2025,
    averagePackage: 2500000,
    highestPackage: 6000000,
    placementRate: 96,
    collegeId: 3,
  },
  {
    year: 2024,
    averagePackage: 2350000,
    highestPackage: 5500000,
    placementRate: 95,
    collegeId: 3,
  },

  // IIT Bombay
  {
    year: 2025,
    averagePackage: 2800000,
    highestPackage: 6500000,
    placementRate: 98,
    collegeId: 4,
  },
  {
    year: 2024,
    averagePackage: 2650000,
    highestPackage: 6000000,
    placementRate: 97,
    collegeId: 4,
  },

  // IIT Kanpur
  {
    year: 2025,
    averagePackage: 2600000,
    highestPackage: 6000000,
    placementRate: 96,
    collegeId: 5,
  },
  {
    year: 2024,
    averagePackage: 2450000,
    highestPackage: 5500000,
    placementRate: 95,
    collegeId: 5,
  },

  // IIT Kharagpur
  {
    year: 2025,
    averagePackage: 2400000,
    highestPackage: 5800000,
    placementRate: 95,
    collegeId: 6,
  },
  {
    year: 2024,
    averagePackage: 2250000,
    highestPackage: 5200000,
    placementRate: 94,
    collegeId: 6,
  },

  // NIT Trichy
  {
    year: 2025,
    averagePackage: 1400000,
    highestPackage: 4500000,
    placementRate: 91,
    collegeId: 7,
  },
  {
    year: 2024,
    averagePackage: 1300000,
    highestPackage: 4200000,
    placementRate: 89,
    collegeId: 7,
  },

  // NIT Warangal
  {
    year: 2025,
    averagePackage: 1300000,
    highestPackage: 4200000,
    placementRate: 90,
    collegeId: 8,
  },
  {
    year: 2024,
    averagePackage: 1200000,
    highestPackage: 3900000,
    placementRate: 88,
    collegeId: 8,
  },

  // IIIT Hyderabad
  {
    year: 2025,
    averagePackage: 1800000,
    highestPackage: 5000000,
    placementRate: 94,
    collegeId: 9,
  },
  {
    year: 2024,
    averagePackage: 1700000,
    highestPackage: 4700000,
    placementRate: 92,
    collegeId: 9,
  },

  // VIT Vellore
  {
    year: 2025,
    averagePackage: 900000,
    highestPackage: 4500000,
    placementRate: 88,
    collegeId: 10,
  },
  {
    year: 2024,
    averagePackage: 850000,
    highestPackage: 4200000,
    placementRate: 86,
    collegeId: 10,
  },
];

async function seedPlacements() {
  console.log("🌱 Seeding placements...");

  for (const placement of placements) {
    await db.orm.public.Placement.create(placement);
  }

  console.log(`✅ Added ${placements.length} placement records.`);
}

seedPlacements()
  .catch((error) => {
    console.error("❌ Placement seed failed:", error);
    process.exit(1);
  });