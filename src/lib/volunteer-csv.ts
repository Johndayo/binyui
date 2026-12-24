export type CsvRow = Record<string, string>;

export function createCsv(columns: readonly string[], rows: readonly CsvRow[]) {
  const quote = (value: string) => {
    const spreadsheetSafe = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
    return `"${spreadsheetSafe.replaceAll('"', '""')}"`;
  };

  return `\uFEFF${[columns, ...rows.map((row) => columns.map((column) => row[column] ?? ""))]
    .map((values) => values.map(quote).join(","))
    .join("\r\n")}`;
}
