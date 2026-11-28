import type { Post } from "./types"

const NOW = Date.now()
const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

const hoursAgo = (h: number) => new Date(NOW - h * HOUR).toISOString()
const daysAgo = (d: number) => new Date(NOW - d * DAY).toISOString()
const daysAhead = (d: number) => new Date(NOW + d * DAY).toISOString()

type SeedPost = Omit<Post, "createdAt" | "updatedAt">

function withTimestamps(posts: SeedPost[]): Post[] {
  return posts.map((p) => ({
    ...p,
    createdAt: p.postDate,
    updatedAt: p.postDate,
  }))
}

const posts: SeedPost[] = [
  {
    id: "ssc-cgl-2026",
    slug: "ssc-cgl-2026-combined-graduate-level",
    title: "SSC CGL 2026 – Combined Graduate Level Examination",
    category: "latest-jobs",
    organization: "Staff Selection Commission (SSC)",
    state: "Central",
    qualifications: ["Graduate"],
    postDate: hoursAgo(8),
    lastDate: daysAhead(2),
    ageMin: 18,
    ageMax: 32,
    summary:
      "SSC has released the notification for Combined Graduate Level Examination 2026 for Group B and Group C posts in various ministries and departments of the Government of India.",
    dates: [
      { label: "Application Begin", value: "20 Nov 2026" },
      { label: "Last Date for Apply Online", value: "02 Dec 2026" },
      { label: "Last Date Pay Exam Fee", value: "02 Dec 2026" },
      { label: "Correction Window", value: "05 – 07 Dec 2026" },
      { label: "Tier-I Exam Date", value: "Jan 2027" },
    ],
    fees: [
      { category: "General / OBC / EWS", amount: "₹100" },
      { category: "SC / ST / PwD / Women", amount: "₹0" },
      { category: "All Category Female", amount: "₹0" },
    ],
    ageLimit: [
      { label: "Minimum Age", value: "18 Years" },
      { label: "Maximum Age", value: "32 Years" },
      { label: "Age Relaxation", value: "As per SSC rules" },
    ],
    vacancies: [
      { postName: "Assistant Section Officer", total: "3,682", qualification: "Bachelor Degree" },
      { postName: "Inspector (Central Excise)", total: "5,914", qualification: "Bachelor Degree" },
      { postName: "Auditor / Accountant", total: "8,131", qualification: "Bachelor Degree" },
    ],
    links: [
      { label: "Apply Online", url: "https://ssc.gov.in", kind: "apply" },
      { label: "Download Notification", url: "https://ssc.gov.in", kind: "notification" },
      { label: "Official Website", url: "https://ssc.gov.in", kind: "official" },
    ],
  },
  {
    id: "ibps-po-xvi-2026",
    slug: "ibps-po-mt-xvi-2026",
    title: "IBPS PO / MT XVI 2026 – Probationary Officer Recruitment",
    category: "latest-jobs",
    organization: "Institute of Banking Personnel Selection (IBPS)",
    state: "All India",
    qualifications: ["Graduate"],
    postDate: daysAgo(1),
    lastDate: daysAhead(21),
    ageMin: 20,
    ageMax: 30,
    summary:
      "IBPS invites online applications for the post of Probationary Officer / Management Trainee in participating public sector banks across India.",
    dates: [
      { label: "Application Begin", value: "18 Nov 2026" },
      { label: "Last Date for Apply Online", value: "19 Dec 2026" },
      { label: "Preliminary Exam", value: "Feb 2027" },
      { label: "Mains Exam", value: "Mar 2027" },
    ],
    fees: [
      { category: "General / OBC / EWS", amount: "₹850" },
      { category: "SC / ST / PwD", amount: "₹175" },
    ],
    ageLimit: [
      { label: "Minimum Age", value: "20 Years" },
      { label: "Maximum Age", value: "30 Years" },
      { label: "Age Relaxation", value: "OBC 3 yrs, SC/ST 5 yrs" },
    ],
    vacancies: [
      { postName: "Probationary Officer / MT", total: "5,208", qualification: "Graduation in any stream" },
    ],
    links: [
      { label: "Apply Online", url: "https://ibps.in", kind: "apply" },
      { label: "Download Notification", url: "https://ibps.in", kind: "notification" },
      { label: "Official Website", url: "https://ibps.in", kind: "official" },
    ],
  },
  {
    id: "rrb-ntpc-2026",
    slug: "rrb-ntpc-2026-graduate-undergraduate",
    title: "RRB NTPC 2026 – Graduate & Undergraduate Posts",
    category: "latest-jobs",
    organization: "Railway Recruitment Board (RRB)",
    state: "All India",
    qualifications: ["12th", "Graduate"],
    postDate: hoursAgo(30),
    lastDate: daysAhead(15),
    ageMin: 18,
    ageMax: 33,
    summary:
      "Railway Recruitment Board has announced NTPC 2026 for Station Master, Goods Guard, Junior Clerk and other non-technical popular categories.",
    dates: [
      { label: "Application Begin", value: "25 Nov 2026" },
      { label: "Last Date for Apply Online", value: "13 Dec 2026" },
      { label: "Computer Based Test 1", value: "Apr 2027" },
    ],
    fees: [
      { category: "General / OBC / EWS", amount: "₹500" },
      { category: "SC / ST / PwD / Women", amount: "₹250" },
    ],
    ageLimit: [
      { label: "Undergraduate Posts", value: "18 – 33 Years" },
      { label: "Graduate Posts", value: "18 – 33 Years" },
      { label: "Age Relaxation", value: "As per RRB rules" },
    ],
    vacancies: [
      { postName: "Station Master", total: "1,860", qualification: "Graduate" },
      { postName: "Goods Guard", total: "3,144", qualification: "Graduate" },
      { postName: "Junior Clerk cum Typist", total: "4,202", qualification: "12th + Typing" },
    ],
    links: [
      { label: "Apply Online", url: "https://www.rrbcdg.gov.in", kind: "apply" },
      { label: "Download Notification", url: "https://www.rrbcdg.gov.in", kind: "notification" },
      { label: "Official Website", url: "https://indianrailways.gov.in", kind: "official" },
    ],
  },
  {
    id: "bpsc-tre-4-2026",
    slug: "bpsc-tre-4-0-teacher-recruitment-2026",
    title: "BPSC TRE 4.0 – Teacher Recruitment 2026 for 1.2 Lakh Posts",
    category: "latest-jobs",
    organization: "Bihar Public Service Commission (BPSC)",
    state: "Bihar",
    qualifications: ["Graduate", "B.Ed", "Post Graduate"],
    postDate: daysAgo(2),
    lastDate: daysAhead(9),
    ageMin: 18,
    ageMax: 40,
    summary:
      "BPSC Teacher Recruitment 4.0 for Class 1-12 teachers in Bihar government schools. Candidates with D.El.Ed / B.Ed / B.A.Ed are eligible to apply.",
    dates: [
      { label: "Application Begin", value: "22 Nov 2026" },
      { label: "Last Date for Apply Online", value: "07 Dec 2026" },
      { label: "Exam Date", value: "Feb 2027" },
    ],
    fees: [
      { category: "General / OBC", amount: "₹750" },
      { category: "SC / ST / PwD / Female", amount: "₹200" },
    ],
    ageLimit: [
      { label: "Minimum Age", value: "18 Years" },
      { label: "Maximum Age", value: "40 Years (Post-wise)" },
      { label: "Age Relaxation", value: "As per BPSC norms" },
    ],
    vacancies: [
      { postName: "Class 1-5 Teacher", total: "40,000", qualification: "D.El.Ed / B.El.Ed" },
      { postName: "Class 6-8 Teacher", total: "35,000", qualification: "B.Ed + TET" },
      { postName: "Class 9-10 Teacher", total: "28,000", qualification: "PG + B.Ed + STET" },
      { postName: "Class 11-12 Teacher", total: "17,000", qualification: "PG + B.Ed + STET" },
    ],
    links: [
      { label: "Apply Online", url: "https://bpsc.bihar.gov.in", kind: "apply" },
      { label: "Download Notification", url: "https://bpsc.bihar.gov.in", kind: "notification" },
      { label: "Official Website", url: "https://bpsc.bihar.gov.in", kind: "official" },
    ],
  },
  {
    id: "ssc-chsl-admit-card-2026",
    slug: "ssc-chsl-2026-tier-1-admit-card",
    title: "SSC CHSL 2026 Tier-I Admit Card Released",
    category: "admit-card",
    organization: "Staff Selection Commission (SSC)",
    state: "Central",
    qualifications: ["12th"],
    postDate: hoursAgo(5),
    ageMin: 18,
    ageMax: 27,
    summary:
      "The Staff Selection Commission has released the Tier-I admit card for Combined Higher Secondary Level Examination 2026. Download your hall ticket using registration number and password.",
    dates: [
      { label: "Admit Card Released", value: "28 Nov 2026" },
      { label: "Exam Date", value: "04 Dec 2026" },
      { label: "Exam Shift", value: "As per admit card" },
    ],
    fees: [{ category: "Admit Card Fee", amount: "Free" }],
    ageLimit: [
      { label: "Minimum Age", value: "18 Years" },
      { label: "Maximum Age", value: "27 Years" },
    ],
    vacancies: [
      { postName: "LDC / JSA", total: "3,712", qualification: "12th Pass" },
      { postName: "Data Entry Operator", total: "1,004", qualification: "12th Pass" },
    ],
    links: [
      { label: "Download Admit Card", url: "https://ssc.gov.in", kind: "admit-card" },
      { label: "Download Notification", url: "https://ssc.gov.in", kind: "notification" },
      { label: "Official Website", url: "https://ssc.gov.in", kind: "official" },
    ],
  },
  {
    id: "upsc-cse-admit-card-2026",
    slug: "upsc-civil-services-prelims-2026-admit-card",
    title: "UPSC Civil Services Prelims 2026 Admit Card",
    category: "admit-card",
    organization: "Union Public Service Commission (UPSC)",
    state: "All India",
    qualifications: ["Graduate"],
    postDate: daysAgo(1),
    ageMin: 21,
    ageMax: 32,
    summary:
      "UPSC has released e-Admit Cards for the Civil Services Preliminary Examination 2026. Candidates must carry a printed copy of the admit card along with photo ID to the exam centre.",
    dates: [
      { label: "Admit Card Released", value: "27 Nov 2026" },
      { label: "Prelims Exam Date", value: "07 Dec 2026" },
    ],
    fees: [{ category: "Admit Card Fee", amount: "Free" }],
    ageLimit: [
      { label: "Minimum Age", value: "21 Years" },
      { label: "Maximum Age", value: "32 Years" },
    ],
    vacancies: [{ postName: "IAS / IPS / IFS", total: "1,056", qualification: "Graduate" }],
    links: [
      { label: "Download Admit Card", url: "https://upsc.gov.in", kind: "admit-card" },
      { label: "Official Website", url: "https://upsc.gov.in", kind: "official" },
    ],
  },
  {
    id: "bihar-police-constable-admit-card-2026",
    slug: "bihar-police-constable-2026-admit-card",
    title: "Bihar Police Constable 2026 Written Exam Admit Card",
    category: "admit-card",
    organization: "Central Selection Board of Constable (CSBC), Bihar",
    state: "Bihar",
    qualifications: ["12th"],
    postDate: daysAgo(3),
    ageMin: 18,
    ageMax: 25,
    summary:
      "CSBC Bihar has released the admit card for the Constable written examination. Candidates can download the call letter from the official portal using their registration details.",
    dates: [
      { label: "Admit Card Released", value: "25 Nov 2026" },
      { label: "Written Exam Date", value: "02 Dec 2026" },
      { label: "Exam Time", value: "10:00 AM – 12:00 PM" },
    ],
    fees: [{ category: "Admit Card Fee", amount: "Free" }],
    ageLimit: [
      { label: "Minimum Age", value: "18 Years" },
      { label: "Maximum Age", value: "25 Years (Male Gen)" },
    ],
    vacancies: [{ postName: "Constable", total: "21,391", qualification: "12th Pass" }],
    links: [
      { label: "Download Admit Card", url: "https://csbc.bih.nic.in", kind: "admit-card" },
      { label: "Download Notification", url: "https://csbc.bih.nic.in", kind: "notification" },
      { label: "Official Website", url: "https://csbc.bih.nic.in", kind: "official" },
    ],
  },
  {
    id: "upsc-cse-prelims-result-2026",
    slug: "upsc-civil-services-prelims-2026-result",
    title: "UPSC Civil Services Prelims 2026 Result Declared",
    category: "result",
    organization: "Union Public Service Commission (UPSC)",
    state: "All India",
    qualifications: ["Graduate"],
    postDate: hoursAgo(10),
    ageMin: 21,
    ageMax: 32,
    summary:
      "UPSC has declared the result of Civil Services Preliminary Examination 2026. Qualified candidates are eligible to appear for the Mains examination. Download the PDF result to check your roll number.",
    dates: [
      { label: "Result Declared", value: "28 Nov 2026" },
      { label: "Mains Exam Date", value: "Mar 2027" },
    ],
    fees: [{ category: "Result Check", amount: "Free" }],
    ageLimit: [
      { label: "Minimum Age", value: "21 Years" },
      { label: "Maximum Age", value: "32 Years" },
    ],
    vacancies: [{ postName: "Civil Services (Mains)", total: "11,000+ qualified", qualification: "Graduate" }],
    links: [
      { label: "Check Result", url: "https://upsc.gov.in", kind: "result" },
      { label: "Official Website", url: "https://upsc.gov.in", kind: "official" },
    ],
  },
  {
    id: "ibps-clerk-xv-final-result",
    slug: "ibps-clerk-xv-final-result-2026",
    title: "IBPS Clerk XV Final Result 2026 Out",
    category: "result",
    organization: "Institute of Banking Personnel Selection (IBPS)",
    state: "All India",
    qualifications: ["Graduate"],
    postDate: daysAgo(2),
    ageMin: 20,
    ageMax: 28,
    summary:
      "IBPS has released the final result and provisional allotment list for Clerk XV recruitment. Candidates can check their result by entering registration number and date of birth.",
    dates: [
      { label: "Final Result Date", value: "26 Nov 2026" },
      { label: "Provisional Allotment", value: "Available Now" },
    ],
    fees: [{ category: "Result Check", amount: "Free" }],
    ageLimit: [
      { label: "Minimum Age", value: "20 Years" },
      { label: "Maximum Age", value: "28 Years" },
    ],
    vacancies: [{ postName: "Clerk", total: "6,128", qualification: "Graduate" }],
    links: [
      { label: "Check Result", url: "https://ibps.in", kind: "result" },
      { label: "Official Website", url: "https://ibps.in", kind: "official" },
    ],
  },
  {
    id: "rrb-group-d-result-2026",
    slug: "rrb-group-d-result-2026",
    title: "RRB Group D Result 2026 – CBT Result Released",
    category: "result",
    organization: "Railway Recruitment Board (RRB)",
    state: "All India",
    qualifications: ["10th"],
    postDate: daysAgo(4),
    ageMin: 18,
    ageMax: 36,
    summary:
      "Railway Recruitment Board has declared the Group D Computer Based Test result. Shortlisted candidates will be called for Physical Efficiency Test (PET).",
    dates: [
      { label: "CBT Result Date", value: "24 Nov 2026" },
      { label: "PET Date", value: "To be announced" },
    ],
    fees: [{ category: "Result Check", amount: "Free" }],
    ageLimit: [
      { label: "Minimum Age", value: "18 Years" },
      { label: "Maximum Age", value: "36 Years" },
    ],
    vacancies: [{ postName: "Level-1 Posts", total: "32,438", qualification: "10th / ITI" }],
    links: [
      { label: "Check Result", url: "https://www.rrbcdg.gov.in", kind: "result" },
      { label: "Official Website", url: "https://indianrailways.gov.in", kind: "official" },
    ],
  },
  {
    id: "ssc-mts-answer-key-2026",
    slug: "ssc-mts-2026-answer-key-response-sheet",
    title: "SSC MTS 2026 Answer Key & Response Sheet Released",
    category: "answer-key",
    organization: "Staff Selection Commission (SSC)",
    state: "Central",
    qualifications: ["10th"],
    postDate: hoursAgo(3),
    ageMin: 18,
    ageMax: 27,
    summary:
      "SSC has released the provisional answer key and candidate response sheet for the MTS examination. Candidates can raise objections against the answer key within the given window.",
    dates: [
      { label: "Answer Key Released", value: "28 Nov 2026" },
      { label: "Objection Last Date", value: "01 Dec 2026" },
      { label: "Fee per Objection", value: "₹100" },
    ],
    fees: [
      { category: "Objection Fee", amount: "₹100 per question" },
      { category: "Answer Key View", amount: "Free" },
    ],
    ageLimit: [
      { label: "Minimum Age", value: "18 Years" },
      { label: "Maximum Age", value: "27 Years" },
    ],
    vacancies: [{ postName: "Multi Tasking Staff", total: "8,326", qualification: "10th Pass" }],
    links: [
      { label: "Download Answer Key", url: "https://ssc.gov.in", kind: "answer-key" },
      { label: "Official Website", url: "https://ssc.gov.in", kind: "official" },
    ],
  },
  {
    id: "uppsc-ro-aro-answer-key-2026",
    slug: "uppsc-ro-aro-2026-answer-key",
    title: "UPPSC RO / ARO 2026 Answer Key & Cut Off",
    category: "answer-key",
    organization: "Uttar Pradesh Public Service Commission (UPPSC)",
    state: "Uttar Pradesh",
    qualifications: ["Graduate"],
    postDate: daysAgo(2),
    ageMin: 21,
    ageMax: 40,
    summary:
      "UPPSC has uploaded the answer key for Review Officer / Assistant Review Officer prelims. Candidates may challenge the answer key online with supporting evidence.",
    dates: [
      { label: "Answer Key Released", value: "26 Nov 2026" },
      { label: "Challenge Last Date", value: "30 Nov 2026" },
    ],
    fees: [{ category: "Challenge Fee", amount: "₹50 per question" }],
    ageLimit: [
      { label: "Minimum Age", value: "21 Years" },
      { label: "Maximum Age", value: "40 Years" },
    ],
    vacancies: [{ postName: "Review Officer / ARO", total: "1,376", qualification: "Graduate" }],
    links: [
      { label: "Download Answer Key", url: "https://uppsc.up.nic.in", kind: "answer-key" },
      { label: "Official Website", url: "https://uppsc.up.nic.in", kind: "official" },
    ],
  },
  {
    id: "neet-ug-answer-key-2026",
    slug: "neet-ug-2026-answer-key",
    title: "NEET UG 2026 Answer Key & OMR Response Sheet",
    category: "answer-key",
    organization: "National Testing Agency (NTA)",
    state: "All India",
    qualifications: ["12th"],
    postDate: daysAgo(1),
    ageMin: 17,
    ageMax: 25,
    summary:
      "NTA has released the provisional answer key for NEET UG 2026. Candidates can check the answer key and download the OMR response sheet from the official website.",
    dates: [
      { label: "Answer Key Released", value: "27 Nov 2026" },
      { label: "Challenge Last Date", value: "29 Nov 2026" },
      { label: "Result Date", value: "Dec 2026" },
    ],
    fees: [{ category: "Challenge Fee", amount: "₹200 per question" }],
    ageLimit: [
      { label: "Minimum Age", value: "17 Years" },
      { label: "Maximum Age", value: "No upper limit" },
    ],
    vacancies: [{ postName: "MBBS / BDS Seats", total: "1,10,000+", qualification: "12th (PCB)" }],
    links: [
      { label: "Download Answer Key", url: "https://neet.nta.nic.in", kind: "answer-key" },
      { label: "Official Website", url: "https://neet.nta.nic.in", kind: "official" },
    ],
  },
  {
    id: "ssc-gd-syllabus-2026",
    slug: "ssc-gd-constable-2026-syllabus-exam-pattern",
    title: "SSC GD Constable 2026 Syllabus & Exam Pattern",
    category: "syllabus",
    organization: "Staff Selection Commission (SSC)",
    state: "Central",
    qualifications: ["10th"],
    postDate: daysAgo(6),
    ageMin: 18,
    ageMax: 23,
    summary:
      "Complete syllabus and exam pattern for SSC GD Constable 2026. The computer based test has 80 questions of 160 marks covering General Intelligence, General Knowledge, Mathematics and English/Hindi.",
    dates: [
      { label: "Notification Date", value: "Nov 2026" },
      { label: "Exam Date", value: "Feb 2027" },
    ],
    fees: [{ category: "Syllabus Download", amount: "Free" }],
    ageLimit: [
      { label: "Minimum Age", value: "18 Years" },
      { label: "Maximum Age", value: "23 Years" },
    ],
    vacancies: [{ postName: "General Duty Constable", total: "39,481", qualification: "10th Pass" }],
    links: [
      { label: "Download Syllabus PDF", url: "https://ssc.gov.in", kind: "notification" },
      { label: "Official Website", url: "https://ssc.gov.in", kind: "official" },
    ],
  },
  {
    id: "upsc-ias-prelims-syllabus-2026",
    slug: "upsc-ias-prelims-2026-syllabus",
    title: "UPSC IAS Prelims 2026 Syllabus & Exam Pattern",
    category: "syllabus",
    organization: "Union Public Service Commission (UPSC)",
    state: "All India",
    qualifications: ["Graduate"],
    postDate: daysAgo(10),
    ageMin: 21,
    ageMax: 32,
    summary:
      "Detailed syllabus for UPSC Civil Services Preliminary Examination 2026, including General Studies Paper I and CSAT Paper II, marking scheme and negative marking rules.",
    dates: [
      { label: "Notification Date", value: "Jan 2027" },
      { label: "Prelims Exam Date", value: "May 2027" },
    ],
    fees: [{ category: "Syllabus Download", amount: "Free" }],
    ageLimit: [
      { label: "Minimum Age", value: "21 Years" },
      { label: "Maximum Age", value: "32 Years" },
    ],
    vacancies: [{ postName: "Civil Services", total: "1,000+", qualification: "Graduate" }],
    links: [
      { label: "Download Syllabus PDF", url: "https://upsc.gov.in", kind: "notification" },
      { label: "Official Website", url: "https://upsc.gov.in", kind: "official" },
    ],
  },
  {
    id: "sbi-clerk-syllabus-2026",
    slug: "sbi-clerk-2026-syllabus-exam-pattern",
    title: "SBI Clerk 2026 Syllabus & Exam Pattern (Prelims + Mains)",
    category: "syllabus",
    organization: "State Bank of India (SBI)",
    state: "All India",
    qualifications: ["Graduate"],
    postDate: daysAgo(1),
    ageMin: 20,
    ageMax: 28,
    summary:
      "Section-wise syllabus, marking scheme and previous year cut-offs for SBI Junior Associate (Clerk) 2026. Prelims has English, Quantitative Aptitude and Reasoning Ability.",
    dates: [
      { label: "Notification Date", value: "Dec 2026" },
      { label: "Prelims Exam Date", value: "Jan 2027" },
    ],
    fees: [{ category: "Syllabus Download", amount: "Free" }],
    ageLimit: [
      { label: "Minimum Age", value: "20 Years" },
      { label: "Maximum Age", value: "28 Years" },
    ],
    vacancies: [{ postName: "Junior Associate (Clerk)", total: "8,773", qualification: "Graduate" }],
    links: [
      { label: "Download Syllabus PDF", url: "https://sbi.co.in/careers", kind: "notification" },
      { label: "Official Website", url: "https://sbi.co.in/careers", kind: "official" },
    ],
  },
  {
    id: "bihar-iti-cat-2026",
    slug: "bihar-iti-cat-2026-admission",
    title: "Bihar ITI CAT 2026 – Online Admission Counselling",
    category: "admission",
    organization: "Bihar Combined Entrance Competitive Examination Board (BCECEB)",
    state: "Bihar",
    qualifications: ["10th"],
    postDate: hoursAgo(12),
    lastDate: daysAhead(2),
    ageMin: 14,
    ageMax: 40,
    summary:
      "Online application for admission to ITI trades in government and private industrial training institutes of Bihar through ITI CAT 2026 counselling.",
    dates: [
      { label: "Application Begin", value: "26 Nov 2026" },
      { label: "Last Date for Apply Online", value: "30 Nov 2026" },
      { label: "Merit List", value: "Dec 2026" },
    ],
    fees: [
      { category: "General / OBC / EWS", amount: "₹750" },
      { category: "SC / ST / PwD", amount: "₹400" },
    ],
    ageLimit: [
      { label: "Minimum Age", value: "14 Years" },
      { label: "Maximum Age", value: "No upper limit" },
    ],
    vacancies: [
      { postName: "Electrician", total: "12,400 seats", qualification: "10th Pass" },
      { postName: "Fitter", total: "9,800 seats", qualification: "10th Pass" },
      { postName: "Welder", total: "6,200 seats", qualification: "10th Pass" },
    ],
    links: [
      { label: "Apply Online", url: "https://bceceboard.bihar.gov.in", kind: "apply" },
      { label: "Download Notification", url: "https://bceceboard.bihar.gov.in", kind: "notification" },
      { label: "Official Website", url: "https://bceceboard.bihar.gov.in", kind: "official" },
    ],
  },
  {
    id: "nta-cuet-ug-2026",
    slug: "nta-cuet-ug-2026-admission",
    title: "NTA CUET UG 2026 – Central University Admission",
    category: "admission",
    organization: "National Testing Agency (NTA)",
    state: "All India",
    qualifications: ["12th"],
    postDate: daysAgo(2),
    lastDate: daysAhead(8),
    ageMin: 16,
    ageMax: 30,
    summary:
      "Common University Entrance Test (CUET UG) 2026 for admission to undergraduate programmes in 250+ central, state and private universities across India.",
    dates: [
      { label: "Application Begin", value: "20 Nov 2026" },
      { label: "Last Date for Apply Online", value: "06 Dec 2026" },
      { label: "Exam Date", value: "May 2027" },
    ],
    fees: [
      { category: "General (3 subjects)", amount: "₹1,000" },
      { category: "OBC / EWS", amount: "₹900" },
      { category: "SC / ST / PwD", amount: "₹800" },
    ],
    ageLimit: [
      { label: "Minimum Age", value: "16 Years" },
      { label: "Maximum Age", value: "No upper limit" },
    ],
    vacancies: [
      { postName: "UG Programmes (All Universities)", total: "2,50,000+ seats", qualification: "12th Pass" },
    ],
    links: [
      { label: "Apply Online", url: "https://cuet.nta.nic.in", kind: "apply" },
      { label: "Download Notification", url: "https://cuet.nta.nic.in", kind: "notification" },
      { label: "Official Website", url: "https://cuet.nta.nic.in", kind: "official" },
    ],
  },
  {
    id: "nsp-scholarship-2026",
    slug: "national-scholarship-portal-2026",
    title: "National Scholarship Portal 2026 – Apply for Scholarships",
    category: "admission",
    organization: "Ministry of Electronics & IT, Government of India",
    state: "All India",
    qualifications: ["10th", "12th", "Graduate", "Post Graduate"],
    postDate: daysAgo(1),
    lastDate: daysAhead(25),
    ageMin: 13,
    ageMax: 35,
    summary:
      "National Scholarship Portal (NSP) 2026 is open for pre-matric, post-matric and merit-cum-means scholarships for SC/ST/OBC/minority and general category students.",
    dates: [
      { label: "Application Begin", value: "15 Nov 2026" },
      { label: "Last Date for Apply Online", value: "23 Dec 2026" },
      { label: "Verification by Institute", value: "Jan 2027" },
    ],
    fees: [{ category: "Application Fee", amount: "Free" }],
    ageLimit: [
      { label: "Minimum Age", value: "As per scheme" },
      { label: "Maximum Age", value: "As per scheme" },
    ],
    vacancies: [
      { postName: "Pre-Matric Scholarship", total: "Open", qualification: "Class 9-10" },
      { postName: "Post-Matric Scholarship", total: "Open", qualification: "Class 11 onwards" },
      { postName: "Merit-cum-Means Scholarship", total: "Open", qualification: "Graduate / PG" },
    ],
    links: [
      { label: "Apply Online", url: "https://scholarships.gov.in", kind: "apply" },
      { label: "Download Notification", url: "https://scholarships.gov.in", kind: "notification" },
      { label: "Official Website", url: "https://scholarships.gov.in", kind: "official" },
    ],
  },
]

export function buildSeedPosts(): Post[] {
  return withTimestamps(posts)
}
