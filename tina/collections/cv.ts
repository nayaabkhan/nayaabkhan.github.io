import type { Collection, TinaField } from "tinacms";

// Plain Markdown (links, bold, italics) rather than MDX: nothing in the CV needs components.
const markdown = { type: "markdown" } as const;

const heading: TinaField = {
  name: "heading",
  label: "Heading",
  type: "string",
  required: true,
};

const stringList = (name: string, label: string): TinaField => ({
  name,
  label,
  type: "string",
  list: true,
});

const richText = (name: string, label: string, description?: string): TinaField => ({
  name,
  label,
  type: "rich-text",
  parser: markdown,
  description,
});

// Tina's editor can't show a list of rich-text fields, so bullets are one
// rich-text field holding a bulleted list: Enter adds a bullet.
const bulletList = (name: string, label: string): TinaField =>
  richText(name, label, "A bulleted list: press Enter for a new bullet.");

export const cvCollection: Collection = {
  name: "cv",
  label: "CV",
  path: "content",
  format: "json",
  match: { include: "cv" },
  ui: {
    // The CV is a single page: editors change it, they don't create or delete it.
    allowedActions: { create: false, delete: false },
    router: () => "/",
  },
  fields: [
    {
      name: "meta",
      label: "Page",
      type: "object",
      fields: [
        { name: "title", label: "Browser title", type: "string", required: true },
        {
          name: "description",
          label: "Description (search results and link previews)",
          type: "string",
          ui: { component: "textarea" },
        },
        { name: "headerTitle", label: "Header title", type: "string", required: true },
      ],
    },
    {
      name: "intro",
      label: "Intro",
      type: "object",
      fields: [
        { name: "name", label: "Name", type: "string", required: true },
        { name: "subtitle", label: "Subtitle", type: "string" },
        stringList("roles", "Roles"),
      ],
    },
    {
      name: "contact",
      label: "Contact details",
      type: "object",
      list: true,
      ui: { itemProps: (item) => ({ label: item?.label }) },
      fields: [
        { name: "label", label: "Label", type: "string", required: true },
        { name: "value", label: "Value", type: "string", required: true },
        {
          name: "href",
          label: "Link (optional)",
          type: "string",
          description: "e.g. mailto:me@example.com or tel:+911234567890",
        },
      ],
    },
    {
      name: "about",
      label: "About",
      type: "object",
      fields: [heading, richText("body", "Text")],
    },
    {
      name: "highlights",
      label: "Highlights",
      type: "object",
      fields: [
        heading,
        richText("intro", "Intro"),
        {
          name: "items",
          label: "Highlights",
          type: "object",
          list: true,
          ui: { itemProps: (item) => ({ label: [item?.title, item?.year].filter(Boolean).join(" ") }) },
          fields: [
            { name: "title", label: "Title", type: "string", required: true },
            { name: "year", label: "Year", type: "string" },
            { name: "outcome", label: "Outcome", type: "string" },
            richText("body", "Text"),
            {
              name: "quote",
              label: "Quote (optional)",
              type: "object",
              fields: [
                { name: "text", label: "Quote", type: "string", ui: { component: "textarea" } },
                { name: "author", label: "Who said it", type: "string" },
                { name: "date", label: "Date", type: "string" },
                { name: "url", label: "Source link", type: "string" },
              ],
            },
          ],
        },
      ],
    },
    {
      name: "experience",
      label: "Experience",
      type: "object",
      fields: [
        heading,
        {
          name: "companies",
          label: "Companies",
          type: "object",
          list: true,
          ui: { itemProps: (item) => ({ label: item?.name }) },
          fields: [
            { name: "name", label: "Company", type: "string", required: true },
            { name: "location", label: "Location", type: "string" },
            { name: "start", label: "Start year", type: "string" },
            { name: "end", label: "End year", type: "string" },
            {
              name: "roles",
              label: "Roles",
              type: "object",
              list: true,
              ui: { itemProps: (item) => ({ label: item?.title }) },
              fields: [
                { name: "title", label: "Title", type: "string", required: true },
                {
                  name: "period",
                  label: "Period",
                  type: "string",
                  description: "Shown next to the title. Leave empty when the company has a single role.",
                },
                { name: "summary", label: "Summary", type: "string", ui: { component: "textarea" } },
                bulletList("bullets", "Achievements"),
              ],
            },
          ],
        },
      ],
    },
    {
      name: "skills",
      label: "Skills",
      type: "object",
      fields: [
        heading,
        {
          name: "cards",
          label: "Skills",
          type: "object",
          list: true,
          ui: { itemProps: (item) => ({ label: item?.title }) },
          fields: [
            { name: "title", label: "Title", type: "string", required: true },
            bulletList("bullets", "Points"),
            stringList("tools", "Tools"),
          ],
        },
      ],
    },
    {
      name: "technical",
      label: "Technical",
      type: "object",
      fields: [
        heading,
        {
          name: "groups",
          label: "Groups",
          type: "object",
          list: true,
          ui: { itemProps: (item) => ({ label: item?.label }) },
          fields: [
            { name: "label", label: "Label", type: "string", required: true },
            stringList("items", "Items"),
          ],
        },
      ],
    },
    {
      name: "education",
      label: "Education",
      type: "object",
      fields: [
        heading,
        {
          name: "items",
          label: "Qualifications",
          type: "object",
          list: true,
          ui: { itemProps: (item) => ({ label: item?.qualification }) },
          fields: [
            { name: "qualification", label: "Qualification", type: "string", required: true },
            { name: "institution", label: "Institution", type: "string" },
            { name: "year", label: "Year", type: "string" },
          ],
        },
      ],
    },
  ],
};
