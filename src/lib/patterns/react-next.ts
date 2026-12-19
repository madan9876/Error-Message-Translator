import type { ErrorPattern } from "../types";

export const reactNextPatterns: ErrorPattern[] = [
  {
    id: "react-hydration-mismatch",
    language: "react",
    languageLabel: "React / Next.js",
    errorType: "Hydration Mismatch",
    severity: "high",
    regex: /Hydration failed because the (?:server rendered|initial UI)|Text content does not match server-rendered HTML|did not match\. Server:/i,
    build: () => ({
      headline: "Server HTML didn't match what React rendered in the browser",
      plainEnglish: "Your server rendered one version of the page, and the browser immediately computed a slightly different version on first load. React panicked because the two DOM trees didn't line up.",
      analogy: "It's like sending a printed coloring book and then trying to color over slightly different outlines.",
      whatHappened: [
        "Most common causes: calling `Date.now()`, `new Date().toLocaleString()`, or `Math.random()` directly during render.",
        "Also caused by reading `window` / `localStorage` during the first render, or invalid nested HTML like `<p><div>...</div></p>` or `<button><button>...</button></button>`.",
      ],
      fixSteps: [
        {
          title: "Move browser-only or random values into useEffect",
          detail: "Keep the first render identical on server and client, then update state after mount.",
          code: `const [mounted, setMounted] = useState(false);\nuseEffect(() => setMounted(true), []);\nif (!mounted) return null; // or render a deterministic skeleton`,
        },
        {
          title: "Check for invalid HTML nesting",
          detail: "Make sure you never put block elements (`<div>`, `<ul>`, `<h1>`) inside `<p>`, or interactive elements inside `<a>` / `<button>`.",
        },
        {
          title: "Use suppressHydrationWarning only for tiny intentional differences",
          detail: "Timestamps or theme classes on `<html>` can safely use `suppressHydrationWarning` on that single element.",
        },
      ],
      codeExample: {
        language: "tsx",
        before: `export function Clock() {\n  return <span>{new Date().toLocaleTimeString()}</span>;\n}`,
        after: `export function Clock() {\n  const [time, setTime] = useState("");\n  useEffect(() => {\n    setTime(new Date().toLocaleTimeString());\n  }, []);\n  return <span suppressHydrationWarning>{time || "--:--"}</span>;\n}`,
      },
      preventionTips: [
        "Keep initial render pure and deterministic (same props → same HTML on server and client).",
        "Check if browser extensions (like dark-mode injectors) are modifying the DOM before blaming your code.",
      ],
      docLinks: [
        { label: "Next.js: Hydration Error Docs", url: "https://nextjs.org/docs/messages/react-hydration-error" },
      ],
    }),
  },
  {
    id: "react-use-client",
    language: "react",
    languageLabel: "Next.js",
    errorType: "Server Component Boundary",
    severity: "medium",
    regex: /You're importing a component that needs ['"]?(useState|useEffect|useRef|useContext|useReducer)['"]?|Event handlers cannot be passed to Client Component props/i,
    build: (match) => {
      const hook = match[1] ?? "interactivity";
      return {
        headline: `Used client feature (${hook}) inside a Server Component`,
        plainEnglish: "In the Next.js App Router, components run on the server by default. Features like React hooks, browser APIs, and `onClick` handlers only work inside Client Components.",
        whatHappened: [
          "A file using React state/effects or event handlers is missing the `\"use client\"` directive at the very top.",
        ],
        details: [{ label: "Client-only feature", value: hook, highlight: true }],
        fixSteps: [
          {
            title: "Add \"use client\" to line 1",
            detail: "Place the directive before all `import` statements inside the interactive component file.",
            code: `"use client";\n\nimport { useState } from "react";`,
          },
          {
            title: "Keep the directive as low in the tree as possible",
            detail: "Instead of marking an entire layout/page as `\"use client\"`, extract just the interactive button or form into its own Client Component.",
          },
        ],
        codeExample: {
          language: "tsx",
          before: `import { useState } from "react";\n\nexport function Counter() {\n  const [n, setN] = useState(0);\n  return <button onClick={() => setN(n + 1)}>{n}</button>;\n}`,
          after: `"use client";\n\nimport { useState } from "react";\n\nexport function Counter() {\n  const [n, setN] = useState(0);\n  return <button onClick={() => setN(n + 1)}>{n}</button>;\n}`,
        },
        preventionTips: [
          "Server Components can fetch data securely and pass plain JSON props down to Client Components.",
        ],
        docLinks: [
          { label: "Next.js: Client Components", url: "https://nextjs.org/docs/app/building-your-application/rendering/client-components" },
        ],
      };
    },
  },
  {
    id: "react-too-many-rerenders",
    language: "react",
    languageLabel: "React",
    errorType: "Infinite Render Loop",
    severity: "high",
    regex: /Too many re-renders\. React limits the number of renders|Maximum update depth exceeded/i,
    build: () => ({
      headline: "Component updated state in an infinite loop",
      plainEnglish: "Your component called a state setter (`setState`) unconditionally while rendering or inside a `useEffect` that re-triggers itself every single time. React halted it before freezing the browser tab.",
      whatHappened: [
        "Most commonly, an event handler invokes the function immediately: `onClick={setCount(count + 1)}` instead of `onClick={() => setCount(count + 1)}`.",
        "Or a `useEffect` updates state that is also inside its own dependency array without a guard.",
      ],
      fixSteps: [
        {
          title: "Wrap event handlers in an arrow function",
          detail: "Pass a function reference instead of calling `setState(...)` directly in JSX.",
          code: `// Good\n<button onClick={() => setCount((c) => c + 1)}>Add</button>`,
        },
        {
          title: "Check useEffect dependency arrays",
          detail: "If an effect sets `foo`, make sure `foo` isn't triggering an unconditional re-run—or compute derived values directly without `useEffect`.",
        },
      ],
      codeExample: {
        language: "tsx",
        before: `<button onClick={setOpen(true)}>Open</button>`,
        after: `<button onClick={() => setOpen(true)}>Open</button>`,
      },
      preventionTips: [
        "You rarely need `useEffect` just to derive state from props—compute it directly during render.",
      ],
      docLinks: [
        { label: "React: You Might Not Need an Effect", url: "https://react.dev/learn/you-might-not-need-an-effect" },
      ],
    }),
  },
  {
    id: "react-invalid-hook-call",
    language: "react",
    languageLabel: "React",
    errorType: "Invalid Hook Call",
    severity: "high",
    regex: /Invalid hook call\. Hooks can only be called inside of the body of a function component/i,
    build: () => ({
      headline: "A React Hook was called in the wrong place",
      plainEnglish: "You called a hook (like `useState` or `useEffect`) outside a React component, inside a regular helper function, inside an `if`/loop, or you have duplicate React versions installed.",
      fixSteps: [
        {
          title: "Call hooks only at the top level of components or custom hooks",
          detail: "Function names calling hooks must start with a capital letter (component) or `use` (custom hook), with no conditions wrapping the hook.",
        },
        {
          title: "Check for duplicate React copies",
          detail: "Run `npm ls react` to make sure only one version of `react` is installed.",
          command: "npm ls react",
        },
      ],
      whatHappened: [
        "React tracks hooks by call order across renders. Calling them conditionally or outside a component breaks that tracking.",
      ],
      preventionTips: [
        "Keep `eslint-plugin-react-hooks` enabled—it flags rule-of-hooks violations instantly.",
      ],
      docLinks: [
        { label: "React: Rules of Hooks", url: "https://react.dev/warnings/invalid-hook-call-warning" },
      ],
    }),
  },
  {
    id: "react-missing-key",
    language: "react",
    languageLabel: "React",
    errorType: "Missing List Key",
    severity: "low",
    regex: /Each child in a list should have a unique ["']key["'] prop/i,
    build: () => ({
      headline: "Rendered list items are missing a unique key prop",
      plainEnglish: "When you render an array with `.map()`, React needs a stable `key` prop on each returned element so it knows which items were added, moved, or deleted.",
      whatHappened: [
        "Inside a `.map()` callback, the top-level JSX element doesn't have a unique `key={item.id}` attribute.",
      ],
      fixSteps: [
        {
          title: "Add a stable unique key on the outermost returned element",
          detail: "Prefer a database ID or unique slug over the array index (indices cause subtle bugs when items reorder or get deleted).",
          code: `{items.map((item) => (\n  <li key={item.id}>{item.name}</li>\n))}`,
        },
      ],
      codeExample: {
        language: "tsx",
        before: `{users.map((user) => (\n  <UserCard user={user} />\n))}`,
        after: `{users.map((user) => (\n  <UserCard key={user.id} user={user} />\n))}`,
      },
      preventionTips: [
        "When returning fragments from `.map()`, use `<Fragment key={item.id}>` instead of shorthand `<>`.",
      ],
    }),
  },
];
