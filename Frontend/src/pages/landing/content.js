// Copy and sample data for the landing page, kept out of the layout code.
import { TOPICS } from "../../components/skills/topics";

export const topics = TOPICS.filter((t) => t !== "Other");

/** Navbar links; each `href` is a section id further down the page. */
export const navLinks = [
  { id: "how", label: "How it works", href: "#how-it-works" },
  { id: "explore", label: "Explore", href: "#explore" },
  { id: "teach", label: "For teachers", href: "#teach" },
  { id: "faq", label: "FAQ", href: "#faq" },
];

export const hero = {
  pill: "Free for everyone. No credits, no fees.",
  titleLines: ["Teach what you know.", "Learn what you don't."],
  lead: "SkillSwap pairs people who want to learn with people who love to teach, and most members do both. Pick a match, book one of their open slots and meet on Google Meet.",
  swaps: ["guitar for Python", "Spanish for photography", "baking for budgeting", "yoga for public speaking"],
  primaryCta: { label: "Create your free account", to: "/signup" },
  secondaryCta: { label: "See how it works", href: "#how-it-works" },
  trust: `Members teach ${topics.length} topics, from guitar to public speaking.`,
  trustAvatars: ["MI", "KD", "SK", "AS"],
};

/**
 * The two example cards on the hero noticeboard. Illustrative only; the caption
 * under the board says so. `booked` is the slot that tears off on load.
 */
export const heroCards = [
  {
    initials: "PN",
    name: "Priya Nair",
    rating: "4.9",
    sessions: 23,
    teaches: "Guitar basics",
    wants: "Python",
    slots: ["Tue 6 PM", "Thu 7:30 PM", "Sat 11 AM"],
    booked: 1,
  },
  {
    initials: "AM",
    name: "Arjun Mehta",
    rating: "4.8",
    sessions: 17,
    teaches: "Intro to Python",
    wants: "Guitar",
    slots: ["Mon 8 PM", "Wed 7 PM", "Sun 10 AM"],
  },
];

export const topicStrip = {
  title: "What you can swap",
};

export const explore = {
  title: "Explore what people teach",
  intro:
    "Members list what they can teach, how they teach it and when they're free. Here's a taste of what you'll find.",
  note: "These are example sessions. Sign up to see real members and their open times.",
  cta: { label: "Find your match", to: "/signup" },
};

/** Tabs for the explore section. Every topic in TOPICS belongs to exactly one category. */
export const categories = [
  { id: "all", label: "All" },
  { id: "creative", label: "Creative", topics: ["Art", "Dancing", "Design", "Music", "Photography", "Writing"] },
  { id: "tech", label: "Tech and numbers", topics: ["Mathematics", "Programming", "Science"] },
  { id: "languages", label: "Languages and speaking", topics: ["Languages", "Public Speaking"] },
  { id: "body", label: "Body and mind", topics: ["Sports", "Yoga"] },
  { id: "everyday", label: "Everyday skills", topics: ["Cooking", "Finance"] },
];

/**
 * Example sessions for the explore grid. Illustrative only: the section says so.
 * `featured` sessions make up the "All" tab.
 */
