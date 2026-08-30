import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import type { Contract } from "../src/prisma/contract.d";
import contractJson from "../src/prisma/contract.json" with { type: "json" };

const db = postgres<Contract>({
  contractJson,
  url: process.env["DATABASE_URL"]!,
});

const courses = [
  // IIT Hyderabad
  {
    name: "Computer Science and Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 200000,
    collegeId: 1,
  },
  {
    name: "Electrical Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 200000,
    collegeId: 1,
  },
  {
    name: "Mechanical Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 200000,
    collegeId: 1,
  },

  // IIT Madras
  {
    name: "Computer Science and Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 225000,
    collegeId: 2,
  },
  {
    name: "Electrical Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 225000,
    collegeId: 2,
  },
  {
    name: "Mechanical Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 225000,
    collegeId: 2,
  },

  // IIT Delhi
  {
    name: "Computer Science and Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 215000,
    collegeId: 3,
  },
  {
    name: "Electrical Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 215000,
    collegeId: 3,
  },
  {
    name: "Civil Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 215000,
    collegeId: 3,
  },

  // IIT Bombay
  {
    name: "Computer Science and Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 230000,
    collegeId: 4,
  },
  {
    name: "Electrical Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 230000,
    collegeId: 4,
  },
  {
    name: "Aerospace Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 230000,
    collegeId: 4,
  },

  // IIT Kanpur
  {
    name: "Computer Science and Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 210000,
    collegeId: 5,
  },
  {
    name: "Mechanical Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 210000,
    collegeId: 5,
  },
  {
    name: "Chemical Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 210000,
    collegeId: 5,
  },

  // IIT Kharagpur
  {
    name: "Computer Science and Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 205000,
    collegeId: 6,
  },
  {
    name: "Electrical Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 205000,
    collegeId: 6,
  },
  {
    name: "Civil Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 205000,
    collegeId: 6,
  },

  // NIT Trichy
  {
    name: "Computer Science and Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 160000,
    collegeId: 7,
  },
  {
    name: "Electronics and Communication Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 160000,
    collegeId: 7,
  },
  {
    name: "Mechanical Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 160000,
    collegeId: 7,
  },

  // NIT Warangal
  {
    name: "Computer Science and Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 155000,
    collegeId: 8,
  },
  {
    name: "Electronics and Communication Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 155000,
    collegeId: 8,
  },
  {
    name: "Electrical and Electronics Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 155000,
    collegeId: 8,
  },

  // IIIT Hyderabad
  {
    name: "Computer Science and Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 400000,
    collegeId: 9,
  },
  {
    name: "Electronics and Communication Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 400000,
    collegeId: 9,
  },

  // VIT Vellore
  {
    name: "Computer Science and Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 198000,
    collegeId: 10,
  },
  {
    name: "Information Technology",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 198000,
    collegeId: 10,
  },
  {
    name: "Electronics and Communication Engineering",
    duration: "4 Years",
    degree: "B.Tech",
    fees: 198000,
    collegeId: 10,
  },
];

async function seedCourses() {
  console.log("🌱 Seeding courses...");

  for (const course of courses) {
    await db.orm.public.Course.create(course);
  }

  console.log(`✅ Added ${courses.length} courses.`);
}

seedCourses()
  .catch((error) => {
    console.error("❌ Course seed failed:", error);
    process.exit(1);
  });