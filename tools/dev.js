import { mkdtempSync, rmdirSync, symlinkSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

// Vite treats # in the project path as a URL fragment when serving modules.
let root = process.cwd();
if (root.includes("#")) {
  const temp = mkdtempSync(join(tmpdir(), "jalmitra-"));
  const link = join(temp, "frontend");
  symlinkSync(root, link, "junction");
  process.once("SIGINT", () => process.exit(130));
  process.on("exit", () => {
    unlinkSync(link);
    rmdirSync(temp);
  });
  root = link;
  process.argv.splice(2, 0, root);
}

await import(pathToFileURL(join(root, "node_modules/vite/bin/vite.js")));
