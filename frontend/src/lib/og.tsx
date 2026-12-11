// Shared 1200×630 OpenGraph card. Noto Sans is bundled because it covers Latin, Greek and Cyrillic.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "./site";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "assets", "fonts", file));

export async function ogImage({ eyebrow, title }: { eyebrow: string; title: string }) {
  const [regular, bold] = await Promise.all([
    font("NotoSans-Regular.ttf"),
    font("NotoSans-Bold.ttf"),
  ]);
  const stripes = Array.from({ length: 25 }, (_, i) => i);
  // Uppercase Greek drops the tonos (ΒΟΗΘΆΜΕ → ΒΟΗΘΑΜΕ); satori's textTransform does not.
  const kicker = eyebrow
    .normalize("NFD")
    .replace(/\u0301/g, "")
    .normalize("NFC")
    .toUpperCase();
  const size = title.length > 70 ? 54 : title.length > 45 ? 64 : 76;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: "#ffffff",
        fontFamily: "Noto Sans",
      }}
    >
      {/* Shop awning */}
      <div style={{ display: "flex", height: 40 }}>
        {stripes.map((i) => (
          <div
            key={i}
            style={{
              width: 48,
              height: 40,
              background: i % 2 ? "#eef0ec" : "#d33d27",
              borderBottomLeftRadius: 24,
              borderBottomRightRadius: 24,
            }}
          />
        ))}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          padding: "56px 72px 56px",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 28,
              fontWeight: 700,
              color: "#d33d27",
              letterSpacing: 1,
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 24,
              fontSize: size,
              fontWeight: 700,
              lineHeight: 1.08,
              color: "#1c1a17",
              letterSpacing: -1.5,
            }}
          >
            {title}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontSize: 36,
              fontWeight: 700,
              color: "#1c1a17",
            }}
          >
            <svg
              width="38"
              height="38"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#d33d27"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {site.name}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              color: "#ffffff",
              background: "#1d6b45",
              borderRadius: 999,
              padding: "12px 28px",
            }}
          >
            Google Maps · AI search
          </div>
        </div>
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Noto Sans", data: regular, weight: 400, style: "normal" },
        { name: "Noto Sans", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
