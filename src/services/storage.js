export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("fairway-" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    localStorage.setItem("fairway-" + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function exportCSV(log) {
  const quote = (v) => {
    let s = String(v ?? "");
    if (/^[\s]*[=+@-]/.test(s) && !Number.isFinite(+s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const keys = [...new Set(log.flatMap(Object.keys))];
  const csv = [keys, ...log.map((row) => keys.map((k) => row[k]))]
    .map((row) => row.map(quote).join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "fairway-shots.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
