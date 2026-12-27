import { cpSync, copyFileSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const output = resolve(root, "dist/public");

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const file of ["index.html", "styles.css", "config.js", "script.js"]) {
  copyFileSync(resolve(root, file), resolve(output, file));
}

cpSync(resolve(root, "public"), resolve(output, "public"), { recursive: true });
copyFileSync(resolve(root, "public/.nojekyll"), resolve(output, ".nojekyll"));

console.log("Static Momento landing page exported to dist/public");
