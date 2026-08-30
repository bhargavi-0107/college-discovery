import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import type { Contract } from "../src/prisma/contract.d";
import contractJson from "../src/prisma/contract.json" with { type: "json" };

const db = postgres<Contract>({
  contractJson,
  url: process.env["DATABASE_URL"]!,
});

const colleges = [
  {
    name: "IIT Hyderabad",
    location: "Hyderabad",
    state: "Telangana",
    fees: 200000,
    rating: 4.6,
    description: "A premier institute offering engineering and technology programs.",
    nirfRank: 8,
    averagePackage: 2000000,
    highestPackage: 5000000,
  },
  {
    name: "IIT Madras",
    location: "Chennai",
    state: "Tamil Nadu",
    fees: 225000,
    rating: 4.8,
    description: "One of India's leading institutes for engineering and research.",
    nirfRank: 1,
    averagePackage: 2200000,
    highestPackage: 6000000,
  },
  {
    name: "IIT Delhi",
    location: "New Delhi",
    state: "Delhi",
    fees: 215000,
    rating: 4.8,
    description: "A leading technical institute known for research and placements.",
    nirfRank: 4,
    averagePackage: 2500000,
    highestPackage: 6000000,
  },
  {
    name: "IIT Bombay",
    location: "Mumbai",
    state: "Maharashtra",
    fees: 230000,
    rating: 4.9,
    description: "A premier engineering institute with excellent academic programs.",
    nirfRank: 3,
    averagePackage: 2800000,
    highestPackage: 6500000,
  },
  {
    name: "IIT Kanpur",
    location: "Kanpur",
    state: "Uttar Pradesh",
    fees: 210000,
    rating: 4.7,
    description: "A renowned institute focused on engineering, science and innovation.",
    nirfRank: 5,
    averagePackage: 2600000,
    highestPackage: 6000000,
  },
  {
    name: "IIT Kharagpur",
    location: "Kharagpur",
    state: "West Bengal",
    fees: 205000,
    rating: 4.7,
    description: "One of India's oldest IITs with strong engineering programs.",
    nirfRank: 6,
    averagePackage: 2400000,
    highestPackage: 5800000,
  },
  {
    name: "NIT Trichy",
    location: "Tiruchirappalli",
    state: "Tamil Nadu",
    fees: 160000,
    rating: 4.5,
    description: "A highly regarded National Institute of Technology.",
    nirfRank: 9,
    averagePackage: 1400000,
    highestPackage: 4500000,
  },
  {
    name: "NIT Warangal",
    location: "Warangal",
    state: "Telangana",
    fees: 155000,
    rating: 4.5,
    description: "A leading engineering institute with strong technical programs.",
    nirfRank: 21,
    averagePackage: 1300000,
    highestPackage: 4200000,
  },
  {
    name: "IIIT Hyderabad",
    location: "Hyderabad",
    state: "Telangana",
    fees: 400000,
    rating: 4.6,
    description: "A research-oriented institute specializing in computer science.",
    nirfRank: 47,
    averagePackage: 1800000,
    highestPackage: 5000000,
  },
  {
    name: "VIT Vellore",
    location: "Vellore",
    state: "Tamil Nadu",
    fees: 198000,
    rating: 4.3,
    description: "A private university offering a wide range of engineering programs.",
    nirfRank: 11,
    averagePackage: 900000,
    highestPackage: 4500000,
  },
];

async function seed() {
  console.log("🌱 Seeding colleges...");

  for (const college of colleges) {
    await db.orm.public.College.create(college);
  }

  console.log(`✅ Added ${colleges.length} colleges.`);
}

seed()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  });