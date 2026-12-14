const test = require("node:test");
const assert = require("node:assert/strict");
const config = require("../next.config.ts").default;
const { imageOptimizer } = require("next/dist/server/image-optimizer");
const { detectContentType } = require("next/dist/server/image-optimizer/detect-content-type");
const { getSharp } = require("next/dist/server/image-optimizer/transform");
const { hasRemoteMatch } = require("next/dist/shared/lib/match-remote-pattern");

test("impact routes do not proxy an external impact hostname", async () => {
  const rewrites = await config.rewrites();
  assert.equal(rewrites.some(rule =>
    rule.source === "/impact" || rule.source.startsWith("/impact/") ||
    rule.destination.includes("impact.gitcoin.co")), false);
});

test("the optimizer recognizes and rejects SVG hidden behind an AVIF-like comment", async () => {
  const buffer = Buffer.from('<!--ftypavif--><svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2"/></svg>');
  await assert.rejects(() => imageOptimizer(
    { buffer, contentType: "image/avif", cacheControl: null, etag: "svg-fixture" },
    { href: "/fixture.png", width: 64, quality: 75, mimeType: "image/png" },
    { experimental: {}, images: { dangerouslyAllowSVG: false, minimumCacheTTL: 0 } },
    { silent: true },
  ), error => error.statusCode === 400 && /not allowed/.test(error.message));
  assert.equal(await detectContentType(buffer), "image/svg+xml");
});

test("image allowlist rejects wildcard siblings and foreign raw repositories", () => {
  for (const url of [
    "https://attacker.githubusercontent.com/payload.png",
    "https://raw.githubusercontent.com/attacker/repo/main/payload.png",
    "https://github-production-user-asset-attacker.s3.amazonaws.com/payload.png",
    "https://raw.githubusercontent.com:444/gitcoinco/gitcoin_co_30/main/public/image.png",
    "https://raw.githubusercontent.com/gitcoinco/gitcoin_co_30/main/public/image.png?unexpected=query",
  ]) assert.equal(hasRemoteMatch([], config.images.remotePatterns, new URL(url)), false, url);
  for (const url of [
    "https://raw.githubusercontent.com/gitcoinco/gitcoin_co_30/main/public/content-images/image.png",
    "https://user-images.githubusercontent.com/123/image.png",
    "https://github-production-user-asset-6210df.s3.amazonaws.com/123/image.png",
  ]) assert.equal(hasRemoteMatch([], config.images.remotePatterns, new URL(url)), true, url);
});

test("Next and publishing scripts resolve the same patched sharp", async () => {
  const sharp = require("sharp");
  const pkg = require("../package.json");
  assert.equal(pkg.dependencies.sharp, sharp.versions.sharp);
  assert.equal(getSharp(), sharp);
  const [major, minor, patch] = sharp.versions.sharp.split(".").map(Number);
  assert.ok(major > 0 || minor > 35 || (minor === 35 && patch >= 5));
  const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: "white" } }).png().toBuffer();
  assert.equal(await detectContentType(png), "image/png");
});
