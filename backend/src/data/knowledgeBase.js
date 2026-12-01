/**
 * Curated Interview Knowledge Base for Intervexa RAG Pipeline.
 * Each document is chunked, embedded, and stored in MongoDB `knowledge_chunks`
 * to ground AI Mock Interviews, Answer Evaluations, Resume Analysis, and AI Assistant responses.
 */
export const KNOWLEDGE_BASE_DOCS = [
  {
    source_id: 'kb-python-core',
    title: 'Python Core & Internals',
    topic: 'Python',
    category: 'Technical',
    content: `Python Core Interview Guide:
- Mutability: Lists, dicts, and sets are mutable (in-place mutation preserves object id). Tuples, strings, ints, and frozensets are immutable.
- Decorators: Callables that wrap another function using closures (@functools.wraps preserves __name__ and __doc__). Common uses: authentication middleware, caching, timing, rate limiting.
- Generators & Iterators: Generators use 'yield' to produce values lazily with O(1) memory footprint instead of materializing full lists in memory.
- GIL (Global Interpreter Lock): CPython mutex ensuring one thread executes Python bytecode at a time. Threading helps I/O-bound tasks (network/disk), while multiprocessing or asyncio is used for CPU-bound or high-concurrency I/O tasks.
- Memory Management: Reference counting + generational garbage collector for cyclic references.`
  },
  {
    source_id: 'kb-javascript-node',
    title: 'JavaScript, Node.js & Express Architecture',
    topic: 'JavaScript',
    category: 'Technical',
    content: `JavaScript & Node.js Interview Guide:
- Event Loop: Call stack, Microtask queue (Promises, queueMicrotask, process.nextTick), and Macrotask/Callback queue (setTimeout, I/O). Microtasks drain completely before the next macrotask.
- Closures: A function retains lexical access to outer scope variables even after the outer function returns. Used for data encapsulation, currying, and middleware factories.
- Express.js Middleware: Functions with (req, res, next) signature executed sequentially. Used for JWT authentication, request validation, logging, CORS, and centralized error handling (err, req, res, next).
- Async Error Handling: Always wrap async Express routes in try/catch or an asyncHandler wrapper and forward errors to next(err) to avoid unhandled promise rejections.`
  },
  {
    source_id: 'kb-react-frontend',
    title: 'React.js Rendering, Hooks & State Management',
    topic: 'React.js',
    category: 'Technical',
    content: `React.js Interview Guide:
- Virtual DOM & Reconciliation: React builds a lightweight Virtual DOM tree, diffs changes using keys and heuristics (Fiber architecture), and batches minimal DOM updates.
- Hooks: useState for local state, useEffect for side effects (cleanup functions prevent memory leaks), useMemo/useCallback for memoizing expensive computations and stable function references, useContext for avoiding prop drilling.
- Performance Optimization: Code splitting with React.lazy/Suspense, virtualization for long lists, avoiding unnecessary re-renders by keeping state local and using proper list keys (never array index for dynamic lists).`
  },
  {
    source_id: 'kb-mongodb-nosql',
    title: 'MongoDB Schema Design, Indexing & Aggregations',
    topic: 'MongoDB',
    category: 'Technical',
    content: `MongoDB & NoSQL Interview Guide:
- Embedding vs Referencing: Embed related data accessed together (1-to-few, e.g., questions inside an interview). Reference across collections (1-to-many/many-to-many, e.g., answers referencing interview_id and user_id) to avoid unbounded document growth (16MB limit).
- Indexing: Single-field, compound (ESR rule: Equality, Sort, Range), and unique indexes speed up reads at the cost of write overhead and RAM.
- Aggregation Pipeline: $match (filter early to use indexes), $group ($avg, $sum, $max), $sort, $project, $lookup (joins).
- RAG with MongoDB: Store document chunks and their vector embeddings in a collection, retrieve top-k chunks via cosine similarity or Atlas Vector Search, and pass them as grounded context to the LLM.`
  },
  {
    source_id: 'kb-sql-dbms',
    title: 'SQL Joins, Normalization & DBMS ACID Properties',
    topic: 'SQL',
    category: 'Technical',
    content: `SQL & DBMS Interview Guide:
- SQL Joins: INNER JOIN (matching rows in both tables), LEFT JOIN (all left rows + matching right or NULL), RIGHT JOIN, FULL OUTER JOIN.
- ACID Properties: Atomicity (all or nothing), Consistency (valid state transitions), Isolation (concurrent transactions don't corrupt each other; levels: Read Uncommitted, Read Committed, Repeatable Read, Serializable), Durability (committed data survives crashes via WAL).
- Normalization: 1NF (atomic values), 2NF (no partial dependency on composite key), 3NF (no transitive dependency). Denormalization trades storage/write redundancy for read speed.`
  },
  {
    source_id: 'kb-dsa-fundamentals',
    title: 'Data Structures & Algorithms Patterns',
    topic: 'Data Structures and Algorithms',
    category: 'Technical',
    content: `DSA Interview Guide:
- Complexity Analysis: Always state Time and Space Big-O complexity and discuss worst-case vs average-case.
- Hash Maps / Sets: O(1) average lookup for Two Sum, frequency counting, deduplication.
- Two Pointers & Sliding Window: O(n) solutions for sorted arrays, palindromes, and contiguous subarray/substring problems.
- Trees & Graphs: BFS (shortest path in unweighted graph, level-order traversal using queue) vs DFS (cycle detection, topological sort, backtracking using stack/recursion).
- Dynamic Programming: Identify overlapping subproblems and optimal substructure; compare top-down memoization vs bottom-up tabulation.`
  },
  {
    source_id: 'kb-system-design-api',
    title: 'RESTful API Design, Security & System Design',
    topic: 'API Design',
    category: 'Technical',
    content: `REST API & System Design Interview Guide:
- REST Semantics: GET (safe, idempotent), POST (create), PUT (replace, idempotent), PATCH (partial update), DELETE (idempotent). Proper HTTP status codes: 200, 201, 400, 401, 403, 404, 409, 429, 500.
- Authentication: Stateless JWT (Header.Payload.Signature) sent in Authorization: Bearer <token>; passwords hashed with bcrypt/Argon2 using per-user salts.
- Reliability & Scaling: Rate limiting, pagination, database indexing, input validation, graceful fallbacks when external AI/LLM services are unavailable.`
  },
  {
    source_id: 'kb-os-networks',
    title: 'Operating Systems & Computer Networks',
    topic: 'Operating Systems',
    category: 'Technical',
    content: `OS & Computer Networks Interview Guide:
- Process vs Thread: Processes have isolated virtual memory spaces; threads share process memory/heap and have separate stacks/registers (faster context switch, requires mutex/semaphores to avoid race conditions).
- Deadlock Conditions: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.
- TCP vs UDP: TCP is connection-oriented (3-way handshake SYN, SYN-ACK, ACK), reliable, ordered; UDP is connectionless, low-latency (video streaming, DNS).
- HTTPS & TLS: Asymmetric handshake exchanges session key, symmetric encryption secures payload.`
  },
  {
    source_id: 'kb-hr-behavioral',
    title: 'HR & Behavioral Interviews (STAR Method)',
    topic: 'Behavioral',
    category: 'HR',
    content: `HR & Behavioral Interview Guide:
- STAR Method: Situation (brief context), Task (your responsibility), Action (specific steps YOU took, using 'I' not 'we'), Result (quantifiable outcome and lesson learned).
- Self-Introduction: Present-Past-Future formula (current role/skills -> key past achievement -> why this role/company). Keep under 90 seconds.
- Conflict Management: Focus on objective data, active listening, shared product goals, and constructive resolution without blaming teammates.
- Strengths & Weaknesses: Pair strengths with concrete project proof; frame weaknesses as real growth areas with active steps taken to improve.`
  },
  {
    source_id: 'kb-role-rubrics',
    title: 'Role-Specific Expectations for Resume & Mock Evaluation',
    topic: 'Career & Roles',
    category: 'Technical',
    content: `Role Expectations Rubric:
- Full-Stack Developer: React/frontend state management, REST APIs (Node.js/Express or Python/Flask), MongoDB/SQL schema design, JWT auth, deployment, end-to-end testing.
- Backend Developer: API design, database indexing & query optimization, authentication/security, error handling, async processing, testing.
- Frontend Developer: React lifecycle/hooks, Tailwind/CSS responsive layout, accessibility, state management, browser performance & API integration.
- Python Developer: Pythonic idioms, OOP, decorators/generators, Flask/FastAPI, Pytest, database ORM/PyMongo.
- Java Developer: JVM internals, Collections framework, Spring Boot, OOP/SOLID principles, concurrency, SQL/JPA.`
  }
];

export default KNOWLEDGE_BASE_DOCS;
