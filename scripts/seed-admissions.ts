import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import type { Contract } from "../src/prisma/contract.d";
import contractJson from "../src/prisma/contract.json" with { type: "json" };

const db = postgres<Contract>({
  contractJson,
  url: process.env["DATABASE_URL"]!,
});

const admissions = [
  {
    collegeId: 1,
    entranceExam: "JEE Advanced",
    eligibility:
      "Admission to undergraduate programs is through JEE Advanced, subject to the applicable eligibility requirements.",
    admissionProcess:
      "Qualify JEE Advanced and participate in JoSAA counselling and seat allocation.",
    applicationMode: "Online",
  },
  {
    collegeId: 2,
    entranceExam: "JEE Advanced",
    eligibility:
      "Undergraduate admission is through JEE Advanced, subject to the applicable eligibility requirements.",
    admissionProcess:
      "Qualify JEE Advanced and participate in JoSAA counselling and seat allocation.",
    applicationMode: "Online",
  },
  {
    collegeId: 3,
    entranceExam: "JEE Advanced",
    eligibility:
      "Undergraduate admission is through JEE Advanced, subject to the applicable eligibility requirements.",
    admissionProcess:
      "Qualify JEE Advanced and participate in JoSAA counselling and seat allocation.",
    applicationMode: "Online",
  },
  {
    collegeId: 4,
    entranceExam: "JEE Advanced",
    eligibility:
      "Undergraduate admission is through JEE Advanced, subject to the applicable eligibility requirements.",
    admissionProcess:
      "Qualify JEE Advanced and participate in JoSAA counselling and seat allocation.",
    applicationMode: "Online",
  },
  {
    collegeId: 5,
    entranceExam: "JEE Advanced",
    eligibility:
      "Undergraduate admission is through JEE Advanced, subject to the applicable eligibility requirements.",
    admissionProcess:
      "Qualify JEE Advanced and participate in JoSAA counselling and seat allocation.",
    applicationMode: "Online",
  },
  {
    collegeId: 6,
    entranceExam: "JEE Advanced",
    eligibility:
      "Undergraduate admission is through JEE Advanced, subject to the applicable eligibility requirements.",
    admissionProcess:
      "Qualify JEE Advanced and participate in JoSAA counselling and seat allocation.",
    applicationMode: "Online",
  },
  {
    collegeId: 7,
    entranceExam: "JEE Main",
    eligibility:
      "B.Tech admission uses JEE Main performance together with the applicable qualifying-examination requirements.",
    admissionProcess:
      "Qualify JEE Main and participate in JoSAA or CSAB counselling for seat allocation.",
    applicationMode: "Online",
  },
  {
    collegeId: 8,
    entranceExam: "JEE Main",
    eligibility:
      "B.Tech admission uses JEE Main performance together with the applicable qualifying-examination requirements.",
    admissionProcess:
      "Qualify JEE Main and participate in JoSAA or CSAB counselling for seat allocation.",
    applicationMode: "Online",
  },
  {
    collegeId: 9,
    entranceExam: "JEE Main",
    eligibility:
      "Applicants using the JEE Main admission route must appear for JEE Main and meet the institute's applicable qualifying requirements.",
    admissionProcess:
      "Apply through the institute's admissions process and submit the required JEE Main information.",
    applicationMode: "Online",
  },
  {
    collegeId: 10,
    entranceExam: "VITEEE",
    eligibility:
      "Candidates must satisfy the applicable VITEEE and qualifying-examination requirements for B.Tech admission.",
    admissionProcess:
      "Apply online, appear for VITEEE, receive a merit rank, and participate in online counselling.",
    applicationMode: "Online",
  },
];

async function seedAdmissions() {
  console.log("🌱 Adding admission information...");

  for (const admission of admissions) {
    await db.orm.public.College
      .where({ id: admission.collegeId })
      .update({
        entranceExam: admission.entranceExam,
        eligibility: admission.eligibility,
        admissionProcess: admission.admissionProcess,
        applicationMode: admission.applicationMode,
      });
  }

  console.log("✅ Admission information added successfully.");
}

seedAdmissions()
  .catch((error) => {
    console.error("❌ Admission seed failed:", error);
    process.exit(1);
  });