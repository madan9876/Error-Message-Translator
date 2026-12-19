import type { ErrorPattern } from "../types";
import { cCppRustPatterns } from "./c-cpp-rust";
import { javaPatterns } from "./java";
import { jsTsPatterns } from "./js-ts";
import { pythonPatterns } from "./python";
import { reactNextPatterns } from "./react-next";
import { sqlShellPatterns } from "./sql-shell";

// More specific frameworks (React/Next, TS, Rust) appear before broader generic fallbacks
export const ALL_ERROR_PATTERNS: ErrorPattern[] = [
  ...reactNextPatterns,
  ...jsTsPatterns,
  ...pythonPatterns,
  ...javaPatterns,
  ...cCppRustPatterns,
  ...sqlShellPatterns,
];
