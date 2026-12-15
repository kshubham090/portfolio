import {
  day,
  markerInfo,
  uid,
  type EventItem,
  type RecordFile,
  type Marker,
} from "../model";
function parsedMarkers(text: string, file: string, date: string) {
  const found = new Map<string, Marker>();
  const numeric = "(-?\\d+(?:[.,]\\d+)?)";
  const normalized = text.replace(/\r/g, "\n");
  for (const [name, info] of Object.entries(markerInfo)) {
    const regex = new RegExp(
      info.match.source +
        '(?:\\s*\\([^)]{1,24}\\))?[\\s,;:|="]+(?:result[\\s:,]+)?' +
        numeric +
        '[ \t,";|]*(mg\\s*\\/\\s*dL|ng\\s*\\/\\s*mL|nmol\\s*\\/\\s*L|mmol\\s*\\/\\s*mol|g\\s*\\/\\s*L|mg\\s*\\/\\s*L|%)?',
      "ig",
    );
    for (const hit of normalized.matchAll(regex)) {
      let value = Number(hit[1].replace(",", "."));
      let unit = (hit[2] || info.unit).replace(/\s/g, "").toLowerCase();
      if (name === "Vitamin D" && unit === "nmol/l") {
        value = +(value / 2.496).toFixed(1);
        unit = "ng/ml";
      }
      if (name === "ApoB" && unit === "g/l") {
        value = +(value * 100).toFixed(1);
        unit = "mg/dl";
      }
      if (name === "HbA1c" && unit === "mmol/mol") {
        value = +(value * 0.09148 + 2.152).toFixed(1);
        unit = "%";
      }
      if (
        unit === info.unit.toLowerCase() &&
        Number.isFinite(value) &&
        value >= 0
      ) {
        found.set(name, { file, name, date, value, unit: info.unit });
        break;
      }
    }
  }
  return [...found.values()];
}
async function readText(file: File) {
  if (/\.pdf$/i.test(file.name) || file.type === "application/pdf") {
    const pdf = await import("pdfjs-dist"),
      worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
    pdf.GlobalWorkerOptions.workerSrc = worker.default;
    const doc = await pdf.getDocument({
      data: await file.arrayBuffer(),
      isEvalSupported: false,
      useSystemFonts: true,
    }).promise;
    let reader:
      | Awaited<ReturnType<typeof import("./ocr").openReader>>
      | undefined;
    try {
      const pages = [];
      let scanned = 0;
      for (let i = 1; i <= Math.min(doc.numPages, 40); i++) {
        const page = await doc.getPage(i),
          content = await page.getTextContent();
        let text = content.items
          .map((x) => ("str" in x ? x.str + (x.hasEOL ? "\n" : " ") : ""))
          .join("");
        if (text.trim().length < 12 && scanned < 6) {
          reader ??= await (await import("./ocr")).openReader();
          const original = page.getViewport({ scale: 1 }),
            viewport = page.getViewport({
              scale: Math.min(
                2,
                1600 / Math.max(original.width, original.height),
              ),
            });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({
            canvasContext: canvas.getContext("2d")!,
            viewport,
          }).promise;
          text = (await reader.recognize(canvas)).data.text;
          canvas.width = canvas.height = 0;
          scanned++;
        }
        pages.push(text);
        page.cleanup();
      }
      return pages.join("\n");
    } finally {
      await reader?.terminate();
      await doc.destroy();
    }
  }
  if (/\.(csv|txt)$/i.test(file.name) || file.type.startsWith("text/"))
    return file.text();
  if (file.type.startsWith("image/")) {
    const reader = await (await import("./ocr")).openReader();
    try {
      return (await reader.recognize(file)).data.text;
    } finally {
      await reader.terminate();
    }
  }
  return "";
}
export async function ingest(file: File, date = day()) {
  if (file.size > 20 * 1024 * 1024)
    throw Error("Choose a file smaller than 20 MB.");
  const id = uid();
  let text = "";
  try {
    text = await readText(file);
  } catch {
    /* Preserve the original when browser extraction is unavailable. */
  }
  const markers = parsedMarkers(text, id, date),
    source = file.name + " " + text.slice(0, 3000);
  const kind = /genetic|genome|dna/i.test(source)
    ? "Genetics"
    : markers.length || /blood|lab|panel/i.test(source)
      ? "Lab"
      : file.type.startsWith("image/")
        ? "Image"
        : /\.csv$/i.test(file.name)
          ? "Data CSV"
          : "Document";
  const traits =
    kind === "Genetics"
      ? text
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) =>
            /^(?:sample )?(?:trait|finding|phenotype)\s*[:=-]/i.test(line),
          )
          .slice(0, 6)
      : [];
  const original: RecordFile = { id, name: file.name, date, kind, blob: file };
  const event: EventItem = {
    id: uid(),
    title: file.name,
    date,
    category: ["Genetics", "Lab"].includes(kind) ? "Labs & DNA" : "Health",
    place: "",
    mood: 3,
    note: traits.length
      ? traits.join(" · ")
      : markers.length
        ? markers.length +
          " biomarker values extracted. Review against the original."
        : "Original saved. Add or review values in Biomarker Trends.",
    shared: false,
    file: id,
  };
  return { original, event, markers };
}
