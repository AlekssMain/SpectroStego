import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const flags = [];

function addRemaps(root, target) {
  if (!root) return;
  const absolute = path.resolve(root);
  const variants = [absolute, absolute.replaceAll("\\", "/")];
  if (/^[A-Za-z]:/.test(absolute)) {
    const lowered = absolute[0].toLowerCase() + absolute.slice(1);
    variants.push(lowered, lowered.replaceAll("\\", "/"));
  }
  for (const variant of new Set(variants)) {
    const flag = `--remap-path-prefix=${variant}=${target}`;
    if (!flags.includes(flag)) flags.push(flag);
  }
}

const home = process.env.USERPROFILE || process.env.HOME || os.homedir();
addRemaps(process.env.GITHUB_WORKSPACE || process.cwd(), "/build/project");
addRemaps(home, "/build/home");
addRemaps(process.env.RUNNER_TEMP || os.tmpdir(), "/build/tmp");
addRemaps(process.env.CARGO_HOME || path.join(home, ".cargo"), "/build/cargo");
addRemaps(process.env.RUSTUP_HOME || path.join(home, ".rustup"), "/build/rustup");

if (!process.env.GITHUB_ENV) {
  throw new Error("GITHUB_ENV is not set");
}

const encoded = flags.some((flag) => /\s/.test(flag));
const key = encoded ? "CARGO_ENCODED_RUSTFLAGS" : "RUSTFLAGS";
const value = encoded ? flags.join("\x1f") : flags.join(" ");
fs.appendFileSync(process.env.GITHUB_ENV, `${key}=${value}\n`, "utf8");
