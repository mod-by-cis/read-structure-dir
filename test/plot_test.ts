import type { TreePaths, TreePathsNESTED } from "../mod/types.ts";
import { pathsStructureITER } from "../mod/utils.ts";

function dir(
  file: string[] = [],
  children: [string, TreePathsNESTED][] = [],
): TreePathsNESTED {
  return { dirs: new Map(children), file };
}

function assertPlot(tree: TreePaths, lines: string[], level = 0) {
  let plot = "";
  pathsStructureITER(tree, (text) => plot += text, level);
  const expected = lines.map((line) => line + "\n").join("");
  if (plot !== expected) {
    throw new Error(`Expected:\n${expected}Got:\n${plot}`);
  }
}

Deno.test("a directory followed by files keeps its branch open (#1)", () => {
  const scripts = dir(["bundle.ts", "structure.ts"], [
    ["other", dir(["start.bat", "gitflow.webp"])],
  ]);
  const root = dir(["README.md"], [["scripts", scripts]]);
  assertPlot(new Map([["root", root]]), [
    "root/",
    "│   ",
    "├── scripts/",
    "│   │   ",
    "│   ├── other/",
    "│   │   ├── start.bat",
    "│   │   └── gitflow.webp",
    "│   ├── bundle.ts",
    "│   └── structure.ts",
    "└── README.md",
  ]);
});

Deno.test("only ancestors with later siblings keep a vertical line", () => {
  const middle = dir(["b.txt"], [["c", dir(["child.txt"])]]);
  const root = dir([], [["a", dir([], [["b", middle]])], ["z", dir()]]);
  assertPlot(new Map([["root", root]]), [
    "root/",
    "│   ",
    "├── a/",
    "│   │   ",
    "│   └── b/",
    "│       │   ",
    "│       ├── c/",
    "│       │   └── child.txt",
    "│       └── b.txt",
    "│   ",
    "└── z/",
  ]);
});

Deno.test("a final directory keeps its descendants indented", () => {
  const root = dir([], [["first", dir()], ["last", dir(["a", "b"])]]);
  assertPlot(new Map([["root", root]]), [
    "root/",
    "│   ",
    "├── first/",
    "│   ",
    "└── last/",
    "    ├── a",
    "    └── b",
  ]);
});

Deno.test("file-only and empty roots are independent and stay in order", () => {
  const roots = new Map([
    ["files", dir(["z", "a"])],
    ["empty", dir()],
    ["single", dir(["only"])],
  ]);
  assertPlot(roots, [
    "files/",
    "├── z",
    "└── a",
    "empty/",
    "single/",
    "└── only",
  ]);
  assertPlot(new Map(), []);
});

Deno.test("a nonzero starting level renders directory entries", () => {
  assertPlot(new Map([["a", dir()], ["b", dir(["item"])]]), [
    "│   │   ",
    "│   ├── a/",
    "│   │   ",
    "│   └── b/",
    "│       └── item",
  ], 2);
});