export const sessions = [
  { id: "guitar", title: "Guitar basics", topic: "Music", teacher: "Priya Nair", initials: "PN", rating: "4.9", reviews: 23, level: "Beginner", minutes: 60, format: "online", slots: ["Tue 6 PM", "Thu 7:30 PM"], featured: true },
  { id: "python", title: "Intro to Python", topic: "Programming", teacher: "Arjun Mehta", initials: "AM", rating: "4.8", reviews: 17, level: "Beginner", minutes: 60, format: "online", slots: ["Mon 8 PM", "Wed 7 PM"], featured: true },
  { id: "spanish", title: "Conversational Spanish", topic: "Languages", teacher: "Lucia Fernandes", initials: "LF", rating: "4.9", reviews: 27, level: "Beginner", minutes: 45, format: "online", slots: ["Wed 6 PM", "Sat 10 AM"], featured: true },
  { id: "yoga", title: "Morning yoga flow", topic: "Yoga", teacher: "Nisha Verma", initials: "NV", rating: "5.0", reviews: 22, level: "All levels", minutes: 45, format: "online", slots: ["Mon 7 AM", "Fri 7 AM"], featured: true },
  { id: "sourdough", title: "Sourdough from scratch", topic: "Cooking", teacher: "Farah Ali", initials: "FA", rating: "4.9", reviews: 14, level: "Beginner", minutes: 90, format: "in-person", slots: ["Sat 9 AM", "Sun 9 AM"], featured: true },
  { id: "watercolour", title: "Watercolour for beginners", topic: "Art", teacher: "Sara Khan", initials: "SK", rating: "4.9", reviews: 31, level: "Beginner", minutes: 60, format: "online", slots: ["Sat 11 AM", "Sun 4 PM"], featured: true },
  { id: "photo-walk", title: "Street photography walk", topic: "Photography", teacher: "Kabir Das", initials: "KD", rating: "4.8", reviews: 12, level: "All levels", minutes: 90, format: "in-person", slots: ["Sat 8 AM", "Sun 8 AM"] },
  { id: "ui-critique", title: "UI design critique", topic: "Design", teacher: "Meera Iyer", initials: "MI", rating: "4.9", reviews: 18, level: "Intermediate", minutes: 45, format: "online", slots: ["Tue 8 PM", "Thu 8 PM"] },
  { id: "calculus", title: "Calculus, made visual", topic: "Mathematics", teacher: "Rohan Gupta", initials: "RG", rating: "4.7", reviews: 9, level: "Intermediate", minutes: 60, format: "online", slots: ["Wed 5 PM", "Sat 3 PM"] },
  { id: "astronomy", title: "Astronomy for beginners", topic: "Science", teacher: "Ananya Rao", initials: "AR", rating: "4.8", reviews: 11, level: "Beginner", minutes: 60, format: "online", slots: ["Fri 9 PM", "Sat 9 PM"] },
  { id: "speaking", title: "Speak without notes", topic: "Public Speaking", teacher: "Vikram Shah", initials: "VS", rating: "4.8", reviews: 15, level: "All levels", minutes: 45, format: "online", slots: ["Tue 7 PM", "Sun 6 PM"] },
  { id: "badminton", title: "Badminton footwork", topic: "Sports", teacher: "Dev Malhotra", initials: "DM", rating: "4.7", reviews: 8, level: "Intermediate", minutes: 60, format: "in-person", slots: ["Sat 7 AM", "Sun 7 AM"] },
  { id: "budgeting", title: "Budgeting your first salary", topic: "Finance", teacher: "Aditya Jain", initials: "AJ", rating: "4.8", reviews: 19, level: "Beginner", minutes: 45, format: "online", slots: ["Thu 8 PM", "Sun 5 PM"] },
];

export const howItWorks = {
  title: "How a swap works",
  intro: "Three steps from sign-up to your first session, and nothing to pay at any of them.",
  cta: { label: "Create your free account", to: "/signup" },
  steps: [
    {
      id: "list",
      title: "List what you can teach and what you want to learn",
      body: "Pick your topics, say a little about your level, and set the hours you're free to teach. It takes about a minute.",
    },
    {
      id: "match",
      title: "Get matched both ways",
      body: "We suggest people who teach what you want to learn, and who want to learn what you teach. Read their reviews or message them first.",
    },
    {
      id: "book",
      title: "Book a slot, then meet",
      body: "Request one of their open times. Once they accept, a Google Meet link is created and the session lands on both of your calendars.",
    },
  ],
  // Sample content for the small product pictures beside each step.
  demo: {
    teach: ["Guitar", "Cooking"],
    learn: ["Python", "Spanish"],
    hours: "Tue and Thu evenings, Sat mornings",
    matches: [
      { initials: "AM", name: "Arjun Mehta", detail: "Teaches Python · wants to learn Guitar", twoWay: true },
      { initials: "LF", name: "Lucia Fernandes", detail: "Teaches Spanish · wants to learn Cooking", twoWay: true },
      { initials: "MI", name: "Meera Iyer", detail: "Teaches Python", twoWay: false },
    ],
    bookWith: "Arjun",
    slots: ["Mon 8 PM", "Wed 7 PM", "Sat 4 PM", "Sun 10 AM"],
    chosen: 1,
  },
};

