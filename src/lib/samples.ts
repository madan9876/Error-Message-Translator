import type { SampleError } from "./types";

export const SAMPLE_ERRORS: SampleError[] = [
  {
    id: "sample-js-typeerror",
    label: "JS TypeError",
    badge: "JS",
    language: "javascript",
    error: `TypeError: Cannot read properties of undefined (reading 'name')
    at renderGreeting (src/components/ProfileCard.tsx:18:24)
    at react-dom/cjs/react-dom.development.js:16305:18`,
    codeSnippet: `export function renderGreeting(user) {\n  return \`Hello, \${user.name}!\`;\n}`,
  },
  {
    id: "sample-react-hydration",
    label: "React Hydration",
    badge: "React",
    language: "react",
    error: `Unhandled Runtime Error
Error: Hydration failed because the server rendered HTML didn't match the client.
    at span
    at ClockBadge (src/components/ClockBadge.tsx:9:12)`,
  },
  {
    id: "sample-ts-2322",
    label: "TS2322 Type Mismatch",
    badge: "TS",
    language: "typescript",
    error: `src/app/users/page.tsx:24:9 - error TS2322: Type 'string | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.`,
  },
  {
    id: "sample-py-keyerror",
    label: "Python KeyError",
    badge: "Py",
    language: "python",
    error: `Traceback (most recent call last):
  File "app/services/auth.py", line 42, in get_user_email
    return payload["email"]
KeyError: 'email'`,
  },
  {
    id: "sample-rust-e0382",
    label: "Rust E0382 Borrow",
    badge: "Rust",
    language: "rust",
    error: `error[E0382]: use of moved value: \`username\`
 --> src/main.rs:8:20
  |
4 |     let username = String::from("madan");
  |         -------- move occurs because \`username\` has type \`String\``,
  },
  {
    id: "sample-java-npe",
    label: "Java NPE",
    badge: "Java",
    language: "java",
    error: `Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.toUpperCase()" because "role" is null
    at com.example.AuthService.checkRole(AuthService.java:31)
    at java.base/jdk.internal.reflect.NativeMethodAccessorImpl.invoke(NativeMethodAccessorImpl.java:77)`,
  },
  {
    id: "sample-eaddrinuse",
    label: "Port 3000 Busy",
    badge: "CLI",
    language: "git-shell",
    error: `Error: listen EADDRINUSE: address already in use :::3000
    at Server.setupListenHandle [as _listen2] (node:net:1898:16)`,
  },
  {
    id: "sample-sql-unique",
    label: "SQL Unique Key",
    badge: "SQL",
    language: "sql",
    error: `ERROR: duplicate key value violates unique constraint "users_email_key"
DETAIL: Key (email)=(alex@example.com) already exists.`,
  },
];
