import { spawn } from "node:child_process";
import { existsSync, mkdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const preview = "/tmp/goldblum-preview";
mkdirSync(preview, { recursive: true });
const link = join(preview, "goldblum-family");
if (!existsSync(link)) symlinkSync(join(root, "dist"), link);
const port = process.env.PORT || "4173";
console.log(`Preview at http://127.0.0.1:${port}/goldblum-family/`);
spawn("python3", ["-m", "http.server", port, "--bind", "127.0.0.1", "--directory", preview], { stdio: "inherit" });
