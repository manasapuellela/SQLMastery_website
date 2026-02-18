import { useState, useEffect, useRef } from "react";

const initSQL = async () => {
  const SQL = await window.initSqlJs({ locateFile: f => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/${f}` });
  return SQL;
};

const PROJECTS = [
  {
    id: "music",
    title: "Music Library DB",
    level: "Beginner",
    icon: "🎵",
    color: "#22d3ee",
    desc: "Learn the fundamentals by querying a music streaming database.",
    setup: `
      CREATE TABLE artists (id INTEGER PRIMARY KEY, name TEXT, genre TEXT, country TEXT);
      CREATE TABLE albums (id INTEGER PRIMARY KEY, title TEXT, artist_id INTEGER, year INTEGER);
      CREATE TABLE songs (id INTEGER PRIMARY KEY, title TEXT, album_id INTEGER, duration INTEGER, plays INTEGER);
      INSERT INTO artists VALUES (1,'The Beatles','Rock','UK'),(2,'Miles Davis','Jazz','US'),(3,'Daft Punk','Electronic','France'),(4,'Adele','Pop','UK'),(5,'Kendrick Lamar','Hip-Hop','US');
      INSERT INTO albums VALUES (1,'Abbey Road',1,1969),(2,'Kind of Blue',2,1959),(3,'Random Access Memories',3,2013),(4,'21',4,2011),(5,'To Pimp a Butterfly',5,2015);
      INSERT INTO songs VALUES (1,'Come Together',1,259,980000),(2,'Something',1,182,870000),(3,'So What',2,544,1200000),(4,'Flamenco Sketches',2,396,750000),(5,'Get Lucky',3,369,2100000),(6,'Lose Yourself to Dance',3,345,1500000),(7,'Rolling in the Deep',4,228,3200000),(8,'Someone Like You',4,285,2900000),(9,'Alright',5,219,1800000),(10,'King Kunta',5,234,1600000);
    `,
    steps: [
      {
        id: "s1", title: "Your First SELECT",
        lesson: `**SELECT** is how you ask a database for data. Think of it like asking: *"Show me this information from this table."*

The basic syntax looks like this:

\`SELECT column1, column2 FROM some_table;\`

If you want every column without naming them all, use a star:

\`SELECT * FROM employees;\`

This would return every row and every column from a table called \`employees\`. The \`FROM\` keyword tells SQL which table to look in.`,
        challenge: "Fetch all columns from the `artists` table.",
        hint: "Use SELECT * to get every column, then specify the table name after FROM.",
        solution: "SELECT * FROM artists;",
        check: (rows) => rows.length === 5 && rows[0].hasOwnProperty('name'),
        xp: 10
      },
      {
        id: "s2", title: "Filtering with WHERE",
        lesson: `**WHERE** lets you filter rows — only rows that match your condition are returned.

\`SELECT * FROM employees WHERE department = 'Engineering';\`

You can use different comparison operators:
- \`=\` equals
- \`>\` / \`<\` greater / less than
- \`<>\` or \`!=\` not equal

String values must be wrapped in **single quotes**. Numbers do not need quotes.

\`SELECT * FROM products WHERE price > 50;\``,
        challenge: "Find all artists from the **UK**.",
        hint: "Filter the country column using WHERE. String values need single quotes.",
        solution: "SELECT * FROM artists WHERE country = 'UK';",
        check: (rows) => rows.length === 2 && rows.every(r => r.country === 'UK'),
        xp: 15
      },
      {
        id: "s3", title: "Sorting with ORDER BY",
        lesson: `**ORDER BY** sorts your results by one or more columns.

By default it sorts **ascending** (A→Z, 0→9). Add \`DESC\` to reverse it:

\`SELECT * FROM employees ORDER BY salary DESC;\`

You can sort by multiple columns — the second column is used as a tiebreaker:

\`SELECT * FROM students ORDER BY grade DESC, name ASC;\`

ORDER BY always goes near the **end** of your query.`,
        challenge: "List all songs ordered by **plays** from most to least.",
        hint: "Use ORDER BY on the plays column. To go highest first, add DESC.",
        solution: "SELECT * FROM songs ORDER BY plays DESC;",
        check: (rows) => rows.length === 10 && rows[0].plays >= rows[1].plays,
        xp: 15
      },
      {
        id: "s4", title: "Limiting Results",
        lesson: `**LIMIT** caps how many rows are returned. This is useful when you only need the top few results.

\`SELECT * FROM products ORDER BY price DESC LIMIT 5;\`

The above returns only the 5 most expensive products. Without \`LIMIT\`, all matching rows are returned — which on large tables could be millions of rows.

\`LIMIT\` always goes at the very **end** of a query.`,
        challenge: "Get the **top 3** most-played songs.",
        hint: "Sort by plays descending first, then cap the results using LIMIT.",
        solution: "SELECT * FROM songs ORDER BY plays DESC LIMIT 3;",
        check: (rows) => rows.length === 3 && rows[0].plays >= rows[1].plays,
        xp: 20
      },
      {
        id: "s5", title: "Selecting Specific Columns",
        lesson: `Instead of \`*\`, you can name exactly which columns you want. This is better practice — it's faster and makes your intent clear.

\`SELECT first_name, last_name FROM employees;\`

You can combine this with everything you've learned:

\`SELECT name, price FROM products ORDER BY price ASC;\`

Column names are listed after \`SELECT\`, separated by **commas**.`,
        challenge: "Show only the **title** and **year** of all albums, ordered by year ascending.",
        hint: "Name the two columns after SELECT, separated by a comma. Then sort by year.",
        solution: "SELECT title, year FROM albums ORDER BY year;",
        check: (rows) => rows.length === 5 && Object.keys(rows[0]).join(',') === 'title,year',
        xp: 20
      }
    ]
  },
  {
    id: "ecommerce",
    title: "E-Commerce Analytics",
    level: "Intermediate",
    icon: "🛒",
    color: "#a78bfa",
    desc: "Analyze sales data using JOINs, aggregates, and subqueries.",
    setup: `
      CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT, joined_year INTEGER);
      CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL);
      CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, product_id INTEGER, quantity INTEGER, order_date TEXT);
      INSERT INTO customers VALUES (1,'Alice','New York',2020),(2,'Bob','London',2019),(3,'Carol','New York',2021),(4,'Dan','Paris',2018),(5,'Eve','London',2022);
      INSERT INTO products VALUES (1,'Laptop','Electronics',999.99),(2,'Headphones','Electronics',149.99),(3,'Desk Chair','Furniture',299.99),(4,'Notebook','Stationery',4.99),(5,'Coffee Maker','Appliances',89.99);
      INSERT INTO orders VALUES (1,1,1,1,'2023-01-15'),(2,1,2,2,'2023-02-10'),(3,2,3,1,'2023-01-20'),(4,3,4,5,'2023-03-05'),(5,3,1,1,'2023-03-12'),(6,4,5,2,'2023-02-28'),(7,5,2,1,'2023-04-01'),(8,2,1,2,'2023-04-15'),(9,1,5,1,'2023-05-01'),(10,4,3,1,'2023-05-10');
    `,
    steps: [
      {
        id: "e1", title: "INNER JOIN",
        lesson: `Tables in a database are linked by **ID columns**. A **JOIN** lets you combine rows from two tables when those IDs match.

\`SELECT * FROM orders JOIN users ON orders.user_id = users.id;\`

The \`ON\` clause tells SQL *which columns connect the two tables*. Without it, SQL wouldn't know how to match rows.

Use **table.column** notation when both tables have a column with the same name, to avoid ambiguity:

\`SELECT orders.id, users.name FROM orders JOIN users ON orders.user_id = users.id;\``,
        challenge: "List each order's **id** along with the **customer name** who placed it.",
        hint: "Join the orders table with the customers table. The linking column is customer_id in orders and id in customers.",
        solution: "SELECT orders.id, customers.name FROM orders JOIN customers ON orders.customer_id = customers.id;",
        check: (rows) => rows.length === 10 && rows[0].hasOwnProperty('name'),
        xp: 25
      },
      {
        id: "e2", title: "Multi-Table JOIN",
        lesson: `You can chain multiple JOINs in one query to pull data from three or more tables. Each JOIN adds another table and its own \`ON\` condition.

\`SELECT a.col, b.col, c.col\nFROM table_a a\nJOIN table_b b ON a.id = b.a_id\nJOIN table_c c ON b.id = c.b_id;\`

Notice the short **aliases** (\`a\`, \`b\`, \`c\`) — these are shorthand names for tables that make the query easier to read. Define an alias by writing it right after the table name.`,
        challenge: "Show **customer name**, **product name**, and **quantity** for every order.",
        hint: "You need to join orders to both customers and products. The orders table has both customer_id and product_id.",
        solution: "SELECT customers.name, products.name, orders.quantity FROM orders JOIN customers ON orders.customer_id = customers.id JOIN products ON orders.product_id = products.id;",
        check: (rows) => rows.length === 10 && rows[0].hasOwnProperty('quantity'),
        xp: 30
      },
      {
        id: "e3", title: "GROUP BY & COUNT",
        lesson: `**GROUP BY** collapses multiple rows with the same value into a single row, so you can run aggregate functions on each group.

Common aggregate functions:
- \`COUNT(*)\` — number of rows
- \`SUM(col)\` — total
- \`AVG(col)\` — average
- \`MAX(col)\` / \`MIN(col)\`

\`SELECT department, COUNT(*) FROM employees GROUP BY department;\`

Every column in SELECT that isn't an aggregate **must** appear in GROUP BY.`,
        challenge: "Count how many orders each customer has placed. Show **customer name** and **order count**.",
        hint: "Join orders with customers, then group by the customer. Use COUNT(*) and give it an alias like 'order_count'.",
        solution: "SELECT customers.name, COUNT(*) as order_count FROM orders JOIN customers ON orders.customer_id = customers.id GROUP BY customers.id;",
        check: (rows) => rows.length === 5 && rows[0].hasOwnProperty('order_count'),
        xp: 35
      },
      {
        id: "e4", title: "SUM & Revenue",
        lesson: `**SUM** adds up values in a column. You can use expressions inside it — not just column names.

\`SELECT SUM(salary) FROM employees;\`

You can also do math inline:

\`SELECT SUM(unit_price * quantity) FROM line_items;\`

Use **AS** to give your calculated column a readable name:

\`SELECT category, SUM(unit_price * quantity) AS total_revenue FROM line_items GROUP BY category;\``,
        challenge: "Calculate **total revenue per product category**. Show category and total revenue.",
        hint: "Revenue = price × quantity. Join orders with products, group by category, and SUM the result of multiplying price by quantity.",
        solution: "SELECT products.category, SUM(products.price * orders.quantity) AS revenue FROM orders JOIN products ON orders.product_id = products.id GROUP BY products.category ORDER BY revenue DESC;",
        check: (rows) => rows.length > 0 && rows[0].hasOwnProperty('revenue'),
        xp: 40
      },
      {
        id: "e5", title: "Subqueries",
        lesson: `A **subquery** is a query nested inside another query, wrapped in parentheses. The inner query runs first and its result is used by the outer query.

\`SELECT * FROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees);\`

Here the inner query calculates the average salary, and the outer query uses that number as a filter. Subqueries can appear in \`WHERE\`, \`FROM\`, or \`SELECT\` clauses.`,
        challenge: "Find all products **priced above the average** product price.",
        hint: "Use a subquery inside WHERE to calculate the average price of all products, then compare each product's price against it.",
        solution: "SELECT * FROM products WHERE price > (SELECT AVG(price) FROM products);",
        check: (rows) => rows.length > 0 && rows.every(r => r.price > 0),
        xp: 40
      }
    ]
  },
  {
    id: "social",
    title: "Social Network DB",
    level: "Advanced",
    icon: "🌐",
    color: "#f59e0b",
    desc: "Master CTEs, window functions, and query optimization.",
    setup: `
      CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, followers INTEGER, joined TEXT);
      CREATE TABLE posts (id INTEGER PRIMARY KEY, user_id INTEGER, content TEXT, likes INTEGER, posted_at TEXT);
      CREATE TABLE follows (follower_id INTEGER, following_id INTEGER);
      INSERT INTO users VALUES (1,'alice',1200,'2020-01-01'),(2,'bob',450,'2020-03-15'),(3,'carol',8900,'2019-06-01'),(4,'dan',320,'2021-01-01'),(5,'eve',15000,'2018-05-20');
      INSERT INTO posts VALUES (1,1,'Hello world!',45,'2023-01-01'),(2,1,'SQL is awesome',120,'2023-02-15'),(3,2,'Learning databases',30,'2023-01-20'),(4,3,'Top 10 SQL tips',890,'2023-03-01'),(5,3,'Window functions explained',670,'2023-03-10'),(6,4,'My first post',12,'2023-04-01'),(7,5,'Follow me for SQL tips',2300,'2023-01-05'),(8,5,'CTEs are powerful',1800,'2023-02-01'),(9,2,'Subqueries deep dive',95,'2023-04-15'),(10,1,'Indexes matter',78,'2023-05-01');
      INSERT INTO follows VALUES (1,3),(1,5),(2,1),(2,5),(3,5),(4,1),(4,3),(5,1);
    `,
    steps: [
      {
        id: "a1", title: "CTEs with WITH",
        lesson: `A **CTE (Common Table Expression)** is a temporary named result set you define at the top of a query using the \`WITH\` keyword. It makes complex queries far more readable.

\`WITH high_earners AS (\n  SELECT * FROM employees WHERE salary > 80000\n)\nSELECT name FROM high_earners;\`

Think of a CTE like giving a subquery a name so you can refer to it cleanly. The CTE only exists for the duration of that single query.`,
        challenge: "Use a CTE to find users with **more than 1000 followers**, then select their username and followers.",
        hint: "Define a CTE that filters the users table, then SELECT username and followers from that CTE.",
        solution: "WITH top_users AS (SELECT * FROM users WHERE followers > 1000) SELECT username, followers FROM top_users ORDER BY followers DESC;",
        check: (rows) => rows.length > 0 && rows.every(r => r.followers > 1000),
        xp: 50
      },
      {
        id: "a2", title: "Window Functions: RANK",
        lesson: `**Window functions** perform calculations across a set of rows *related to the current row* — without collapsing them like GROUP BY does. You define the window with \`OVER\`.

\`SELECT name, score,\n  RANK() OVER (ORDER BY score DESC) AS rank\nFROM leaderboard;\`

\`RANK()\` assigns a position to each row based on the ORDER BY inside \`OVER\`. Unlike GROUP BY, all original rows are still visible — each just gets an extra computed column.`,
        challenge: "Rank all users by their **follower count** (highest = rank 1). Show username, followers, and rank.",
        hint: "Use RANK() with OVER, ordering by followers inside the OVER clause.",
        solution: "SELECT username, followers, RANK() OVER (ORDER BY followers DESC) as rank FROM users;",
        check: (rows) => rows.length === 5 && rows[0].hasOwnProperty('rank'),
        xp: 55
      },
      {
        id: "a3", title: "PARTITION BY",
        lesson: `**PARTITION BY** inside a window function resets the calculation for each group — like running the window function independently per category.

\`SELECT dept, name, salary,\n  ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn\nFROM employees;\`

This gives each employee a row number *within their own department*. Wrapping this in a CTE and filtering \`WHERE rn = 1\` gives you the top earner from each department.`,
        challenge: "For each user, find their **top post** (most likes). Show username, post content, and likes.",
        hint: "Use ROW_NUMBER() partitioned by user_id and ordered by likes. Then wrap it in a CTE and filter where rn = 1.",
        solution: "WITH ranked AS (SELECT users.username, posts.content, posts.likes, ROW_NUMBER() OVER (PARTITION BY posts.user_id ORDER BY posts.likes DESC) as rn FROM posts JOIN users ON posts.user_id = users.id) SELECT username, content, likes FROM ranked WHERE rn = 1;",
        check: (rows) => rows.length === 5 && rows[0].hasOwnProperty('likes'),
        xp: 60
      },
      {
        id: "a4", title: "Chained CTEs",
        lesson: `You can define **multiple CTEs** in a single query by separating them with commas after the \`WITH\` keyword. Later CTEs can reference earlier ones.

\`WITH step_one AS (\n  SELECT dept, SUM(salary) AS total FROM employees GROUP BY dept\n),\nstep_two AS (\n  SELECT AVG(total) AS avg_total FROM step_one\n)\nSELECT * FROM step_one, step_two\nWHERE step_one.total > step_two.avg_total;\`

This pattern is powerful for breaking complex logic into readable, named steps.`,
        challenge: "Find users whose **total likes across all posts** is above the **average total likes** per user. Show username and total_likes.",
        hint: "CTE 1: total likes per user. CTE 2: average of those totals. Then filter CTE 1 where the total exceeds the average from CTE 2.",
        solution: "WITH user_likes AS (SELECT user_id, SUM(likes) as total_likes FROM posts GROUP BY user_id), avg_likes AS (SELECT AVG(total_likes) as avg FROM user_likes) SELECT users.username, user_likes.total_likes FROM user_likes JOIN users ON user_likes.user_id = users.id, avg_likes WHERE user_likes.total_likes > avg_likes.avg ORDER BY total_likes DESC;",
        check: (rows) => rows.length > 0 && rows[0].hasOwnProperty('total_likes'),
        xp: 65
      },
      {
        id: "a5", title: "Self JOIN",
        lesson: `A **self JOIN** joins a table to *itself*. This is useful for relationship data where both sides of the relationship exist in the same table.

You must use **aliases** to distinguish the two "copies" of the table:

\`SELECT a.name AS employee, b.name AS manager\nFROM employees a\nJOIN employees b ON a.manager_id = b.id;\`

This gives each employee row a reference to their manager — who is also an employee in the same table.`,
        challenge: "List all **follower → following** pairs by username (e.g., 'alice follows carol').",
        hint: "Join the follows table with the users table twice — alias it once for the follower side and once for the following side.",
        solution: "SELECT a.username as follower, b.username as following FROM follows JOIN users a ON follows.follower_id = a.id JOIN users b ON follows.following_id = b.id;",
        check: (rows) => rows.length === 8 && rows[0].hasOwnProperty('follower'),
        xp: 65
      }
    ]
  }
];

