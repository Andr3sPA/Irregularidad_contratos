export function contractCsv(rows: readonly (readonly (string | null)[])[]) {
  const cell = (value: string | null) => {
    const content = value ?? "";
    // Sheets can interpret these prefixes as formulas even inside quoted CSV cells.
    const literal = /^[\s\uFEFF]*[=+\-@]/u.test(content) || /^[\t\r\n]/u.test(content) ? "'" + content : content;
    return '"' + literal.replaceAll('"', '""') + '"';
  };

  return "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
