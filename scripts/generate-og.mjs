// Generates public/og.png, the 1200×630 link-preview image, from content/cv.json so it never goes stale.
// Runs before `astro build` (see package.json). Uses the site's fonts and colours; satori lays out the text and
// resvg renders it to PNG. satori reads .woff but not .woff2.
import { readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

const cv = JSON.parse(readFileSync("content/cv.json", "utf8"));
const font = (file) => readFileSync(`public/fonts/${file}`);

// Hex equivalents of the light theme in public/styles.css (which uses oklch).
const color = {
  parchment: "#fdfcf9",
  ink: "#181b1f",
  inkLighter: "#6b6f75",
  line: "#eaebee",
  secondary: "#aa442b",
};

const h = (type, style, children) => ({ type, props: { style, children } });

const roles = (cv.intro?.roles ?? []).filter(Boolean);
const site = (process.env.SITE_URL || "https://nayaab.dev").replace(/^https?:\/\//, "").replace(/\/$/, "");

const tree = h(
  "div",
  {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 36,
    backgroundColor: color.parchment,
    // The site's grid texture, at a scale that survives being shown small.
    backgroundImage: `linear-gradient(to right, ${color.line} 1px, transparent 1px), linear-gradient(to bottom, ${color.line} 1px, transparent 1px)`,
    backgroundSize: "16px 16px",
    color: color.ink,
    fontFamily: "Output Sans",
    textAlign: "center",
    // No padding: satori adds it on top of width: 100%, which pushes the content off-centre.
    // The children cap their own widths instead.
  },
  [
    h("div", { fontFamily: "Mrs Eaves", fontStyle: "italic", fontSize: 128, lineHeight: 1 }, cv.intro?.name ?? ""),
    cv.intro?.subtitle
      ? h("div", { fontSize: 32, lineHeight: 1.35, maxWidth: 1040, textWrap: "balance" }, cv.intro.subtitle)
      : null,
    roles.length
      ? h(
          "div",
          {
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            columnGap: 32,
            rowGap: 8,
            fontSize: 28,
            color: color.secondary,
            maxWidth: 1000,
          },
          roles.map((role) => h("span", {}, role)),
        )
      : null,
    h(
      "div",
      {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 44,
        display: "flex",
        justifyContent: "center",
        fontSize: 24,
        letterSpacing: 2,
        color: color.inkLighter,
      },
      site,
    ),
  ].filter(Boolean),
);

const svg = await satori(tree, {
  width: 1200,
  height: 630,
  fonts: [
    { name: "Output Sans", data: font("OutputSans-Regular.woff"), weight: 400, style: "normal" },
    { name: "Mrs Eaves", data: font("mrseaves-italics.woff"), weight: 400, style: "italic" },
  ],
});

writeFileSync("public/og.png", new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng());
