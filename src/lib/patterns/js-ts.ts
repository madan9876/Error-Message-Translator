import type { ErrorPattern } from "../types";

export const jsTsPatterns: ErrorPattern[] = [
  {
    id: "js-cannot-read-properties",
    language: "javascript",
    languageLabel: "JavaScript",
    errorType: "TypeError",
    severity: "high",
    regex: /TypeError:\s*Cannot read propert(?:y|ies) of (undefined|null) \(reading ['"]([^'"]+)['"]\)/i,
    build: (match) => {
      const target = match[1];
      const prop = match[2];
      return {
        headline: `Tried to read ".${prop}" on ${target}`,
        plainEnglish: `Your code tried to access the property \`${prop}\` on a value that turned out to be \`${target}\`. Because \`${target}\` has no properties, JavaScript stopped immediately instead of guessing.`,
        analogy: "It's like trying to open page 10 of a book when nobody handed you a book yet.",
        whatHappened: [
          `An expression right before \`.${prop}\` evaluated to \`${target}\` at runtime.`,
          `Common culprits: an API response hasn't finished loading yet, an array lookup (\`.find()\`) returned nothing, or a function argument wasn't passed.`,
        ],
        details: [
          { label: "Missing value", value: target, highlight: true },
          { label: "Property accessed", value: `.${prop}`, highlight: true },
        ],
        fixSteps: [
          {
            title: "Find the expression directly left of the dot",
            detail: `Jump to the highlighted line and inspect whatever sits immediately before \`.${prop}\` (for example, \`user\` in \`user.${prop}\`).`,
          },
          {
            title: "Guard it with optional chaining or a fallback",
            detail: `If \`${target}\` is legitimately possible while data loads, use \`?.\` and \`??\` so your code degrades gracefully.`,
            code: `const value = obj?.${prop} ?? "fallback";`,
          },
          {
            title: "Check why the parent value was empty",
            detail: `If it should never be \`${target}\`, log it right before this line (\`console.log({ obj })\`) and trace where it was created or returned.`,
          },
        ],
        codeExample: {
          label: "Guard against missing objects before reading nested properties",
          language: "javascript",
          before: `function showName(user) {\n  return user.${prop}.toUpperCase();\n}`,
          after: `function showName(user) {\n  if (!user?.${prop}) return "Unknown";\n  return user.${prop}.toUpperCase();\n}`,
        },
        preventionTips: [
          "Enable strict null checks in TypeScript (`strict: true`) to catch these before runtime.",
          "Initialize React state with sensible defaults (e.g., `null` + loading check, or `[]` for arrays).",
          "Always handle the 'not found' branch after `Array.prototype.find()`.",
        ],
        docLinks: [
          { label: "MDN: Cannot read property", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Cant_access_property" },
          { label: "MDN: Optional chaining (?.)", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining" },
        ],
      };
    },
  },
  {
    id: "js-not-a-function",
    language: "javascript",
    languageLabel: "JavaScript",
    errorType: "TypeError",
    severity: "high",
    regex: /TypeError:\s*(.+?)\s+is not a function/i,
    build: (match) => {
      const expr = match[1].trim();
      return {
        headline: `"${expr}" isn't callable like a function`,
        plainEnglish: `You put parentheses \`()\` after \`${expr}\` to call it, but at runtime it held something else—like \`undefined\`, an object, a string, or a number.`,
        whatHappened: [
          `Either \`${expr}\` is misspelled, imported with the wrong syntax (default vs. named import), or holds the wrong data type.`,
          `In JavaScript, calling a method like \`.map()\` on an object or \`undefined\` triggers this exact error.`,
        ],
        details: [{ label: "Called expression", value: expr, highlight: true }],
        fixSteps: [
          {
            title: "Log what it actually is",
            detail: "Inspect the value and type right before the failing call.",
            code: `console.log(typeof ${expr.includes(" ") ? "target" : expr}, ${expr.includes(" ") ? "target" : expr});`,
          },
          {
            title: "Check default vs. named imports",
            detail: "Verify whether the module exports a default function (`import fn from '...'`) or a named export (`import { fn } from '...'`).",
          },
          {
            title: "Verify array/string methods receive the right type",
            detail: "If this is `.map`, `.filter`, or `.forEach`, confirm the API returned an array (`Array.isArray(data)`).",
          },
        ],
        codeExample: {
          language: "javascript",
          before: `// If API returned { items: [...] } instead of [...]\ndata.map((item) => item.id);`,
          after: `const list = Array.isArray(data) ? data : data?.items ?? [];\nlist.map((item) => item.id);`,
        },
        preventionTips: [
          "TypeScript flags wrong imports and non-callable values immediately in your editor.",
          "Check `console.log` of third-party exports when a library upgrades major versions.",
        ],
        docLinks: [
          { label: "MDN: X is not a function", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Not_a_function" },
        ],
      };
    },
  },
  {
    id: "js-reference-error",
    language: "javascript",
    languageLabel: "JavaScript",
    errorType: "ReferenceError",
    severity: "high",
    regex: /ReferenceError:\s*([A-Za-z0-9_$]+)\s+is not defined/i,
    build: (match) => {
      const symbol = match[1];
      return {
        headline: `"${symbol}" hasn't been declared or imported`,
        plainEnglish: `JavaScript looked for a variable, function, or global named \`${symbol}\`, but it doesn't exist in this scope.`,
        whatHappened: [
          `Most commonly, \`${symbol}\` is a typo, a missing \`import\`, or a variable declared inside another block (\`if\` / function) where this line can't see it.`,
          `It also happens when browser-only globals like \`window\`, \`document\`, or \`localStorage\` run on the server (e.g., Next.js SSR).`,
        ],
        details: [{ label: "Unknown identifier", value: symbol, highlight: true }],
        fixSteps: [
          {
            title: "Check spelling and capitalization",
            detail: `JavaScript is case-sensitive. Verify \`${symbol}\` matches its exact declaration or import name.`,
          },
          {
            title: "Import or declare it in scope",
            detail: `Add the missing \`import\` at the top of the file, or declare \`${symbol}\` with \`const\` / \`let\` in an outer scope that wraps this line.`,
          },
          {
            title: "If it's a browser global, guard for SSR",
            detail: "In Next.js or Node, check `typeof window !== 'undefined'` or move the access into `useEffect`.",
            code: `if (typeof window !== "undefined") {\n  // safe to use window / localStorage / document\n}`,
          },
        ],
        codeExample: {
          language: "javascript",
          before: `const theme = localStorage.getItem("theme");`,
          after: `const theme = typeof window !== "undefined"\n  ? window.localStorage.getItem("theme")\n  : "light";`,
        },
        preventionTips: [
          "Keep ESLint (`no-undef`) or TypeScript enabled—they underline undeclared names as you type.",
          "Remember `const` and `let` are block-scoped; variables declared inside `{}` aren't visible outside.",
        ],
        docLinks: [
          { label: "MDN: X is not defined", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Not_defined" },
        ],
      };
    },
  },
  {
    id: "js-json-parse",
    language: "javascript",
    languageLabel: "JavaScript",
    errorType: "SyntaxError",
    severity: "medium",
    regex: /SyntaxError:\s*(?:Unexpected token .+? in JSON|Unexpected end of JSON input|.*?not valid JSON)/i,
    build: () => ({
      headline: "Tried to parse text that isn't valid JSON",
      plainEnglish: "`JSON.parse()` or `response.json()` expected valid JSON (like `{ \"ok\": true }`), but received something else—often an HTML error page, an empty body, or malformed text.",
      analogy: "It's like expecting a neatly formatted receipt and being handed a sticky note or a blank sheet of paper.",
      whatHappened: [
        "When a `fetch()` request hits a wrong URL or crashes on the server (404 / 500), servers often send back HTML (`<!DOCTYPE html>...`). Calling `res.json()` fails on that `<` character.",
        "Alternatively, the server returned an empty `204 No Content` response, or a hand-written JSON file has trailing commas or single quotes.",
      ],
      fixSteps: [
        {
          title: "Check response status and content before parsing",
          detail: "Always check `res.ok` and inspect the raw response text when debugging.",
          code: `const res = await fetch("/api/data");\nconst text = await res.text();\nif (!res.ok) throw new Error(\`HTTP \${res.status}: \${text.slice(0, 200)}\`);\nconst data = text ? JSON.parse(text) : null;`,
        },
        {
          title: "Verify the API URL and HTTP method",
          detail: "Open the Network tab in DevTools to see whether the server returned HTML, an auth redirect, or an empty body.",
        },
        {
          title: "Validate static JSON syntax",
          detail: "JSON requires double quotes around keys/strings and forbids trailing commas or comments.",
        },
      ],
      codeExample: {
        language: "javascript",
        before: `const res = await fetch("/api/profile");\nconst data = await res.json();`,
        after: `const res = await fetch("/api/profile");\nif (!res.ok) {\n  throw new Error(\`Request failed (\${res.status})\`);\n}\nconst data = await res.json();`,
      },
      preventionTips: [
        "Guard `res.json()` with `res.ok` checks everywhere in your data layer.",
        "Ensure API routes always return JSON even on error paths (`Response.json({ error }, { status: 500 })`).",
      ],
      docLinks: [
        { label: "MDN: JSON.parse()", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse" },
      ],
    }),
  },
  {
    id: "js-cors",
    language: "javascript",
    languageLabel: "JavaScript / Browser",
    errorType: "CORS Policy Error",
    severity: "config",
    regex: /Access to fetch at ['"]([^'"]+)['"] from origin ['"]([^'"]+)['"].*?blocked by CORS/i,
    build: (match) => {
      const targetUrl = match[1];
      const origin = match[2];
      return {
        headline: "Browser blocked cross-origin request for security",
        plainEnglish: `Your frontend at \`${origin}\` tried to call \`${targetUrl}\`, but the target server didn't explicitly give your site permission in its response headers.`,
        whatHappened: [
          "CORS is enforced by the browser—not your fetch code. The server may even have processed the request, but the browser hid the response because `Access-Control-Allow-Origin` was missing or didn't match your origin.",
        ],
        details: [
          { label: "Your origin", value: origin, highlight: true },
          { label: "Blocked target", value: targetUrl, highlight: true },
        ],
        fixSteps: [
          {
            title: "Enable CORS on the backend server you control",
            detail: `Send \`Access-Control-Allow-Origin: ${origin}\` (and allow \`OPTIONS\` preflight requests, headers, and methods).`,
            code: `// Express example\napp.use(cors({ origin: "${origin}", credentials: true }));`,
          },
          {
            title: "Or proxy through your own server / Next.js API route",
            detail: "If calling a third-party API without CORS headers, fetch it from a server-side API route (browser → your backend → third-party API).",
          },
          {
            title: "Never disable browser security as a fix",
            detail: "Extensions that bypass CORS only hide the issue locally—real users will still hit the error.",
          },
        ],
        preventionTips: [
          "Use relative URLs (`/api/...`) when your frontend and backend share an origin.",
          "Configure dev proxies in Next.js (`rewrites`) or Vite (`server.proxy`) for clean local dev.",
        ],
        docLinks: [
          { label: "MDN: CORS Explained", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS" },
        ],
      };
    },
  },
  {
    id: "ts-2322",
    language: "typescript",
    languageLabel: "TypeScript",
    errorType: "Type Mismatch",
    errorCode: "TS2322",
    severity: "medium",
    regex: /TS2322:\s*Type ['"](.+?)['"] is not assignable to type ['"](.+?)['"]/i,
    build: (match) => {
      const actual = match[1];
      const expected = match[2];
      return {
        headline: `Value type "${actual}" doesn't match expected "${expected}"`,
        plainEnglish: `TypeScript expected a value of type \`${expected}\`, but you gave it \`${actual}\`. It blocked the build so this mismatch won't cause a bug at runtime.`,
        whatHappened: [
          `A variable, object property, prop, or return value received \`${actual}\` where \`${expected}\` was required.`,
          `A very common case is passing \`string | undefined\` where a plain \`string\` is expected, or a broad \`string\` where a literal union like \`"asc" | "desc"\` is required.`,
        ],
        details: [
          { label: "Error code", value: "TS2322" },
          { label: "Received type", value: actual, highlight: true },
          { label: "Expected type", value: expected, highlight: true },
        ],
        fixSteps: [
          {
            title: "Compare the two types side by side",
            detail: `Check why the value is \`${actual}\` instead of \`${expected}\`. Look for missing fields, \`undefined\`, or strings that need narrowing.`,
          },
          {
            title: "Narrow, convert, or provide a fallback",
            detail: "If `undefined` is possible, add a fallback (`?? \"\"`) or an early return check before assigning.",
          },
          {
            title: "If both shapes are valid, update the type definition",
            detail: `Avoid reaching for \`as any\`. Instead widen the interface (e.g., \`${expected} | ${actual}\`) or make the property optional (\`?\`).`,
          },
        ],
        codeExample: {
          language: "typescript",
          before: `const userId: string = params.id; // params.id is string | undefined`,
          after: `const userId: string = params.id ?? "guest";`,
        },
        preventionTips: [
          "Use `as const` for constant arrays/objects so TypeScript keeps literal union types.",
          "Prefer explicit type guards over unsafe type assertions (`as`).",
        ],
        docLinks: [
          { label: "TypeScript Handbook: Narrowing", url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html" },
        ],
      };
    },
  },
  {
    id: "ts-2339",
    language: "typescript",
    languageLabel: "TypeScript",
    errorType: "Missing Property",
    errorCode: "TS2339",
    severity: "medium",
    regex: /TS2339:\s*Property ['"](.+?)['"] does not exist on type ['"](.+?)['"]/i,
    build: (match) => {
      const prop = match[1];
      const typeName = match[2];
      return {
        headline: `"${prop}" doesn't exist on type "${typeName}"`,
        plainEnglish: `You accessed \`.${prop}\`, but TypeScript's type definition for \`${typeName}\` doesn't list a property with that name.`,
        details: [
          { label: "Error code", value: "TS2339" },
          { label: "Property", value: prop, highlight: true },
          { label: "Object type", value: typeName, highlight: true },
        ],
        whatHappened: [
          `Either \`.${prop}\` is a typo, the interface/type definition is outdated, or the value is a union type where only one branch has \`.${prop}\`.`,
          `Notice \`never\`? That usually means an empty array literal \`const items = []\` or an impossible branch.`,
        ],
        fixSteps: [
          {
            title: "Check spelling of the property name",
            detail: `Confirm \`${prop}\` matches the interface or API response exactly (watch camelCase vs. snake_case).`,
          },
          {
            title: "Update the type or narrow the union",
            detail: `If \`${typeName}\` is a union, check \`if ("${prop}" in obj)\` first. Otherwise add \`${prop}\` to the type definition.`,
            code: `if ("${prop}" in value) {\n  console.log(value.${prop});\n}`,
          },
          {
            title: "For empty arrays or state, add an explicit generic",
            detail: "In React, write `useState<User[]>([])` instead of `useState([])`.",
          },
        ],
        codeExample: {
          language: "typescript",
          before: `const [users, setUsers] = useState([]);\nusers.map((u) => u.${prop});`,
          after: `interface User { ${prop}: string }\nconst [users, setUsers] = useState<User[]>([]);\nusers.map((u) => u.${prop});`,
        },
        preventionTips: [
          "Generate types from your API schema (Zod, OpenAPI, Prisma) so they never drift.",
        ],
        docLinks: [
          { label: "TypeScript Handbook: Narrowing with 'in'", url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html#the-in-operator-narrowing" },
        ],
      };
    },
  },
  {
    id: "ts-2345",
    language: "typescript",
    languageLabel: "TypeScript",
    errorType: "Invalid Argument Type",
    errorCode: "TS2345",
    severity: "medium",
    regex: /TS2345:\s*Argument of type ['"](.+?)['"] is not assignable to parameter of type ['"](.+?)['"]/i,
    build: (match) => {
      const actual = match[1];
      const expected = match[2];
      return {
        headline: `Wrong argument passed (${actual} instead of ${expected})`,
        plainEnglish: `You called a function with a \`${actual}\`, but the function's parameter expects \`${expected}\`.`,
        details: [
          { label: "Error code", value: "TS2345" },
          { label: "Passed", value: actual, highlight: true },
          { label: "Expected", value: expected, highlight: true },
        ],
        whatHappened: [
          "The function signature expects a stricter or differently shaped value than what you passed in.",
        ],
        fixSteps: [
          {
            title: "Hover over the function call in your editor",
            detail: `Read the expected parameter type (\`${expected}\`) and verify argument order.`,
          },
          {
            title: "Convert or guard the argument before calling",
            detail: `Convert types explicitly (e.g., \`Number(id)\` or \`String(count)\`), or return early if the value is \`undefined\`.`,
          },
        ],
        codeExample: {
          language: "typescript",
          before: `function setCount(n: number) {}\nsetCount("42");`,
          after: `function setCount(n: number) {}\nsetCount(Number("42"));`,
        },
        preventionTips: [
          "Use named object parameters when functions accept 3+ arguments so order mistakes vanish.",
        ],
      };
    },
  },
  {
    id: "ts-2304",
    language: "typescript",
    languageLabel: "TypeScript",
    errorType: "Cannot Find Name",
    errorCode: "TS2304",
    severity: "medium",
    regex: /TS2304:\s*Cannot find name ['"](.+?)['"]/i,
    build: (match) => {
      const name = match[1];
      return {
        headline: `TypeScript can't find "${name}"`,
        plainEnglish: `Your file uses \`${name}\`, but TypeScript has no declaration, import, or global type definition for it.`,
        details: [{ label: "Missing symbol", value: name, highlight: true }],
        whatHappened: [
          "Usually a missing import, a typo, or missing `@types/...` package for a library or runtime global.",
        ],
        fixSteps: [
          {
            title: "Check imports and spelling",
            detail: `Import \`${name}\` from the module that defines it, or use your editor's Quick Fix (\`Ctrl+.\`) to auto-import.`,
          },
          {
            title: "Install type definitions if it's a Node/library global",
            detail: "For Node globals like `process` or `Buffer`, install `@types/node`.",
            command: "npm install -D @types/node",
          },
        ],
        preventionTips: [
          "Keep `tsconfig.json` `lib` and `types` aligned with your target runtime (browser vs. Node).",
        ],
      };
    },
  },
  {
    id: "ts-7006",
    language: "typescript",
    languageLabel: "TypeScript",
    errorType: "Implicit Any",
    errorCode: "TS7006",
    severity: "low",
    regex: /TS7006:\s*Parameter ['"](.+?)['"] implicitly has an ['"]any['"] type/i,
    build: (match) => {
      const param = match[1];
      return {
        headline: `Parameter "${param}" needs a type annotation`,
        plainEnglish: `TypeScript couldn't automatically figure out what type \`${param}\` is, and strict mode doesn't allow falling back silently to \`any\`.`,
        details: [{ label: "Parameter", value: param, highlight: true }],
        whatHappened: [
          `Your \`tsconfig.json\` enables \`strict\` (or \`noImplicitAny\`), so every function parameter whose type can't be inferred must be typed explicitly.`,
        ],
        fixSteps: [
          {
            title: "Add an explicit type annotation",
            detail: `Write the actual type right after \`${param}:\` (for example \`React.ChangeEvent<HTMLInputElement>\` for input events).`,
            code: `function handle(${param}: string) {\n  // TypeScript now checks every usage of ${param}\n}`,
          },
        ],
        preventionTips: [
          "Typing callback parameters inline for React event handlers keeps autocomplete sharp.",
        ],
      };
    },
  },
  {
    id: "node-module-not-found",
    language: "javascript",
    languageLabel: "Node.js",
    errorType: "Module Not Found",
    errorCode: "MODULE_NOT_FOUND",
    severity: "high",
    regex: /(?:ERR_MODULE_NOT_FOUND|MODULE_NOT_FOUND|Cannot find module)\s*[:\s]*['"]([^'"]+)['"]/i,
    build: (match) => {
      const mod = match[1];
      const isRelative = mod.startsWith(".") || mod.startsWith("/");
      return {
        headline: `Could not locate module "${mod}"`,
        plainEnglish: isRelative
          ? `Node tried to import the local file \`${mod}\`, but that path doesn't exist (or is missing its file extension).`
          : `Your code imported the package \`${mod}\`, but it isn't installed in \`node_modules\`.`,
        details: [{ label: "Missing module", value: mod, highlight: true }],
        whatHappened: [
          isRelative
            ? "Check file path spelling, casing (Linux CI is case-sensitive!), or whether the file moved."
            : "The package wasn't installed, or you cloned the repo without running `npm install`.",
        ],
        fixSteps: isRelative
          ? [
              {
                title: "Verify exact file path and casing",
                detail: `Make sure \`${mod}\` exists relative to the importing file and matches uppercase/lowercase letters exactly.`,
              },
              {
                title: "Check ESM extensions",
                detail: "In pure ESM Node projects, relative imports may require `.js` at the end.",
              },
            ]
          : [
              {
                title: "Install the missing package",
                detail: `Add \`${mod}\` to your project dependencies.`,
                command: `npm install ${mod.startsWith("@") ? mod.split("/").slice(0, 2).join("/") : mod.split("/")[0]}`,
              },
              {
                title: "Restart your dev server",
                detail: "If the package was already in `package.json`, run `npm install` and restart.",
                command: "npm install",
              },
            ],
        preventionTips: [
          "Always commit `package.json` and your lockfile (`package-lock.json`) together.",
        ],
      };
    },
  },
];
