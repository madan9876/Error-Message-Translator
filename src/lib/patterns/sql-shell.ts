import type { ErrorPattern } from "../types";

export const sqlShellPatterns: ErrorPattern[] = [
  {
    id: "shell-eaddrinuse",
    language: "git-shell",
    languageLabel: "Node / Shell",
    errorType: "Port Already in Use",
    errorCode: "EADDRINUSE",
    severity: "config",
    regex: /EADDRINUSE(?::\s*address already in use\s*[^\d]*(\d+))?/i,
    build: (match) => {
      const port = match[1] ?? "3000";
      return {
        headline: `Port ${port} is already taken by another process`,
        plainEnglish: `Your server tried to start listening on port \`${port}\`, but another program (probably an older copy of your dev server) is already using that port.`,
        analogy: "It's like trying to sit in a chair that someone else hasn't stood up from yet.",
        details: [{ label: "Busy port", value: port, highlight: true }],
        whatHappened: [
          "Most likely a previous `npm run dev` / backend process is still running in another terminal tab or background window.",
        ],
        fixSteps: [
          {
            title: "Option A: Stop the process holding the port (macOS / Linux)",
            detail: `Find the PID using port \`${port}\` and terminate it.`,
            command: `lsof -i :${port} && kill -9 <PID>`,
          },
          {
            title: "Option A (Windows PowerShell)",
            detail: `Find the PID listening on port \`${port}\` and stop it.`,
            command: `Get-NetTCPConnection -LocalPort ${port} | Select-Object OwningProcess`,
          },
          {
            title: "Option B: Start on a different port",
            detail: "Pass a new port number so both servers can run side by side.",
            command: `PORT=${port === "3000" ? "3001" : "8080"} npm run dev`,
          },
        ],
        preventionTips: [
          "Stop dev servers cleanly with `Ctrl+C` before closing your terminal.",
        ],
      };
    },
  },
  {
    id: "shell-econnrefused",
    language: "git-shell",
    languageLabel: "Network / DB",
    errorType: "Connection Refused",
    errorCode: "ECONNREFUSED",
    severity: "high",
    regex: /ECONNREFUSED\s*([^\r\n]*)/i,
    build: (match) => {
      const target = match[1]?.trim() || "the target server";
      return {
        headline: "Nothing is listening at the address you tried to reach",
        plainEnglish: `Your app tried to connect to \`${target}\`, and the machine answered "nobody is accepting connections on this port right now."`,
        details: [{ label: "Target", value: target, highlight: true }],
        whatHappened: [
          "Either the backend API or database (Postgres, MySQL, Redis, MongoDB) isn't running, or your `.env` URL/port is wrong.",
          "In Node 17+, `localhost` sometimes resolves to IPv6 `::1` while a service listens only on IPv4 `127.0.0.1`.",
        ],
        fixSteps: [
          {
            title: "Verify the target service is actually running",
            detail: "Start your backend server, Docker container, or local database service.",
          },
          {
            title: "Double-check host and port in .env",
            detail: "Try swapping `localhost` for `127.0.0.1` if your service only binds to IPv4.",
          },
        ],
        preventionTips: [
          "Keep a `/api/health` endpoint and docker-compose startup checks so missing services fail fast with clear logs.",
        ],
      };
    },
  },
  {
    id: "shell-enoent",
    language: "git-shell",
    languageLabel: "Node / Shell",
    errorType: "File Not Found",
    errorCode: "ENOENT",
    severity: "high",
    regex: /ENOENT:\s*no such file or directory(?:,\s*[a-z]+\s*['"]([^'"]+)['"])?/i,
    build: (match) => {
      const target = match[1] ?? "the requested path";
      return {
        headline: "File or folder doesn't exist at that path",
        plainEnglish: `Your command or app tried to open \`${target}\`, but nothing exists there.`,
        details: [{ label: "Missing path", value: target, highlight: true }],
        whatHappened: [
          "Usually caused by running a command from the wrong folder, a missing `.env` / build output file, or a relative path resolved from the wrong directory.",
        ],
        fixSteps: [
          {
            title: "Check your current working directory",
            detail: "Make sure you ran `npm` / `node` inside the project folder that contains `package.json`.",
            command: "pwd && ls -la",
          },
          {
            title: "Verify path spelling and create missing parent directories",
            detail: "In Node, use `path.join(process.cwd(), ...)` instead of fragile relative strings like `../../data.json`.",
          },
        ],
        preventionTips: [
          "Use `fs.mkdirSync(dir, { recursive: true })` before writing files to new directories.",
        ],
      };
    },
  },
  {
    id: "sql-unique-violation",
    language: "sql",
    languageLabel: "SQL / Database",
    errorType: "Unique Constraint Violation",
    severity: "medium",
    regex: /duplicate key value violates unique constraint\s*['"]?([^'"\r\n]+)['"]?|UNIQUE constraint failed:\s*([^\r\n]+)/i,
    build: (match) => {
      const constraint = (match[1] ?? match[2] ?? "").trim();
      return {
        headline: "Tried to insert a duplicate value into a unique column",
        plainEnglish: `Your database rejected the \`INSERT\` or \`UPDATE\` because a value already exists for the unique index/column \`${constraint}\`.`,
        details: [{ label: "Constraint", value: constraint, highlight: true }],
        whatHappened: [
          "Examples: registering an email that already exists, re-running a seed script without checking existing rows, or an out-of-sync auto-increment sequence.",
        ],
        fixSteps: [
          {
            title: "Check for existing rows or use an upsert",
            detail: "For seed scripts or idempotent writes, handle conflicts gracefully instead of blindly inserting.",
            code: `INSERT INTO users (email, name)\nVALUES ('alex@example.com', 'Alex')\nON CONFLICT (email) DO NOTHING;`,
          },
          {
            title: "Return a friendly 409 message in your API",
            detail: "Catch this DB error code (`23505` in Postgres) and tell the user that the record already exists.",
          },
        ],
        codeExample: {
          language: "sql",
          before: `INSERT INTO users (email) VALUES ('alex@example.com');`,
          after: `INSERT INTO users (email)\nVALUES ('alex@example.com')\nON CONFLICT (email) DO NOTHING;`,
        },
        preventionTips: [
          "Always make database seed scripts safe to run multiple times.",
        ],
      };
    },
  },
  {
    id: "sql-foreign-key",
    language: "sql",
    languageLabel: "SQL / Database",
    errorType: "Foreign Key Violation",
    severity: "high",
    regex: /violates foreign key constraint\s*['"]?([^'"\r\n]+)['"]?|FOREIGN KEY constraint failed/i,
    build: (match) => ({
      headline: "Referenced row doesn't exist (or still has children)",
      plainEnglish: "Your database blocked this change to protect linked records. Either you pointed at a parent ID that doesn't exist, or you tried to delete a parent row while child rows still depend on it.",
      details: match[1] ? [{ label: "Constraint", value: match[1], highlight: true }] : [],
      whatHappened: [
        "Inserting: the parent record (e.g. `user_id`) hasn't been created yet.",
        "Deleting: child rows (e.g. `orders`) still reference the parent row.",
      ],
      fixSteps: [
        {
          title: "Confirm parent records are inserted first",
          detail: "Verify the referenced ID exists in the parent table before inserting the child row.",
        },
        {
          title: "On deletes, remove children first or use ON DELETE CASCADE",
          detail: "Only add `ON DELETE CASCADE` when deleting the parent should genuinely wipe all dependent child rows.",
        },
      ],
      preventionTips: [
        "Keep database transactions (`BEGIN ... COMMIT`) around multi-table inserts so partial data never breaks links.",
      ],
    }),
  },
  {
    id: "sql-column-missing",
    language: "sql",
    languageLabel: "SQL / Database",
    errorType: "Unknown Column",
    severity: "medium",
    regex: /column\s+["']?([^"'\s]+)["']?\s+does not exist|Unknown column\s+['"]([^'"]+)['"]/i,
    build: (match) => {
      const col = match[1] ?? match[2];
      return {
        headline: `Column "${col}" doesn't exist in this table`,
        plainEnglish: `Your SQL query asked for \`${col}\`, but the database table doesn't have a column with that exact name.`,
        details: [{ label: "Missing column", value: col, highlight: true }],
        whatHappened: [
          "Often caused by a typo, forgetting to run pending database migrations, or using double quotes around a string value in Postgres (SQL uses single quotes `'text'` for strings).",
        ],
        fixSteps: [
          {
            title: "Run pending migrations",
            detail: "Make sure your local/production database schema is up to date with your code.",
          },
          {
            title: "Check quotes and column casing",
            detail: "In SQL, use single quotes `'value'` for text strings and unquoted lowercase names for columns.",
          },
        ],
        preventionTips: [
          "Always run schema migrations as part of your deploy pipeline before starting the updated app.",
        ],
      };
    },
  },
  {
    id: "git-non-fast-forward",
    language: "git-shell",
    languageLabel: "Git",
    errorType: "Push Rejected (Non-Fast-Forward)",
    severity: "medium",
    regex: /\[rejected\].*non-fast-forward|Updates were rejected because the remote contains work/i,
    build: () => ({
      headline: "GitHub has newer commits your local branch doesn't have yet",
      plainEnglish: "Git refused your push so you wouldn't accidentally overwrite someone else's commits (or commits made directly on GitHub, like creating a README or license).",
      whatHappened: [
        "The remote branch moved ahead since your last `git pull`.",
      ],
      fixSteps: [
        {
          title: "Pull the latest changes onto your branch",
          detail: "Rebase or merge the remote commits first.",
          command: "git pull --rebase origin main",
        },
        {
          title: "Resolve any conflicts, then push again",
          detail: "Once your local branch includes the remote history, a normal push succeeds.",
          command: "git push origin main",
        },
      ],
      preventionTips: [
        "Run `git pull` before starting new work, and avoid `--force` on shared branches.",
      ],
    }),
  },
];
