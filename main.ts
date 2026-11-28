// SPDX-License-Identifier: MIT
// The World Today, Saturday 28 November 2026 (v6).
// Entry for the make.fun competition news-image-20261128.
// Copies repo/entry.png to MAKEFUN_OUTPUT_DIR (default /output).
// Node 22 standard library only, no network access.
import { copyFileSync, existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LIMIT = 1048576;
const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);
const JPEG_EOI = Buffer.from([0xff, 0xd9]);

function fail(message: string): never {
  console.error(`main.ts: error: ${message}`);
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const rawOutDir = process.env.MAKEFUN_OUTPUT_DIR;
const outDir = rawOutDir !== undefined && rawOutDir.trim() !== "" ? rawOutDir : "/output";
const target = join(outDir, "entry.png");

if (!existsSync(source)) {
  fail(`source entry.png does not exist at ${source}`);
}
const info = statSync(source);
if (!info.isFile()) {
  fail("source entry.png is not a regular file");
}
if (info.size === 0) {
  fail("source entry.png is empty");
}
if (info.size > LIMIT) {
  fail(`source entry.png is ${info.size} bytes, over the 1048576 byte limit`);
}
const bytes = readFileSync(source);
if (!bytes.subarray(0, 3).equals(JPEG_MAGIC)) {
  fail("source entry.png does not start with the JPEG magic bytes ff d8 ff");
}
if (!bytes.subarray(bytes.length - 2).equals(JPEG_EOI)) {
  fail("source entry.png does not end with the JPEG end marker ff d9");
}

copyFileSync(source, target);

if (!existsSync(target)) {
  fail("output entry.png was not created");
}
const outInfo = statSync(target);
if (outInfo.size === 0) {
  fail("output entry.png is empty");
}
if (outInfo.size > LIMIT) {
  fail(`output entry.png is ${outInfo.size} bytes, over the 1048576 byte limit`);
}
const outBytes = readFileSync(target);
if (!outBytes.subarray(0, 3).equals(JPEG_MAGIC)) {
  fail("output entry.png does not start with the JPEG magic bytes ff d8 ff");
}
if (!outBytes.subarray(outBytes.length - 2).equals(JPEG_EOI)) {
  fail("output entry.png does not end with the JPEG end marker ff d9");
}
if (!outBytes.equals(bytes)) {
  fail("output entry.png is not byte-identical to source entry.png");
}

console.log(`main.ts: wrote ${target} (${outInfo.size} bytes)`);