export const twoSides = {
  title: "Two sides of every swap",
  intro: "Most members learn one thing and teach another. Here's what each side looks like.",
  roles: [
    {
      id: "learn",
      label: "I want to learn",
      heading: "Learn from someone who already knows how",
      points: [
        { title: "Matches built around your goals", body: "Suggestions come from the topics you pick, not a generic catalogue." },
        { title: "Reviews before you book", body: "Learners rate their sessions, so you can see how others got on." },
        { title: "Only times that are really free", body: "Teachers publish their weekly hours, and you request one of those." },
        { title: "Message before you commit", body: "Chat in real time to ask questions or agree on what to cover." },
      ],
      cta: { label: "Start learning", to: "/signup" },
    },
    {
      id: "teach",
      label: "I want to teach",
      heading: "Teach what you love, on your own schedule",
      points: [
        { title: "Your skills, your hours", body: "Publish what you teach and when you're free. Nobody can book outside those times." },
        { title: "Every booking is a request", body: "Accept the ones that suit you and decline the rest." },
        { title: "A Meet link in one click", body: "Accepted sessions get a Google Meet link on both calendars." },
        { title: "Learn something back", body: "Your matches include people who teach what you want to learn." },
      ],
      cta: { label: "Start teaching", to: "/signup" },
    },
  ],
  // Sample content for the pictures beside each side.
  demo: {
    chatWith: { initials: "PN", name: "Priya Nair", skill: "Guitar basics" },
    messages: [
      { from: "you", text: "Hi Priya! I've never played before. Is that okay?" },
      { from: "them", text: "Of course. We'll start with three chords and a simple strum." },
      { from: "you", text: "Perfect. I've requested Thursday at 7:30." },
    ],
    requestSent: "Request sent · Thu 7:30 PM",
    week: [
      { day: "Mon", free: false },
      { day: "Tue", free: true, hours: "6–8 PM" },
      { day: "Wed", free: false },
      { day: "Thu", free: true, hours: "6–9 PM" },
      { day: "Fri", free: false },
      { day: "Sat", free: true, hours: "10 AM–1 PM" },
      { day: "Sun", free: false },
    ],
    request: { initials: "AM", name: "Arjun Mehta", skill: "Guitar basics", when: "Thu 7:30 PM · 60 min · Online" },
  },
};

export const why = {
  title: "Everything a skill swap needs",
  intro: "Matching, scheduling, video and reviews in one place, and none of it costs anything.",
  tiles: {
    match: {
      title: "Matches that work both ways",
      body: "Recommendations compare what you want to learn with what others teach, and the other way round, so both people get something from every session.",
    },
    free: {
      title: "Free, for good",
      body: "No credits, no subscriptions, no fees. You trade time and knowledge, not money.",
    },
    week: {
      title: "Book up to a week ahead",
      body: "You see a teacher's open times for the next seven days, laid onto real dates.",
    },
    meet: {
      title: "Google Meet, built in",
      body: "When a teacher accepts, a Meet link is created and the session lands on both calendars.",
    },
    reviews: {
      title: "Reviews after every session",
      body: "Learners rate each session and leave a note, so good teachers are easy to find.",
    },
    modes: {
      title: "Online or in person",
      body: "Each teacher says how they like to meet, so you know before you book.",
    },
    proof: {
      title: "Show your work",
      body: "Teachers can attach certificates or work samples to a skill, so learners know what to expect.",
    },
  },
};

/*
 * "What members say". The section stays hidden while `items` is empty.
 * Only add real quotes from member reviews, and only with that member's permission
 * to show them here. Do not invent, merge or polish quotes; trimming with "…" is fine.
 *   { quote, name, rating (1–5), role: "learner" | "teacher", skill, with }
 *   e.g. role "learner", skill "guitar", with "Priya" → "Learned guitar from Priya"
 * To see the layout in development, open /welcome?preview-testimonials
 */
