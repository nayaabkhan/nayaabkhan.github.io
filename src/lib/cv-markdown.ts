import cv from "../../content/cv.json";

// The whole CV as Markdown, for /llms.txt. Built from content/cv.json directly because rich text is already
// stored there as Markdown. Optional fields are read loosely: Tina omits empty ones from the file.
type Loose = Record<string, any>;
const c = cv as Loose;

const text = (s: unknown) => (typeof s === "string" ? s.trim() : "");
const join = (parts: unknown[], sep = "\n\n") => parts.map(text).filter(Boolean).join(sep);

export function cvMarkdown(siteUrl: string, updatedLabel: string): string {
  const contact = (c.contact ?? []).map((item: Loose) =>
    item.href ? `- ${item.label}: [${item.value}](${item.href})` : `- ${item.label}: ${item.value}`,
  );

  const highlights = (c.highlights?.items ?? []).map((item: Loose) => {
    const quote = item.quote?.text
      ? `> “${text(item.quote.text)}”\n> — ${join([item.quote.author, item.quote.url ? `[${item.quote.date}](${item.quote.url})` : item.quote.date], ", ")}`
      : "";
    return join([`### ${join([item.title, item.year], " ")}${item.outcome ? ` — ${item.outcome}` : ""}`, item.body, quote]);
  });

  const experience = (c.experience?.companies ?? []).map((company: Loose) => {
    const roles = (company.roles ?? []).map((role: Loose) =>
      join([`#### ${role.title}${role.period ? ` (${role.period})` : ""}`, role.summary, role.bullets]),
    );
    const where = company.location ? `, ${company.location}` : "";
    return join([`### ${company.name}${where} (${join([company.start, company.end], "–")})`, ...roles]);
  });

  const skills = (c.skills?.cards ?? []).map((card: Loose) =>
    join([`### ${card.title}`, card.bullets, card.tools?.length ? `Tools: ${card.tools.join(", ")}` : ""]),
  );

  const technical = (c.technical?.groups ?? []).map((g: Loose) => `- **${g.label}:** ${(g.items ?? []).join(", ")}`);
  const education = (c.education?.items ?? []).map(
    (e: Loose) => `- **${e.qualification}** — ${join([e.institution, e.year], ", ")}`,
  );

  return (
    join([
      `# ${c.intro?.name}`,
      c.intro?.subtitle ? `> ${text(c.intro.subtitle)}` : "",
      c.meta?.description,
      join([...contact, `- Website: ${siteUrl}`], "\n"),
      c.intro?.roles?.length ? `Roles: ${c.intro.roles.join(" · ")}` : "",
      join([`## ${c.about?.heading}`, c.about?.body]),
      join([`## ${c.highlights?.heading}`, c.highlights?.intro, ...highlights]),
      join([`## ${c.experience?.heading}`, ...experience]),
      join([`## ${c.skills?.heading}`, ...skills]),
      join([`## ${c.technical?.heading}`, technical.join("\n")]),
      join([`## ${c.education?.heading}`, education.join("\n")]),
      `Last updated: ${updatedLabel}`,
    ]) + "\n"
  );
}
