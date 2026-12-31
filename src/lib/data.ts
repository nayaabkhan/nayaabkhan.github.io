import { requestWithMetadata } from "@tinacms/astro/data";
import client from "../../tina/__generated__/client";

export const getCv = () =>
  requestWithMetadata(client.queries.cv({ relativePath: "cv.json" }), { priority: "primary" });

export type Cv = Awaited<ReturnType<typeof getCv>>["data"]["cv"];
