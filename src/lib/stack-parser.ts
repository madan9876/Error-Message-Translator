import type { StackFrame } from "./types";

const INTERNAL_MARKERS = [
  "node_modules",
  "node:internal",
  "internal/modules",
  "next/dist",
  "react-dom",
  "webpack-internal",
  "<anonymous>",
  "/usr/lib/python",
  "site-packages",
  "dist-packages",
  "java.base/",
  "sun.reflect.",
  "org.springframework.",
  "std::",
  "core::",
  "tokio::",
  "rustc/",
];

function isInternalPath(value: string): boolean {
  const lower = value.toLowerCase();
  return INTERNAL_MARKERS.some((marker) => lower.includes(marker));
}

export function parseStackTrace(rawError: string): {
  frames: StackFrame[];
  culpritFrame?: StackFrame;
} {
  const lines = rawError.split(/\r?\n/);
  const frames: StackFrame[] = [];
  const seen = new Set<string>();

  const pushFrame = (frame: StackFrame) => {
    const key = `${frame.fn ?? ""}|${frame.file ?? ""}|${frame.line ?? ""}|${frame.column ?? ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    frames.push(frame);
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // JS / TS: "at fnName (path/to/file.ts:12:5)" or "at path/to/file.ts:12:5"
    const jsWithFn = line.match(/^at\s+(.+?)\s+\((.+?):(\d+):(\d+)\)$/);
    if (jsWithFn) {
      const [, fn, file, lineNum, colNum] = jsWithFn;
      pushFrame({
        raw: line,
        fn,
        file,
        line: Number(lineNum),
        column: Number(colNum),
        isInternal: isInternalPath(file),
      });
      continue;
    }

    const jsBare = line.match(/^at\s+([A-Za-z0-9_./\\:@-]+?\.[A-Za-z0-9]+):(\d+):(\d+)$/);
    if (jsBare) {
      const [, file, lineNum, colNum] = jsBare;
      pushFrame({
        raw: line,
        file,
        line: Number(lineNum),
        column: Number(colNum),
        isInternal: isInternalPath(file),
      });
      continue;
    }

    // Java / Kotlin: "at com.example.App.main(App.java:24)"
    const javaFrame = line.match(/^at\s+([A-Za-z0-9_$.<>]+)\(([^:()]+):(\d+)\)$/);
    if (javaFrame) {
      const [, fn, file, lineNum] = javaFrame;
      pushFrame({
        raw: line,
        fn,
        file,
        line: Number(lineNum),
        isInternal: isInternalPath(fn) || isInternalPath(file),
      });
      continue;
    }

    // Python: File "app.py", line 42, in get_user
    const pyFrame = line.match(/^File\s+"([^"]+)",\s+line\s+(\d+)(?:,\s+in\s+(.+))?$/);
    if (pyFrame) {
      const [, file, lineNum, fn] = pyFrame;
      pushFrame({
        raw: line,
        file,
        line: Number(lineNum),
        fn,
        isInternal: isInternalPath(file),
      });
      continue;
    }

    // Rust: "--> src/main.rs:14:9"
    const rustFrame = line.match(/^-->\s+([^:]+):(\d+):(\d+)$/);
    if (rustFrame) {
      const [, file, lineNum, colNum] = rustFrame;
      pushFrame({
        raw: line,
        file,
        line: Number(lineNum),
        column: Number(colNum),
        isInternal: isInternalPath(file),
      });
      continue;
    }

    // TypeScript / GCC / Clang / generic compiler: "src/app.ts:12:5" or "src/app.ts(12,5)"
    const tscParens = line.match(/^([A-Za-z0-9_./\\-]+\.(?:ts|tsx|js|jsx|mjs|cjs|py|java|kt|c|cc|cpp|h|hpp|rs|go|sql))\((\d+),(\d+)\)/);
    if (tscParens) {
      const [, file, lineNum, colNum] = tscParens;
      pushFrame({
        raw: line,
        file,
        line: Number(lineNum),
        column: Number(colNum),
        isInternal: isInternalPath(file),
      });
      continue;
    }

    const genericLoc = line.match(/^([A-Za-z0-9_./\\-]+\.(?:ts|tsx|js|jsx|mjs|cjs|py|java|kt|c|cc|cpp|h|hpp|rs|go|sql)):(\d+)(?::(\d+))?/);
    if (genericLoc) {
      const [, file, lineNum, colNum] = genericLoc;
      pushFrame({
        raw: line,
        file,
        line: Number(lineNum),
        column: colNum ? Number(colNum) : undefined,
        isInternal: isInternalPath(file),
      });
    }
  }

  const culpritFrame = frames.find((f) => !f.isInternal) ?? frames[0];
  return { frames, culpritFrame };
}
