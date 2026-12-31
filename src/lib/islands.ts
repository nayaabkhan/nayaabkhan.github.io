import type { IslandRegistry } from "@tinacms/astro/experimental";
import type { QueryResult } from "@tinacms/astro/data";
import type { CvQuery } from "../../tina/__generated__/types";
import CvBody from "../components/CvBody.astro";
import { getCv, type Cv } from "./data";

// The whole CV is one editable region. Its wrapper uses `display: contents`
// so it doesn't affect layout.
export const islands: IslandRegistry = {
  cv: {
    fetch: () => getCv(),
    component: CvBody,
    wrapper: { tag: "div", className: "cv-island" },
    propsFromData: (data) => ({
      cv: (data as QueryResult<CvQuery>).data?.cv as Cv | undefined,
    }),
  },
};