let sqlEngine = null;
let dbs = {};

async function getDB(project) {
  if (!sqlEngine) sqlEngine = await initSQL();
  if (!dbs[project.id]) {
    const db = new sqlEngine.Database();
    db.run(project.setup);
    dbs[project.id] = db;
  }
  return dbs[project.id];
}

function runQuery(db, sql) {
  try {
    const results = db.exec(sql);
    if (!results.length) return { rows: [], columns: [], info: "Query executed successfully (no rows returned)." };
    const { columns, values } = results[0];
    const rows = values.map(v => Object.fromEntries(columns.map((c, i) => [c, v[i]])));
    return { rows, columns, error: null };
  } catch (e) {
    return { rows: [], columns: [], error: e.message };
  }
}

const COLORS = { bg: "#0f1117", card: "#1a1d27", border: "#2a2d3e", text: "#e2e8f0", muted: "#6b7280", green: "#22c55e", red: "#ef4444", cyan: "#22d3ee" };

function Badge({ children, color }) {
  return <span style={{ background: color + "22", color, border: `1px solid ${color}44`, borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>{children}</span>;
}

function ProgressBar({ value, max, color }) {
  return (
    <div style={{ background: "#2a2d3e", borderRadius: 99, height: 6, overflow: "hidden" }}>
      <div style={{ background: color, width: `${Math.min(100, (value / max) * 100)}%`, height: "100%", borderRadius: 99, transition: "width 0.5s ease" }} />
    </div>
  );
}

function LessonText({ text }) {
  return (
    <div>
      {text.split('\n').filter(l => l.trim()).map((line, i) => {
        // code line (starts with backtick or looks like SQL keyword at start)
        if (line.startsWith('`') && line.endsWith('`')) {
          return <pre key={i} style={{ background: "#0f1117", color: "#f59e0b", padding: "8px 14px", borderRadius: 6, fontSize: 13, margin: "8px 0", fontFamily: "monospace", overflowX: "auto" }}>{line.slice(1, -1)}</pre>;
        }
        // multi-word inline code block (contains backtick pairs inline)
        const parts = line.split(/(\*\*[^*]+\*\*|`[^`\n]+`)/g);
        return (
          <p key={i} style={{ margin: "6px 0", fontSize: 14, lineHeight: 1.7 }}>
            {parts.map((p, j) => {
              if (p.startsWith('**') && p.endsWith('**')) return <strong key={j} style={{ color: COLORS.cyan }}>{p.slice(2, -2)}</strong>;
              if (p.startsWith('`') && p.endsWith('`')) return <code key={j} style={{ background: "#2a2d3e", color: "#f59e0b", padding: "1px 6px", borderRadius: 3, fontFamily: "monospace", fontSize: 13 }}>{p.slice(1, -1)}</code>;
              return p;
            })}
          </p>
        );
      })}
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [activeProject, setActiveProject] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState({});
  const [xp, setXp] = useState(0);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [dbReady, setDbReady] = useState(false);
  const [sqlLoaded, setSqlLoaded] = useState(false);

  useEffect(() => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/sql-wasm.js";
    s.onload = () => setSqlLoaded(true);
    document.head.appendChild(s);
  }, []);

  useEffect(() => {
    if (activeProject && sqlLoaded) {
      setDbReady(false);
      getDB(activeProject).then(() => setDbReady(true));
    }
  }, [activeProject, sqlLoaded]);

  const totalXP = PROJECTS.flatMap(p => p.steps).reduce((s, st) => s + st.xp, 0);
  const completedSteps = Object.keys(progress).length;
  const totalSteps = PROJECTS.flatMap(p => p.steps).length;
  const step = activeProject?.steps[activeStep];

  const handleRun = async () => {
    if (!dbReady || !step) return;
    const db = await getDB(activeProject);
    const res = runQuery(db, query);
    setResult(res);
    if (res.error) { setStatus("error"); return; }
    const ok = step.check(res.rows);
    setStatus(ok ? "correct" : "wrong");
    if (ok && !progress[step.id]) {
      setProgress(p => ({ ...p, [step.id]: true }));
      setXp(x => x + step.xp);
    }
  };

  const openProject = (proj) => {
    setActiveProject(proj);
    setActiveStep(0);
    setQuery(""); setResult(null); setStatus(null);
    setShowHint(false); setShowSolution(false);
    setScreen("lesson");
  };

  const goToStep = (i) => {
    setActiveStep(i);
    setQuery(""); setResult(null); setStatus(null);
    setShowHint(false); setShowSolution(false);
  };

  // ── HOME ──
  if (screen === "home") return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.text, fontFamily: "'Inter', system-ui, sans-serif", paddingBottom: 60 }}>
      <div style={{ background: COLORS.card, borderBottom: `1px solid ${COLORS.border}`, padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>🗄️</span>
          <span style={{ fontWeight: 700, fontSize: 18, color: COLORS.cyan }}>SQLMastery</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ color: COLORS.muted, fontSize: 13 }}>{completedSteps}/{totalSteps} lessons</span>
          <div style={{ background: "#f59e0b22", border: "1px solid #f59e0b44", borderRadius: 6, padding: "4px 10px", color: "#f59e0b", fontWeight: 700, fontSize: 13 }}>⚡ {xp} XP</div>
        </div>
      </div>

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 24px" }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>SQL: Beginner to Mastery</h1>
        <p style={{ color: COLORS.muted, marginBottom: 12 }}>Learn SQL by building real queries on real datasets. No theory fluff — just hands-on practice.</p>
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13, color: COLORS.muted }}>
            <span>Overall Progress</span><span>{xp} / {totalXP} XP</span>
          </div>
          <ProgressBar value={xp} max={totalXP} color={COLORS.cyan} />
        </div>

        {PROJECTS.map(proj => {
          const done = proj.steps.filter(s => progress[s.id]).length;
          return (
            <div key={proj.id} onClick={() => openProject(proj)}
              style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "20px 24px", marginBottom: 16, cursor: "pointer", position: "relative", overflow: "hidden", transition: "border-color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = proj.color}
              onMouseLeave={e => e.currentTarget.style.borderColor = COLORS.border}
            >
              <div style={{ position: "absolute", right: 24, top: "50%", transform: "translateY(-50%)", fontSize: 60, opacity: 0.07 }}>{proj.icon}</div>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <span style={{ fontSize: 24 }}>{proj.icon}</span>
                    <span style={{ fontWeight: 700, fontSize: 18 }}>{proj.title}</span>
                    <Badge color={proj.color}>{proj.level}</Badge>
                  </div>
                  <p style={{ color: COLORS.muted, fontSize: 14, marginBottom: 12 }}>{proj.desc}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ flex: 1, maxWidth: 200 }}><ProgressBar value={done} max={proj.steps.length} color={proj.color} /></div>
                    <span style={{ fontSize: 12, color: COLORS.muted }}>{done}/{proj.steps.length} steps</span>
                    <span style={{ fontSize: 12, color: "#f59e0b" }}>⚡ {proj.steps.reduce((s, st) => s + st.xp, 0)} XP</span>
                  </div>
                </div>
                <div style={{ color: proj.color, fontSize: 20, marginLeft: 16 }}>→</div>
              </div>
            </div>
          );
        })}

        <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "20px 24px", marginTop: 8 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 15 }}>📋 Quick Reference</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[["SELECT cols FROM tbl","Retrieve data"],["WHERE condition","Filter rows"],["ORDER BY col DESC","Sort results"],["LIMIT n","Cap rows"],["JOIN tbl ON ...","Combine tables"],["GROUP BY col","Aggregate groups"],["HAVING condition","Filter groups"],["WITH cte AS (...)","Named subquery"]].map(([cmd, desc]) => (
              <div key={cmd} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <code style={{ background: "#2a2d3e", color: "#f59e0b", padding: "2px 6px", borderRadius: 4, fontSize: 12, whiteSpace: "nowrap" }}>{cmd}</code>
                <span style={{ color: COLORS.muted, fontSize: 12 }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (!step) return null;

  // ── LESSON ──
  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.text, fontFamily: "'Inter', system-ui, sans-serif", display: "flex", flexDirection: "column" }}>
      <div style={{ background: COLORS.card, borderBottom: `1px solid ${COLORS.border}`, padding: "12px 20px", display: "flex", alignItems: "center", gap: 16 }}>
        <button onClick={() => setScreen("home")} style={{ background: "none", border: "none", color: COLORS.muted, cursor: "pointer", fontSize: 20, padding: 0 }}>←</button>
        <span style={{ color: activeProject.color, fontSize: 18 }}>{activeProject.icon}</span>
        <span style={{ fontWeight: 700 }}>{activeProject.title}</span>
        <Badge color={activeProject.color}>{activeProject.level}</Badge>
        <div style={{ flex: 1 }} />
        <div style={{ background: "#f59e0b22", border: "1px solid #f59e0b44", borderRadius: 6, padding: "3px 10px", color: "#f59e0b", fontWeight: 700, fontSize: 13 }}>⚡ {xp} XP</div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar */}
        <div style={{ width: 200, background: COLORS.card, borderRight: `1px solid ${COLORS.border}`, padding: "16px 12px", flexShrink: 0, overflowY: "auto" }}>
          <div style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600, textTransform: "uppercase", marginBottom: 10, letterSpacing: 1 }}>Steps</div>
          {activeProject.steps.map((s, i) => {
            const done = progress[s.id];
            const active = i === activeStep;
            return (
              <div key={s.id} onClick={() => goToStep(i)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 8, marginBottom: 4, cursor: "pointer", background: active ? activeProject.color + "22" : "transparent", border: `1px solid ${active ? activeProject.color + "55" : "transparent"}` }}>
                <span style={{ width: 18, height: 18, borderRadius: "50%", background: done ? COLORS.green : active ? activeProject.color : "#2a2d3e", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, flexShrink: 0, color: done || active ? "#0f1117" : COLORS.muted }}>
                  {done ? "✓" : i + 1}
                </span>
                <span style={{ fontSize: 12, color: active ? COLORS.text : COLORS.muted, lineHeight: 1.3 }}>{s.title}</span>
              </div>
            );
          })}
        </div>

        {/* Main */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          <div style={{ padding: "24px 28px", maxWidth: 860, width: "100%" }}>
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: COLORS.muted }}>Step {activeStep + 1} of {activeProject.steps.length}</span>
                <Badge color="#f59e0b">⚡ {step.xp} XP</Badge>
                {progress[step.id] && <Badge color={COLORS.green}>✓ Completed</Badge>}
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{step.title}</h2>
            </div>

            {/* Lesson */}
            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "18px 22px", marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.cyan, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>📖 Concept</div>
              <LessonText text={step.lesson} />
            </div>

            {/* Tables in scope */}
            <div style={{ background: "#111827", border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "12px 18px", marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>🗂 Tables Available</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {activeProject.setup.match(/CREATE TABLE (\w+)/g)?.map(t => {
                  const name = t.replace("CREATE TABLE ", "");
                  return <code key={name} style={{ background: "#1e293b", color: "#94a3b8", padding: "3px 10px", borderRadius: 4, fontSize: 12 }}>{name}</code>;
                })}
              </div>
            </div>

            {/* Challenge */}
            <div style={{ background: "#1e1a2e", border: `1px solid #4c3d8a`, borderRadius: 10, padding: "16px 20px", marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#a78bfa", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>🎯 Your Challenge</div>
              <LessonText text={step.challenge} />
            </div>

            {/* Editor */}
            <div style={{ background: "#0d1117", border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 12, overflow: "hidden" }}>
              <div style={{ background: "#161b22", padding: "8px 16px", display: "flex", alignItems: "center", gap: 8, borderBottom: `1px solid ${COLORS.border}` }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f57" }} />
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#febc2e" }} />
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#28c840" }} />
                <span style={{ marginLeft: 8, fontSize: 12, color: COLORS.muted }}>query.sql</span>
              </div>
              <textarea
                value={query}
                onChange={e => { setQuery(e.target.value); setStatus(null); }}
                onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); handleRun(); } }}
                placeholder="-- Write your SQL query here..."
                style={{ width: "100%", minHeight: 100, background: "transparent", border: "none", outline: "none", color: "#e2e8f0", fontFamily: "'JetBrains Mono','Fira Code',monospace", fontSize: 14, padding: "16px", resize: "vertical", boxSizing: "border-box", lineHeight: 1.6 }}
              />
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              <button onClick={handleRun} disabled={!dbReady || !query.trim()}
                style={{ background: COLORS.cyan, color: "#0f1117", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 14, opacity: (!dbReady || !query.trim()) ? 0.5 : 1 }}>
                {dbReady ? "▶ Run Query" : "Loading..."}
              </button>
              <button onClick={() => setShowHint(h => !h)}
                style={{ background: "transparent", color: "#f59e0b", border: "1px solid #f59e0b44", borderRadius: 8, padding: "10px 16px", cursor: "pointer", fontSize: 14 }}>
                💡 {showHint ? "Hide Hint" : "Hint"}
              </button>
              <button onClick={() => setShowSolution(s => !s)}
                style={{ background: "transparent", color: COLORS.muted, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 16px", cursor: "pointer", fontSize: 14 }}>
                👁 {showSolution ? "Hide Solution" : "Show Solution"}
              </button>
            </div>

            {showHint && (
              <div style={{ background: "#1c1500", border: "1px solid #f59e0b44", borderRadius: 8, padding: "12px 16px", marginBottom: 12, fontSize: 14, color: "#fcd34d" }}>
                💡 {step.hint}
              </div>
            )}
            {showSolution && (
              <div style={{ background: "#0d1117", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "14px 16px", marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 8 }}>SOLUTION</div>
                <pre style={{ margin: 0, fontFamily: "monospace", fontSize: 13, color: "#f59e0b", whiteSpace: "pre-wrap" }}>{step.solution}</pre>
              </div>
            )}

            {status === "correct" && (
              <div style={{ background: "#052e16", border: "1px solid #16a34a55", borderRadius: 8, padding: "12px 16px", marginBottom: 12, color: COLORS.green, fontSize: 14, display: "flex", alignItems: "center", gap: 12 }}>
                <span>✅ Correct! {!progress[step.id] ? `+${step.xp} XP earned!` : "Already completed."}</span>
                {activeStep < activeProject.steps.length - 1 && (
                  <button onClick={() => goToStep(activeStep + 1)} style={{ background: COLORS.green, color: "#0f1117", border: "none", borderRadius: 6, padding: "4px 14px", fontWeight: 700, cursor: "pointer", fontSize: 13 }}>Next →</button>
                )}
                {activeStep === activeProject.steps.length - 1 && (
                  <button onClick={() => setScreen("home")} style={{ background: activeProject.color, color: "#0f1117", border: "none", borderRadius: 6, padding: "4px 14px", fontWeight: 700, cursor: "pointer", fontSize: 13 }}>🏠 Back to Projects</button>
                )}
              </div>
            )}
            {status === "wrong" && (
              <div style={{ background: "#2d0a0a", border: "1px solid #ef444455", borderRadius: 8, padding: "12px 16px", marginBottom: 12, color: "#fca5a5", fontSize: 14 }}>
                ❌ Not quite — query ran but results don't match the challenge. Try a hint if you're stuck.
              </div>
            )}
            {status === "error" && result?.error && (
              <div style={{ background: "#2d0a0a", border: "1px solid #ef444455", borderRadius: 8, padding: "12px 16px", marginBottom: 12, color: "#fca5a5", fontSize: 13, fontFamily: "monospace" }}>
                ⚠️ {result.error}
              </div>
            )}

            {result?.rows?.length > 0 && (
              <div style={{ background: "#0d1117", border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 12 }}>
                <div style={{ background: "#161b22", padding: "8px 16px", fontSize: 12, color: COLORS.muted, borderBottom: `1px solid ${COLORS.border}` }}>
                  Results — {result.rows.length} row{result.rows.length !== 1 ? "s" : ""}
                </div>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr>{result.columns.map(c => <th key={c} style={{ padding: "8px 16px", textAlign: "left", color: COLORS.cyan, fontWeight: 600, borderBottom: `1px solid ${COLORS.border}`, whiteSpace: "nowrap" }}>{c}</th>)}</tr>
                    </thead>
                    <tbody>
                      {result.rows.slice(0, 20).map((row, i) => (
                        <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}22` }}>
                          {result.columns.map(c => <td key={c} style={{ padding: "7px 16px", color: COLORS.text, whiteSpace: "nowrap" }}>{String(row[c] ?? "NULL")}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {result.rows.length > 20 && <div style={{ padding: "8px 16px", color: COLORS.muted, fontSize: 12 }}>Showing first 20 of {result.rows.length} rows.</div>}
                </div>
              </div>
            )}
            {result?.info && <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 12 }}>{result.info}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}