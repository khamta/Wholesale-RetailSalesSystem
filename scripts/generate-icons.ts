import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

const ROOT = process.cwd();
const SOURCE_SVG = join(ROOT, "public", "icon.svg");
const APP_ICON_SVG = join(ROOT, "src", "app", "icon.svg");
const APPLE_ICON_PNG = join(ROOT, "src", "app", "apple-icon.png");
const FAVICON_ICO = join(ROOT, "src", "app", "favicon.ico");
const ICON_192_PNG = join(ROOT, "public", "icon-192.png");
const ICON_512_PNG = join(ROOT, "public", "icon-512.png");

function buildIco(entries: Array<{ size: number; png: Buffer }>): Buffer {
  const headerSize = 6;
  const dirEntrySize = 16;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type: 1 = ICO
  header.writeUInt16LE(entries.length, 4);

  const dirEntries: Buffer[] = [];
  let offset = headerSize + dirEntrySize * entries.length;

  for (const { size, png } of entries) {
    const entry = Buffer.alloc(dirEntrySize);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2); // Color palette
    entry.writeUInt8(0, 3); // Reserved
    entry.writeUInt16LE(1, 4); // Color planes
    entry.writeUInt16LE(32, 6); // Bits per pixel
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    dirEntries.push(entry);
    offset += png.length;
  }

  return Buffer.concat([header, ...dirEntries, ...entries.map((e) => e.png)]);
}

async function renderSvgToPng(svgDataUri: string, size: number): Promise<Buffer> {
  const element = {
    type: "div",
    props: {
      style: {
        width: `${size}px`,
        height: `${size}px`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
      },
      children: {
        type: "img",
        props: {
          src: svgDataUri,
          width: size,
          height: size,
          style: {
            width: `${size}px`,
            height: `${size}px`,
          },
        },
      },
    },
  };

  const response = new ImageResponse(
    element as unknown as React.ReactElement,
    { width: size, height: size }
  );
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

async function main() {
  if (!existsSync(SOURCE_SVG)) {
    throw new Error(`Master SVG not found at ${SOURCE_SVG}`);
  }

  // Keep Next.js App Router icon.svg synchronized with public/icon.svg
  copyFileSync(SOURCE_SVG, APP_ICON_SVG);

  const svgMarkup = readFileSync(SOURCE_SVG, "utf8");
  const svgDataUri = `data:image/svg+xml;base64,${Buffer.from(svgMarkup, "utf8").toString("base64")}`;

  const [png16, png32, png48, png180, png192, png512] = await Promise.all([
    renderSvgToPng(svgDataUri, 16),
    renderSvgToPng(svgDataUri, 32),
    renderSvgToPng(svgDataUri, 48),
    renderSvgToPng(svgDataUri, 180),
    renderSvgToPng(svgDataUri, 192),
    renderSvgToPng(svgDataUri, 512),
  ]);

  writeFileSync(APPLE_ICON_PNG, png180);
  writeFileSync(ICON_192_PNG, png192);
  writeFileSync(ICON_512_PNG, png512);
  writeFileSync(
    FAVICON_ICO,
    buildIco([
      { size: 16, png: png16 },
      { size: 32, png: png32 },
      { size: 48, png: png48 },
    ])
  );

  console.log("Generated system icons successfully:");
  console.log(" - src/app/icon.svg");
  console.log(" - src/app/favicon.ico (16x16, 32x32, 48x48)");
  console.log(" - src/app/apple-icon.png (180x180)");
  console.log(" - public/icon.svg");
  console.log(" - public/icon-192.png (192x192)");
  console.log(" - public/icon-512.png (512x512)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
