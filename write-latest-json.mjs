import fs from "node:fs";
import crypto from "node:crypto";

const version = process.argv[2];
if (!version) {
  console.error("usage: node write-latest-json.mjs <version>");
  process.exit(1);
}

const exe = `C:/Users/admin/Projects/fascikel/releases/Fascikel_${version}_x64-setup.exe`;
const bytes = fs.readFileSync(exe);
const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");

let notes = `Fascikel ${version}`;
try {
  const changelog = fs.readFileSync("C:/Users/admin/Projects/fascikel/CHANGELOG.md", "utf8");
  const marker = `## [${version}]`;
  const start = changelog.indexOf(marker);
  if (start >= 0) {
    const after = changelog.slice(start + marker.length);
    const next = after.search(/\n## \[/);
    const section = (next >= 0 ? after.slice(0, next) : after)
      .replace(/^\s*-\s*\d{4}-\d{2}-\d{2}\s*/, "")
      .replace(/^###\s*/gm, "")
      .replace(/\*\*/g, "")
      .trim();
    if (section) notes = section;
  }
} catch {
  // Keep the generic note when the changelog is unavailable.
}

const manifest = {
  version,
  // Installers are published in the public release repository; the source
  // repository is private, so anonymous update downloads must use this one.
  url: `https://github.com/fascikelapp/fascikelapp/releases/download/v${version}/Fascikel_${version}_x64-setup.exe`,
  sha256,
  size: bytes.length,
  publishedAt: new Date().toISOString(),
  notes,
};

fs.writeFileSync(
  "C:/Users/admin/Projects/fascikel-site/latest.json",
  `${JSON.stringify(manifest, null, 2)}\n`,
  "utf8",
);
console.log(JSON.stringify(manifest, null, 2));
