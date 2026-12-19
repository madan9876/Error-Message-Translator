import type { ErrorPattern } from "../types";

export const javaPatterns: ErrorPattern[] = [
  {
    id: "java-npe",
    language: "java",
    languageLabel: "Java",
    errorType: "NullPointerException",
    severity: "high",
    regex: /NullPointerException(?::\s*(.*))?/i,
    build: (match) => {
      const detail = match[1]?.trim() ?? "";
      return {
        headline: "Used a variable whose value was null",
        plainEnglish: detail
          ? `Java crashed because you tried to use a \`null\` reference: ${detail}.`
          : "Java tried to call a method or read a field on a variable that currently equals `null` (points to no object in memory).",
        analogy: "It's like dialing a blank contact card—there's no phone number on it to call.",
        whatHappened: [
          "Common causes: an uninitialized object field, a `Map.get()` returning `null`, a database query finding zero rows, or forgetting to inject a dependency.",
        ],
        fixSteps: [
          {
            title: "Read the exact line in the stack trace",
            detail: "Check the top frame that belongs to your own package (skip `java.base/...`).",
          },
          {
            title: "Check for null before calling methods",
            detail: "Guard with an `if (obj != null)` check, or compare constants on the left side (`\"admin\".equals(role)`).",
            code: `if (user != null && user.getName() != null) {\n    System.out.println(user.getName().toUpperCase());\n}`,
          },
          {
            title: "Consider returning Optional<T>",
            detail: "For lookup methods that might find nothing, returning `Optional.empty()` forces callers to handle the missing case explicitly.",
          },
        ],
        codeExample: {
          language: "java",
          before: `if (role.equals("ADMIN")) { ... }`,
          after: `if ("ADMIN".equals(role)) { ... }`,
        },
        preventionTips: [
          "Put literal strings first in `.equals()` calls—it can never throw a `NullPointerException`.",
          "Initialize collections as `new ArrayList<>()` rather than `null`.",
        ],
        docLinks: [
          { label: "Java Docs: NullPointerException", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NullPointerException.html" },
        ],
      };
    },
  },
  {
    id: "java-cannot-find-symbol",
    language: "java",
    languageLabel: "Java",
    errorType: "Cannot Find Symbol",
    severity: "medium",
    regex: /error:\s*cannot find symbol/i,
    build: (_, raw) => {
      const sym = raw.match(/symbol:\s*(?:variable|method|class|constructor)\s+([^\r\n]+)/i)?.[1]?.trim();
      return {
        headline: sym ? `Compiler can't find "${sym}"` : "Java compiler can't find a variable, method, or class",
        plainEnglish: "The Java compiler saw a name it doesn't recognize in this file. That usually means a typo, a missing `import`, or a variable declared inside another block.",
        details: sym ? [{ label: "Missing symbol", value: sym, highlight: true }] : [],
        whatHappened: [
          "Java is strictly typed and case-sensitive—every class outside `java.lang` needs an `import` statement, and every variable must be declared before use.",
        ],
        fixSteps: [
          {
            title: "Verify spelling, capitalization, and parameter types",
            detail: "Even a wrong argument type makes Java report `cannot find symbol` for a method call.",
          },
          {
            title: "Add the missing import statement",
            detail: "Check that classes like `List`, `Map`, `ArrayList`, or `Scanner` are imported (`import java.util.List;`).",
          },
          {
            title: "Check variable scope",
            detail: "Variables created inside an `if` block or `for` loop disappear once the closing `}` is reached.",
          },
        ],
        preventionTips: [
          "Use your IDE's auto-import shortcut (`Alt+Enter` in IntelliJ, `Ctrl+.` in VS Code).",
        ],
      };
    },
  },
  {
    id: "java-array-bounds",
    language: "java",
    languageLabel: "Java",
    errorType: "ArrayIndexOutOfBoundsException",
    severity: "medium",
    regex: /ArrayIndexOutOfBoundsException:\s*(?:Index\s+)?(-?\d+)/i,
    build: (match) => ({
      headline: `Accessed invalid array index ${match[1]}`,
      plainEnglish: `Your code tried to read or write slot \`${match[1]}\`, which is outside the valid range \`0\` to \`array.length - 1\`.`,
      details: [{ label: "Invalid index", value: match[1], highlight: true }],
      whatHappened: [
        "Very commonly a `for` loop uses `<= arr.length` instead of `< arr.length`, causing an off-by-one crash on the last iteration.",
      ],
      fixSteps: [
        {
          title: "Change `<=` to `<` in your loop condition",
          detail: "Use `for (int i = 0; i < arr.length; i++)` or an enhanced `for (var item : arr)` loop.",
        },
        {
          title: "Validate index before reading",
          detail: "Guard with `if (idx >= 0 && idx < arr.length)`.",
        },
      ],
      codeExample: {
        language: "java",
        before: `for (int i = 0; i <= names.length; i++) {\n    System.out.println(names[i]);\n}`,
        after: `for (int i = 0; i < names.length; i++) {\n    System.out.println(names[i]);\n}`,
      },
      preventionTips: [
        "Prefer enhanced for-each loops when you don't need the numeric index.",
      ],
    }),
  },
];
