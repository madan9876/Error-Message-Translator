import type { ErrorPattern } from "../types";

export const cCppRustPatterns: ErrorPattern[] = [
  {
    id: "rust-e0382",
    language: "rust",
    languageLabel: "Rust",
    errorType: "Use of Moved Value",
    errorCode: "E0382",
    severity: "medium",
    regex: /error\[E0382\]:\s*use of moved value:\s*`([^`]+)`/i,
    build: (match) => {
      const varName = match[1];
      return {
        headline: `"${varName}" was already moved to another owner`,
        plainEnglish: `In Rust, each value has exactly one owner. You transferred ownership of \`${varName}\` to another function or variable earlier, so you can't use it again on this line.`,
        analogy: "It's like handing someone your physical house key—once you give it away, you can't unlock the door yourself unless you lend a copy or ask for it back.",
        details: [
          { label: "Error code", value: "E0382" },
          { label: "Moved variable", value: varName, highlight: true },
        ],
        whatHappened: [
          `Types like \`String\`, \`Vec<T>\`, and custom structs move by default instead of copying. Passing \`${varName}\` by value consumed it.`,
        ],
        fixSteps: [
          {
            title: "Borrow with a reference (&) — usually the best fix",
            detail: `Pass \`&${varName}\` instead of \`${varName}\` if the callee only needs to read it.`,
            code: `fn print_name(name: &str) { println!("{name}"); }\nprint_name(&${varName});\nprintln!("{${varName}}"); // still valid!`,
          },
          {
            title: "Or clone it if both owners need independent copies",
            detail: `Use \`${varName}.clone()\` when the value is small or ownership genuinely must be split.`,
            code: `consume(${varName}.clone());\nprintln!("{${varName}}");`,
          },
        ],
        codeExample: {
          language: "rust",
          before: `let s = String::from("hello");\nlet len = take_len(s);\nprintln!("{s}"); // E0382`,
          after: `let s = String::from("hello");\nlet len = take_len(&s); // borrow instead of moving\nprintln!("{s}");`,
        },
        preventionTips: [
          "Accept `&str` instead of `String` and `&[T]` instead of `Vec<T>` in read-only helper functions.",
        ],
        docLinks: [
          { label: "Rust Error Index: E0382", url: "https://doc.rust-lang.org/error_codes/E0382.html" },
        ],
      };
    },
  },
  {
    id: "rust-e0308",
    language: "rust",
    languageLabel: "Rust",
    errorType: "Mismatched Types",
    errorCode: "E0308",
    severity: "medium",
    regex: /error\[E0308\]:\s*mismatched types/i,
    build: (_, raw) => {
      const expected = raw.match(/expected\s+`([^`]+)`/i)?.[1];
      const found = raw.match(/found\s+`([^`]+)`/i)?.[1];
      return {
        headline: expected && found ? `Expected "${expected}", got "${found}"` : "Rust types don't match",
        plainEnglish: "Rust requires the exact type on both sides of an assignment, argument, or return statement—it won't silently convert between types like `i32` and `usize`, or `&str` and `String`.",
        details: [
          ...(expected ? [{ label: "Expected", value: expected, highlight: true }] : []),
          ...(found ? [{ label: "Found", value: found, highlight: true }] : []),
        ],
        whatHappened: [
          "A very common culprit is placing a semicolon `;` at the end of a function's last line, which turns the return type into `()` (unit).",
        ],
        fixSteps: [
          {
            title: "Convert explicitly between common pairs",
            detail: "Use `.to_string()` (`&str` → `String`), `&s` (`String` → `&str`), or `try_into()` for numbers.",
          },
          {
            title: "Check for an accidental semicolon on the last line",
            detail: "If Rust says `expected T, found ()`, remove the `;` on the final expression of the function.",
          },
        ],
        codeExample: {
          language: "rust",
          before: `fn add(a: i32, b: i32) -> i32 {\n    a + b;\n}`,
          after: `fn add(a: i32, b: i32) -> i32 {\n    a + b\n}`,
        },
        preventionTips: [
          "Read the `help:` line that rustc prints—it often gives the exact character to add or remove.",
        ],
        docLinks: [
          { label: "Rust Error Index: E0308", url: "https://doc.rust-lang.org/error_codes/E0308.html" },
        ],
      };
    },
  },
  {
    id: "c-segfault",
    language: "c-cpp",
    languageLabel: "C / C++",
    errorType: "Segmentation Fault",
    severity: "high",
    regex: /Segmentation fault|SIGSEGV/i,
    build: () => ({
      headline: "Program touched memory it doesn't own",
      plainEnglish: "Your program tried to read or write to an invalid memory address (like a `NULL` pointer, a freed pointer, or far past the end of an array), so the operating system killed it immediately.",
      whatHappened: [
        "Most common causes: dereferencing a `NULL` or uninitialized pointer, forgetting `&` in `scanf(\"%d\", &x)`, overflowing an array, or infinite recursion overflowing the stack.",
      ],
      fixSteps: [
        {
          title: "Recompile with AddressSanitizer to pinpoint the exact line",
          detail: "ASan prints the exact file, line number, and memory mistake instead of a vague crash.",
          command: "gcc -g -fsanitize=address,undefined your_file.c -o app && ./app",
        },
        {
          title: "Check pointers, scanf arguments, and array bounds",
          detail: "Ensure every pointer is checked against `NULL` before dereferencing, and pass `&variable` to `scanf` for non-strings.",
        },
      ],
      codeExample: {
        language: "c",
        before: `int age;\nscanf("%d", age); // Missing &!`,
        after: `int age = 0;\nscanf("%d", &age);`,
      },
      preventionTips: [
        "Compile with `-Wall -Wextra -Werror` and run `-fsanitize=address` while developing.",
      ],
    }),
  },
  {
    id: "cpp-undefined-reference",
    language: "c-cpp",
    languageLabel: "C / C++",
    errorType: "Linker Error (Undefined Reference)",
    severity: "medium",
    regex: /undefined reference to ['"`]([^'"`]+)['"`]/i,
    build: (match) => {
      const symbol = match[1];
      return {
        headline: `Linker couldn't find the implementation of "${symbol}"`,
        plainEnglish: `Your code compiled fine because the header declared \`${symbol}\`, but when linking everything together, the actual function body couldn't be found.`,
        details: [{ label: "Missing definition", value: symbol, highlight: true }],
        whatHappened: [
          "You either forgot to include a `.c`/`.cpp` source file in your build command, forgot a library flag like `-lm` or `-lpthread`, or declared a method in a `.h` file without implementing it.",
        ],
        fixSteps: [
          {
            title: "Include all source files when compiling",
            detail: "Pass every `.c`/`.cpp` file that implements your headers.",
            command: "g++ main.cpp helper.cpp -o app",
          },
          {
            title: "Link required system libraries",
            detail: "Math functions like `sqrt` / `pow` require `-lm` on Linux.",
            command: "gcc main.c -lm -o app",
          },
        ],
        preventionTips: [
          "Double-check function signatures match identically between `.h` declaration and `.cpp` definition (including `const` and namespaces).",
        ],
      };
    },
  },
];
