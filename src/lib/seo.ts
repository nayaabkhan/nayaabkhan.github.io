import type { Cv } from "./data";

/** Contact rows linking to other sites (GitHub, LinkedIn, …): these identify the same person elsewhere. */
export function profileLinks(cv: Cv): string[] {
  return (cv.contact ?? [])
    .map((item) => item?.href)
    .filter((href): href is string => !!href && /^https?:\/\//.test(href));
}

const fromScheme = (cv: Cv, scheme: string) =>
  (cv.contact ?? []).find((item) => item?.href?.startsWith(scheme))?.href?.slice(scheme.length);

/**
 * schema.org structured data for the page: a ProfilePage about a Person.
 * Search engines and AI tools read this to answer "who is …" accurately.
 */
export function structuredData(cv: Cv, pageUrl: string, dateModified: string) {
  const intro = cv.intro;
  // The "Based in" row is free text, e.g. "India (UTC+5:30)"; it's the closest thing to a location field.
  const location = (cv.contact ?? []).find((item) => item?.label?.trim().toLowerCase() === "based in")?.value;
  const knowsAbout = [
    ...(cv.skills?.cards ?? []).map((card) => card?.title),
    ...(cv.technical?.groups ?? []).flatMap((group) => group?.items ?? []),
  ].filter((v): v is string => !!v);
  const alumniOf = (cv.education?.items ?? [])
    .map((item) => item?.institution)
    .filter((v): v is string => !!v)
    .map((name) => ({ "@type": "EducationalOrganization", name }));
  const sameAs = profileLinks(cv);

  const person = {
    "@type": "Person",
    "@id": `${pageUrl}#person`,
    name: intro?.name,
    description: intro?.subtitle || cv.meta?.description,
    url: pageUrl,
    email: fromScheme(cv, "mailto:"),
    telephone: fromScheme(cv, "tel:"),
    homeLocation: location ? { "@type": "Place", name: location } : undefined,
    knowsAbout: knowsAbout.length ? knowsAbout : undefined,
    alumniOf: alumniOf.length ? alumniOf : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": pageUrl,
    url: pageUrl,
    name: cv.meta?.title,
    description: cv.meta?.description,
    dateModified,
    mainEntity: person,
  };
}

/** JSON for an inline <script>: escape "<" so content can never close the script tag. */
export const jsonForScript = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");
