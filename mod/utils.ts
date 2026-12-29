import type { TreePaths } from "./types.ts";

export function pathsStructureITER(
  map: TreePaths,
  addToStructurePLOT: (txt: string) => void,
  level: number = 0,
): void {
  function drawChildren(dirs: TreePaths, files: string[], prefix: string) {
    // Katalogi i pliki tworzą jedną listę rodzeństwa.
    let remaining = dirs.size + files.length;
    for (const [name, child] of dirs) {
      const last = --remaining === 0;
      const connector = last ? "└── " : "├── ";
      addToStructurePLOT(`${prefix}│   \n${prefix}${connector}${name}/\n`);
      drawChildren(child.dirs, child.file, prefix + (last ? "    " : "│   "));
    }

    for (const file of files) {
      const connector = --remaining === 0 ? "└── " : "├── ";
      addToStructurePLOT(`${prefix}${connector}${file}\n`);
    }
  }

  if (level > 0) {
    drawChildren(map, [], "│   ".repeat(level - 1));
    return;
  }

  for (const [name, root] of map) {
    addToStructurePLOT(`${name}/\n`);
    drawChildren(root.dirs, root.file, "");
  }
}