export const testimonials = {
  title: "What members say",
  intro: "From reviews members left after a session, shared here with their permission.",
  items: [],
};

// Every answer is checked against the app: onboarding (one learn + one teach topic),
// TOPICS + "Other", the skill form, BookingDialog (7 days, optional note), booking
// statuses (teacher accepts/declines, student withdraws while pending), meet.js
// (teacher's Google Calendar event, Meet link, learner invited), feedback (1–5 + note,
// one per teacher). Update the answer if any of those change.
export const faq = {
  title: "Common questions",
  intro: "Straight answers about cost, booking and meeting up.",
  items: [
    {
      id: "free",
      question: "Is SkillSwap really free?",
      answer:
        "Yes. There are no credits, subscriptions or fees. People teach what they know and learn from others in return, and nobody keeps a tally of hours.",
    },
    {
      id: "teach",
      question: "Do I have to teach something to learn?",
      answer:
        "When you sign up you pick at least one topic you'd like to learn and one you could teach, because matches are built from both. It doesn't have to be a professional skill: a language you speak at home, an instrument or a family recipe all count.",
    },
    {
      id: "what",
      question: "What can I teach?",
      answer:
        "Anything that fits our topics, from programming and design to cooking, yoga and public speaking, or choose Other. For each skill you add your experience, your level, the languages you teach in and how you like to meet. Certificates or work samples are optional.",
    },
    {
      id: "book",
      question: "How does booking work?",
      answer:
        "Open a teacher's profile, pick one or more of their open times in the next seven days and send a request, with a note if you like. The teacher accepts or declines it, and you can withdraw a request while it's still waiting.",
    },
    {
      id: "online",
      question: "How do online sessions work?",
      answer:
        "When the teacher accepts, SkillSwap creates a Google Calendar event with a Meet link and sends you an invite. The link is also on your schedule in SkillSwap. Teachers connect their Google account once so the event can be made on their calendar.",
    },
    {
      id: "person",
      question: "Can we meet in person?",
      answer:
        "Yes, if the teacher offers it. Each skill says whether it's online, in person or both. For in-person sessions you agree on a time and place in chat. We'd suggest somewhere public for a first meeting.",
    },
    {
      id: "reviews",
      question: "How do reviews work?",
      answer:
        "After a session you can rate the teacher from 1 to 5 stars and leave a note. Reviews appear on the teacher's profile, and you can leave one review for each teacher.",
    },
  ],
};

export const closingCta = {
  titleLines: ["Bring one skill.", "Leave with another."],
  body: "Create a free account, choose what you'd like to learn and what you could teach, and see who matches.",
  cta: { label: "Create your free account", to: "/signup" },
  signIn: { prompt: "Already a member?", label: "Sign in", to: "/login" },
};

// Footer. Only links to things that exist: page sections and the app's auth routes.
// (There are no privacy/terms pages yet; add a "Legal" column when there are.)
export const footer = {
  tagline: "Teach what you know, learn what you don't. Free for everyone.",
  columns: [
    {
      id: "product",
      title: "Product",
      links: [
        { label: "How it works", href: "#how-it-works" },
        { label: "Why SkillSwap", href: "#why" },
        { label: "FAQ", href: "#faq" },
      ],
    },
    {
      id: "explore",
      title: "Explore",
      links: [
        { label: "What you can swap", href: "#topics" },
        { label: "Example sessions", href: "#explore" },
        { label: "For teachers", href: "#teach" },
      ],
    },
    {
      id: "account",
      title: "Account",
      links: [
        { label: "Create an account", to: "/signup" },
        { label: "Sign in", to: "/login" },
      ],
    },
  ],
  backToTop: "Back to top",
};

export const heroBoardLabel =
  "Example: two member cards pinned to a board. Priya teaches guitar and wants to learn Python; Arjun teaches Python and wants to learn guitar. Priya's Thursday 7:30 PM slot has been torn off and booked.";
