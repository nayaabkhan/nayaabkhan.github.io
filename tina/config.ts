import { defineConfig } from "tinacms";
import { cvCollection } from "./collections/cv";

// Branch Tina Cloud reads and commits to.
const branch =
  process.env.GITHUB_BRANCH ||
  process.env.WORKERS_CI_BRANCH || // Cloudflare Workers Builds
  process.env.CF_PAGES_BRANCH || // Cloudflare Pages
  "master";

export default defineConfig({
  branch,

  // Public identifier of the Tina Cloud project; safe to commit.
  clientId:
    process.env.PUBLIC_TINA_CLIENT_ID || "1ba88d0f-e144-4ae7-b87f-3d9cacd2caa5",
  // Read-only content token; never commit. Set in the host's environment.
  token: process.env.TINA_TOKEN,

  build: {
    outputFolder: "admin",
    publicFolder: "public",
  },
  media: {
    tina: {
      mediaRoot: "",
      publicFolder: "public",
    },
  },
  schema: {
    collections: [cvCollection],
  },
});
