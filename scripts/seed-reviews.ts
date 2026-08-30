import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import type { Contract } from "../src/prisma/contract.d";
import contractJson from "../src/prisma/contract.json" with { type: "json" };

const db = postgres<Contract>({
  contractJson,
  url: process.env["DATABASE_URL"]!,
});

const reviews = [
  // IIT Hyderabad
  {
    rating: 5,
    comment:
      "Excellent academic environment and very good opportunities for research and placements.",
    authorName: "Rahul",
    collegeId: 1,
  },
  {
    rating: 4.5,
    comment:
      "Good faculty, strong technical culture and a supportive campus environment.",
    authorName: "Ananya",
    collegeId: 1,
  },

  // IIT Madras
  {
    rating: 5,
    comment:
      "Great academics and excellent opportunities for internships and placements.",
    authorName: "Arjun",
    collegeId: 2,
  },
  {
    rating: 4.5,
    comment:
      "Very strong peer group and research opportunities.",
    authorName: "Sneha",
    collegeId: 2,
  },

  // IIT Delhi
  {
    rating: 5,
    comment:
      "Excellent faculty and a very active student community.",
    authorName: "Karthik",
    collegeId: 3,
  },
  {
    rating: 4.5,
    comment:
      "Good balance between academics, projects and extracurricular activities.",
    authorName: "Priya",
    collegeId: 3,
  },

  // IIT Bombay
  {
    rating: 5,
    comment:
      "Outstanding campus, strong placements and excellent learning opportunities.",
    authorName: "Aditya",
    collegeId: 4,
  },
  {
    rating: 4.5,
    comment:
      "Very competitive environment with excellent technical exposure.",
    authorName: "Meera",
    collegeId: 4,
  },

  // IIT Kanpur
  {
    rating: 5,
    comment:
      "Strong focus on academics and research with a great campus culture.",
    authorName: "Vikram",
    collegeId: 5,
  },
  {
    rating: 4,
    comment:
      "Good faculty and plenty of opportunities to work on technical projects.",
    authorName: "Divya",
    collegeId: 5,
  },

  // IIT Kharagpur
  {
    rating: 4.5,
    comment:
      "Large campus with many clubs, courses and placement opportunities.",
    authorName: "Rohan",
    collegeId: 6,
  },
  {
    rating: 4,
    comment:
      "Good academic environment and active student life.",
    authorName: "Sanjana",
    collegeId: 6,
  },

  // NIT Trichy
  {
    rating: 4.5,
    comment:
      "Excellent engineering programs and strong placement opportunities.",
    authorName: "Akhil",
    collegeId: 7,
  },
  {
    rating: 4,
    comment:
      "Good faculty and a strong technical environment.",
    authorName: "Keerthi",
    collegeId: 7,
  },

  // NIT Warangal
  {
    rating: 4.5,
    comment:
      "Good academics, campus life and career opportunities.",
    authorName: "Manish",
    collegeId: 8,
  },
  {
    rating: 4,
    comment:
      "Strong technical courses and a helpful peer community.",
    authorName: "Harika",
    collegeId: 8,
  },

  // IIIT Hyderabad
  {
    rating: 5,
    comment:
      "Excellent computer science environment with strong research exposure.",
    authorName: "Siddharth",
    collegeId: 9,
  },
  {
    rating: 4.5,
    comment:
      "Very good for students interested in computer science and research.",
    authorName: "Nisha",
    collegeId: 9,
  },

  // VIT Vellore
  {
    rating: 4.5,
    comment:
      "Wide range of courses and good opportunities for internships and placements.",
    authorName: "Varun",
    collegeId: 10,
  },
  {
    rating: 4,
    comment:
      "Large campus with many clubs and technical activities.",
    authorName: "Pooja",
    collegeId: 10,
  },
];

async function seedReviews() {
  console.log("🌱 Seeding reviews...");

  for (const review of reviews) {
    await db.orm.public.Review.create(review);
  }

  console.log(`✅ Added ${reviews.length} reviews.`);
}

seedReviews()
  .catch((error) => {
    console.error("❌ Review seed failed:", error);
    process.exit(1);
  });