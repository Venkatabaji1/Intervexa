import { connectDB } from '../config/db.js';
import Question from '../models/Question.js';
import { indexKnowledgeBase } from '../services/ragService.js';
import mongoose from 'mongoose';

const SAMPLE_QUESTIONS = [
  {
    question: 'Explain the difference between mutable and immutable data types in Python with examples.',
    category: 'Technical',
    topic: 'Python',
    difficulty: 'Beginner',
    sample_answer: 'Mutable objects (list, dict, set) can be modified in-place after creation, while immutable objects (int, str, tuple) cannot be modified in-place and any change creates a new object.',
    explanation: 'Mutability determines whether an object keeps the same memory identity (id) when updated.'
  },
  {
    question: 'What are Python decorators and how do they work internally?',
    category: 'Technical',
    topic: 'Python',
    difficulty: 'Intermediate',
    sample_answer: 'A decorator is a callable that accepts a function, wraps or extends its behavior using closures, and returns a new callable. @dec is syntactic sugar for func = dec(func).',
    explanation: 'Use @functools.wraps(func) inside the wrapper to preserve original function metadata.'
  },
  {
    question: 'Explain the Node.js Event Loop and the difference between microtasks and macrotasks.',
    category: 'Technical',
    topic: 'JavaScript',
    difficulty: 'Intermediate',
    sample_answer: 'Node.js executes synchronous JS on the call stack, then drains the microtask queue (Promise callbacks, queueMicrotask) completely before moving to the next macrotask phase (timers, I/O callbacks).',
    explanation: 'Understanding microtask priority explains why resolved Promises execute before setTimeout(..., 0).'
  },
  {
    question: 'What is the Virtual DOM in React and how does reconciliation work?',
    category: 'Technical',
    topic: 'React.js',
    difficulty: 'Intermediate',
    sample_answer: 'The Virtual DOM is an in-memory representation of UI elements. During reconciliation, React diffs the previous and next trees using component types and stable keys, then batches minimal real DOM updates.',
    explanation: 'Stable unique keys allow React to track list items across re-renders without recreating DOM nodes.'
  },
  {
    question: 'How do MongoDB compound indexes work and what is the ESR rule?',
    category: 'Technical',
    topic: 'MongoDB',
    difficulty: 'Intermediate',
    sample_answer: 'Compound indexes index multiple fields in order. Following the ESR rule (Equality, Sort, Range) ensures MongoDB filters exact matches first, uses the index for sorting, and scans ranges last.',
    explanation: 'Proper field order avoids in-memory sorts and minimizes scanned documents.'
  },
  {
    question: 'Explain the difference between INNER JOIN, LEFT JOIN, and FULL OUTER JOIN in SQL.',
    category: 'Technical',
    topic: 'SQL',
    difficulty: 'Beginner',
    sample_answer: 'INNER JOIN returns only matching rows from both tables. LEFT JOIN returns all rows from the left table and matched rows from the right (or NULL). FULL OUTER JOIN returns all rows from both tables.',
    explanation: 'Use LEFT JOIN when preserving parent records that may not have child rows yet.'
  },
  {
    question: 'What are ACID properties in a Database Management System?',
    category: 'Technical',
    topic: 'DBMS',
    difficulty: 'Intermediate',
    sample_answer: 'ACID stands for Atomicity (all-or-nothing transactions), Consistency (valid state invariants), Isolation (concurrent transactions do not interfere), and Durability (committed writes survive crashes).',
    explanation: 'Relational databases enforce ACID via write-ahead logs (WAL) and locking/MVCC.'
  },
  {
    question: 'Explain the difference between a Process and a Thread in Operating Systems.',
    category: 'Technical',
    topic: 'Operating Systems',
    difficulty: 'Beginner',
    sample_answer: 'A process has its own isolated virtual address space and system resources, while threads within the same process share heap memory and code but maintain separate stacks and registers.',
    explanation: 'Threads enable faster context switching and data sharing, but require synchronization primitives to avoid race conditions.'
  },
  {
    question: 'Compare TCP and UDP protocols and give real-world use cases for each.',
    category: 'Technical',
    topic: 'Computer Networks',
    difficulty: 'Beginner',
    sample_answer: 'TCP is connection-oriented with 3-way handshake, guaranteed delivery, and ordering (HTTP, email, DBs). UDP is connectionless with minimal overhead and no retransmission (live video, gaming, DNS).',
    explanation: 'Choose TCP for reliability and UDP when low latency outweighs occasional packet loss.'
  },
  {
    question: 'How would you detect a cycle in a linked list in O(1) space?',
    category: 'Technical',
    topic: 'Data Structures and Algorithms',
    difficulty: 'Intermediate',
    sample_answer: "Use Floyd's Tortoise and Hare algorithm with two pointers: slow moves 1 step and fast moves 2 steps. If a cycle exists, fast will eventually meet slow inside the cycle.",
    explanation: 'Runs in O(n) time and O(1) auxiliary space without modifying nodes or using a hash set.'
  },
  {
    question: 'Tell me about yourself and your technical background.',
    category: 'HR',
    topic: 'Self-introduction',
    difficulty: 'Beginner',
    sample_answer: 'Use the Present-Past-Future structure: summarize your current skills/projects, highlight 1-2 measurable achievements, and explain why this role is your next step.',
    explanation: 'Keep it concise (60-90 seconds) and tailored to the target job description.'
  },
  {
    question: 'Describe a time you handled a disagreement or conflict within your team.',
    category: 'HR',
    topic: 'Conflict management',
    difficulty: 'Intermediate',
    sample_answer: 'Use the STAR method: describe the technical disagreement objectively, explain how you listened to your teammate and evaluated trade-offs with data/prototypes, and share the positive outcome.',
    explanation: 'Focus on collaboration, empathy, and shared product goals rather than blame.'
  }
];

async function seed() {
  const conn = await connectDB();
  if (!conn) {
    console.error('❌ Cannot seed database: MongoDB connection unavailable.');
    process.exit(1);
  }

  let inserted = 0;
  for (const q of SAMPLE_QUESTIONS) {
    const res = await Question.updateOne(
      { question: q.question },
      { $setOnInsert: { ...q, created_at: new Date() } },
      { upsert: true }
    );
    if (res.upsertedCount > 0) inserted += 1;
  }

  const totalQuestions = await Question.countDocuments();
  console.log(`✅ Seeded ${inserted} new questions. Total questions in MongoDB: ${totalQuestions}`);

  const ragResult = await indexKnowledgeBase({ force: true });
  console.log(`✅ Indexed ${ragResult.indexed} RAG knowledge chunks into MongoDB.`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
