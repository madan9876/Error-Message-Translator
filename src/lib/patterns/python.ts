import type { ErrorPattern } from "../types";

export const pythonPatterns: ErrorPattern[] = [
  {
    id: "py-key-error",
    language: "python",
    languageLabel: "Python",
    errorType: "KeyError",
    severity: "medium",
    regex: /KeyError:\s*['"]?([^'"\r\n]+)['"]?/i,
    build: (match) => {
      const key = match[1];
      return {
        headline: `Dictionary key "${key}" does not exist`,
        plainEnglish: `Your code tried to read \`data["${key}"]\`, but the dictionary doesn't contain a key named \`"${key}"\`.`,
        analogy: "It's like looking up a word in a dictionary that isn't printed on any page.",
        whatHappened: [
          `Either the key is misspelled, has different casing/whitespace, or an API response omitted \`"${key}"\` for this specific record.`,
        ],
        details: [{ label: "Missing key", value: key, highlight: true }],
        fixSteps: [
          {
            title: "Use .get() when the key is optional",
            detail: `Using \`.get("${key}", default)\` safely returns a fallback instead of crashing.`,
            code: `value = data.get("${key}", None)`,
          },
          {
            title: "Print the available keys to verify spelling",
            detail: "Inspect what keys actually exist right before the failing line.",
            code: `print(list(data.keys()))`,
          },
          {
            title: "Check before accessing with `in`",
            detail: `If \`"${key}"\` is required, validate the input dict and raise a clear error message if it's missing.`,
          },
        ],
        codeExample: {
          language: "python",
          before: `email = user["${key}"]`,
          after: `email = user.get("${key}")\nif email is None:\n    email = "not-provided"`,
        },
        preventionTips: [
          "Validate external JSON payloads early (e.g., with Pydantic or TypedDict).",
        ],
        docLinks: [
          { label: "Python Docs: KeyError", url: "https://docs.python.org/3/library/exceptions.html#KeyError" },
        ],
      };
    },
  },
  {
    id: "py-module-not-found",
    language: "python",
    languageLabel: "Python",
    errorType: "ModuleNotFoundError",
    severity: "high",
    regex: /ModuleNotFoundError:\s*No module named ['"]([^'"]+)['"]/i,
    build: (match) => {
      const mod = match[1];
      return {
        headline: `Python can't find module "${mod}"`,
        plainEnglish: `You ran \`import ${mod}\`, but that package isn't installed in the Python environment currently running your script.`,
        whatHappened: [
          `Either \`${mod}\` isn't installed yet, or you installed it with a different Python interpreter / virtual environment than the one running this command.`,
        ],
        details: [{ label: "Missing module", value: mod, highlight: true }],
        fixSteps: [
          {
            title: "Install using `python -m pip` (prevents venv mismatches)",
            detail: "Using `python -m pip` guarantees the package installs into the exact Python executable running your code.",
            command: `python -m pip install ${mod.split(".")[0]}`,
          },
          {
            title: "Verify your virtual environment is activated",
            detail: "Check which Python interpreter is active in your terminal and editor.",
            command: "python -c \"import sys; print(sys.executable)\"",
          },
        ],
        preventionTips: [
          "Track packages in `requirements.txt` or `pyproject.toml` and always activate `.venv` before running scripts.",
        ],
      };
    },
  },
  {
    id: "py-name-error",
    language: "python",
    languageLabel: "Python",
    errorType: "NameError",
    severity: "medium",
    regex: /NameError:\s*name ['"]([^'"]+)['"] is not defined/i,
    build: (match) => {
      const name = match[1];
      return {
        headline: `Variable or function "${name}" isn't defined yet`,
        plainEnglish: `Python reached a line referencing \`${name}\`, but no variable, function, or import with that name exists above it in this scope.`,
        details: [{ label: "Unknown name", value: name, highlight: true }],
        whatHappened: [
          "Common causes: a typo, forgetting an `import`, using a variable before assigning it, or calling a variable created inside another function.",
        ],
        fixSteps: [
          {
            title: "Check spelling and case",
            detail: `Make sure \`${name}\` is spelled identically everywhere.`,
          },
          {
            title: "Move the definition above where it's used",
            detail: "Python executes top-to-bottom—define functions/variables or import modules before calling them.",
          },
        ],
        codeExample: {
          language: "python",
          before: `result = ${name} + 1\n${name} = 10`,
          after: `${name} = 10\nresult = ${name} + 1`,
        },
        preventionTips: [
          "Enable Ruff or Pylance in your editor to catch undefined names before running.",
        ],
      };
    },
  },
  {
    id: "py-index-error",
    language: "python",
    languageLabel: "Python",
    errorType: "IndexError",
    severity: "medium",
    regex: /IndexError:\s*(.+)/i,
    build: (match) => ({
      headline: "List index went past the end of the list",
      plainEnglish: `Your code requested an item at a position that doesn't exist (${match[1].trim()}). Remember Python lists start counting at \`0\`, so a 3-item list only has indices \`0\`, \`1\`, and \`2\`.`,
      whatHappened: [
        "Most commonly, the list is empty (`[]`), a loop ran `<= len(items)` instead of `< len(items)`, or `.split()` returned fewer pieces than expected.",
      ],
      fixSteps: [
        {
          title: "Guard with a length check",
          detail: "Confirm the list has enough items before indexing directly.",
          code: `if len(items) > idx:\n    value = items[idx]`,
        },
        {
          title: "Prefer iterating directly over items",
          detail: "Use `for item in items:` instead of `range(len(items))` whenever possible.",
        },
      ],
      codeExample: {
        language: "python",
        before: `parts = line.split(":")\nport = parts[1]`,
        after: `parts = line.split(":", 1)\nport = parts[1] if len(parts) > 1 else "8000"`,
      },
      preventionTips: [
        "Print `len(items)` and `items` whenever debugging off-by-one crashes.",
      ],
    }),
  },
  {
    id: "py-indentation-error",
    language: "python",
    languageLabel: "Python",
    errorType: "IndentationError",
    severity: "low",
    regex: /IndentationError:\s*(.+)|TabError:\s*(.+)/i,
    build: (match) => ({
      headline: "Python code indentation doesn't line up",
      plainEnglish: `Python uses leading spaces to group code blocks, and a line near the error isn't indented consistently (${(match[1] ?? match[2]).trim()}).`,
      whatHappened: [
        "You may have mixed tabs and spaces, forgotten to indent after `if` / `for` / `def`, or accidentally added an extra space.",
      ],
      fixSteps: [
        {
          title: "Standardize on 4 spaces per indent level",
          detail: "Convert all tabs to spaces in your editor and make sure lines in the same block align cleanly.",
        },
        {
          title: "Check the line right above it",
          detail: "An empty `if:` or `def foo():` block needs at least one indented line (or `pass`).",
        },
      ],
      preventionTips: [
        "Turn on 'Render Whitespace' and 'Format on Save' with Black or Ruff.",
      ],
    }),
  },
  {
    id: "py-attribute-error",
    language: "python",
    languageLabel: "Python",
    errorType: "AttributeError",
    severity: "high",
    regex: /AttributeError:\s*['"]([^'"]+)['"] object has no attribute ['"]([^'"]+)['"]/i,
    build: (match) => {
      const typeName = match[1];
      const attr = match[2];
      return {
        headline: `"${typeName}" has no attribute or method "${attr}"`,
        plainEnglish: `Your code tried to access \`.${attr}\`, but the variable actually holds a \`${typeName}\`, which doesn't have \`.${attr}\`.`,
        details: [
          { label: "Actual type", value: typeName, highlight: true },
          { label: "Missing attribute", value: `.${attr}`, highlight: true },
        ],
        whatHappened: [
          typeName === "NoneType"
            ? "A function returned `None` (often because you forgot `return` or assigned `items = items.sort()` which returns `None` in Python!)."
            : `Double-check that the variable is the class/type you expected—not a \`dict\`, \`str\`, or \`list\`.`,
        ],
        fixSteps: [
          {
            title: typeName === "NoneType" ? "Check why the value became None" : `Verify the method name on ${typeName}`,
            detail:
              typeName === "NoneType"
                ? "Methods like `list.sort()` and `list.append()` modify in place and return `None`. Don't reassign their result back to the variable!"
                : `Run \`print(type(obj), dir(obj))\` to confirm available attributes.`,
          },
          {
            title: "Add a None guard if empty values are valid",
            detail: `Use \`if obj is not None:\` before calling \`obj.${attr}\`.`,
          },
        ],
        codeExample: {
          language: "python",
          before: `nums = [3, 1, 2]\nnums = nums.sort()  # returns None!\nnums.${attr}`,
          after: `nums = sorted([3, 1, 2])  # returns new sorted list\n# or simply call nums.sort() without reassigning`,
        },
        preventionTips: [
          "Remember in Python: `sorted(x)` returns a list, while `x.sort()` returns `None`.",
        ],
      };
    },
  },
];
