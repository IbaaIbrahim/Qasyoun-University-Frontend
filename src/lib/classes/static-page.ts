import { ContentJson } from "./content";

export default class StaticPage {
  id?: string;
  title?: string;
  body?: string;
  heroImage?: string;
  file?: string;
  table?: { columns: { key: string; label: string }[]; rows: Record<string, string>[] };

  static fromContentJson(contentJson: ContentJson): StaticPage {
    type Table = NonNullable<StaticPage["table"]>;
    let tableData: Table = { columns: [], rows: [] };
    try {
      const rawTable = contentJson.contentMetasJson?.["table"] as unknown;
      let parsed: unknown = rawTable;
      if (typeof rawTable === "string") {
        parsed = rawTable.trim().length > 0 ? JSON.parse(rawTable) : null;
      }
      if (Array.isArray(parsed)) {
        // Legacy format: array of row objects; derive columns from keys.
        const rows = parsed as Record<string, string>[];
        const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r ?? {}))));
        tableData = { columns: keys.map((key) => ({ key, label: key })), rows };
      } else if (parsed && typeof parsed === "object") {
        const t = parsed as Partial<Table>;
        tableData = {
          columns: Array.isArray(t.columns) ? t.columns : [],
          rows: Array.isArray(t.rows) ? t.rows : [],
        };
      }
    } catch {
      // ignore
    }

    return {
      id: `${contentJson.id}`,
      title: contentJson.title ?? "",
      body: contentJson.contentMetasJson?.["body"] ?? "",
      heroImage: contentJson.contentMetasJson?.["hero_image"] ?? "",
      file: contentJson.contentMetasJson?.["file"] ?? contentJson.contentMetasJson?.["pdf_file"] ?? "",
      table: tableData,
    } as StaticPage;
  }
}
