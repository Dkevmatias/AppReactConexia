import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { ControlFacturaValidada } from "../../services/reportesService";
import { formatCurrency, formatNumber } from "../../utils/format";

export type DatosPdfRelacionFacturasCobranza = {
  fechaEmision: Date;
  fechaInicio: string;
  fechaFin: string;
  sociedad: string;
  ruta?: string;
  vendedor?: string;
  almacen?: string;
  generadoPor?: string;
  empresa?: string;
  facturas: ControlFacturaValidada[];
};

type ImagenHeaderPdf = {
  dataUrl: string;
  widthPx: number;
  heightPx: number;
  format: "JPEG" | "PNG";
};

let cacheLogo: ImagenHeaderPdf | null = null;

function resolverUrlLogo(): string {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");
  return `${base}images/logo/logoReportes.png`.replace(/([^:]\/)\/+/g, "$1");
}

async function cargarLogo(): Promise<ImagenHeaderPdf | null> {
  if (cacheLogo) return cacheLogo;
  const url = resolverUrlLogo();
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.decoding = "async";
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`No se pudo cargar el logo: ${url}`));
      el.src = `${url}${url.includes("?") ? "&" : "?"}v=1`;
    });

    const maxW = 900;
    const scale = Math.min(1, maxW / Math.max(1, img.naturalWidth));
    const widthPx = Math.max(1, Math.round(img.naturalWidth * scale));
    const heightPx = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas no disponible");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, widthPx, heightPx);
    ctx.drawImage(img, 0, 0, widthPx, heightPx);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    cacheLogo = { dataUrl, widthPx, heightPx, format: "JPEG" };
    return cacheLogo;
  } catch (err) {
    console.warn("[Relación facturas cobranza] No se cargó el logo:", err);
    return null;
  }
}

function formatFechaCorta(iso: string | Date | null | undefined): string {
  if (!iso) return "—";
  const d = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatFechaHora(d: Date): string {
  return d.toLocaleString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function textoOGuion(valor: string | number | null | undefined): string {
  if (valor == null) return "—";
  const s = String(valor).trim();
  return s || "—";
}

/**
 * PDF "Relación de Facturas Entregas a Cobranza" con fecha de emisión
 * y el detalle de facturas validadas.
 */
export async function generarPdfRelacionFacturasCobranza(
  datos: DatosPdfRelacionFacturasCobranza,
): Promise<void> {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "letter",
  });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 12;
  const contentW = pageW - marginX * 2;
  let y = 10;

  const logo = await cargarLogo();
  if (logo && logo.widthPx > 0 && logo.heightPx > 0) {
    const maxLogoH = 22;
    const maxLogoW = 48;
    const ratio = logo.widthPx / logo.heightPx;
    let imgW = maxLogoW;
    let imgH = imgW / ratio;
    if (imgH > maxLogoH) {
      imgH = maxLogoH;
      imgW = imgH * ratio;
    }
    doc.addImage(
      logo.dataUrl,
      logo.format,
      pageW - marginX - imgW,
      y,
      imgW,
      imgH,
    );
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(datos.empresa || "CODIALUB S.A.P.I. DE C.V.", pageW / 2, y + 7, {
    align: "center",
  });
  doc.setFontSize(14);
  doc.text("Relación de Facturas Entregas a Cobranza", pageW / 2, y + 14, {
    align: "center",
  });
  y += 22;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const meta: Array<[string, string]> = [
    ["Fecha de emisión", formatFechaHora(datos.fechaEmision)],
    [
      "Periodo",
      `${formatFechaCorta(datos.fechaInicio)} — ${formatFechaCorta(datos.fechaFin)}`,
    ],
    ["Sociedad", datos.sociedad?.trim() || "Todas"],
  ];
  if (datos.ruta?.trim()) meta.push(["Ruta", datos.ruta.trim()]);
  if (datos.vendedor?.trim()) meta.push(["Vendedor", datos.vendedor.trim()]);
  if (datos.almacen?.trim()) meta.push(["Almacén", datos.almacen.trim()]);
  if (datos.generadoPor?.trim())
    meta.push(["Generado por", datos.generadoPor.trim()]);

  const colMeta = 2;
  const colW = contentW / colMeta;
  meta.forEach((pair, i) => {
    const col = i % colMeta;
    const row = Math.floor(i / colMeta);
    const x = marginX + col * colW;
    const lineY = y + row * 6;
    doc.setFont("helvetica", "bold");
    doc.text(`${pair[0]}:`, x, lineY);
    doc.setFont("helvetica", "normal");
    doc.text(pair[1], x + 38, lineY);
  });
  y += Math.ceil(meta.length / colMeta) * 6 + 4;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Detalle de facturas validadas", marginX, y);
  y += 3;

  const totalImporte = datos.facturas.reduce(
    (acc, f) => acc + (f.docTotal ?? 0),
    0,
  );

  autoTable(doc, {
    startY: y,
    head: [
      [
        "#",
        "Sociedad",
        "Folio",
        "Doc. relacionado",
        "Tipo documento",
        "Fecha",
        "Cliente",
        "Ruta",
        "Vendedor",
        "Almacén",
        "Total",
      ],
    ],
    body: datos.facturas.map((f, i) => [
      String(i + 1),
      textoOGuion(f.sociedad),
      textoOGuion(f.docNum),
      f.docRelacionado ? `${f.docRelacionado} - OE` : "—",
      textoOGuion(f.tipoDocumento || f.condicion),
      formatFechaCorta(f.docDate),
      textoOGuion(f.cardName || f.cardCode),
      textoOGuion(f.ruta),
      textoOGuion(f.slpName),
      textoOGuion(f.whsCode),
      formatCurrency(f.docTotal),
    ]),
    foot: [
      [
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        `TOTAL (${formatNumber(datos.facturas.length)})`,
        formatCurrency(totalImporte),
      ],
    ],
    styles: {
      fontSize: 7.5,
      cellPadding: 1.6,
      valign: "middle",
    },
    headStyles: {
      fillColor: [40, 40, 40],
      textColor: 255,
      fontStyle: "bold",
      halign: "center",
      fontSize: 7.5,
    },
    footStyles: {
      fillColor: [240, 240, 240],
      textColor: 20,
      fontStyle: "bold",
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 22 },
      2: { cellWidth: 20, halign: "right" },
      3: { cellWidth: 26, halign: "right" },
      4: { cellWidth: 26 },
      5: { cellWidth: 20 },
      6: { cellWidth: "auto" },
      7: { cellWidth: 20 },
      8: { cellWidth: 28 },
      9: { cellWidth: 18 },
      10: { cellWidth: 26, halign: "right" },
    },
    margin: { left: marginX, right: marginX, bottom: 18 },
  });

  const lastTable = (doc as jsPDF & { lastAutoTable?: { finalY: number } })
    .lastAutoTable;
  let firmasY = (lastTable?.finalY ?? y) + 14;
  const firmaBoxH = 32;
  if (firmasY + firmaBoxH + 12 > pageH - 10) {
    doc.addPage();
    firmasY = 20;
  }

  const gap = 16;
  const boxW = (contentW - gap) / 2;
  const boxes = [
    { titulo: "Entrega", campos: ["Nombre:", "Firma:", "Fecha:"] },
    { titulo: "Recibe cobranza", campos: ["Nombre:", "Firma:", "Fecha:"] },
  ];
  boxes.forEach((box, i) => {
    const x = marginX + i * (boxW + gap);
    doc.setDrawColor(80);
    doc.rect(x, firmasY, boxW, firmaBoxH);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(box.titulo, x + boxW / 2, firmasY + 5, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    let lineY = firmasY + 13;
    for (const campo of box.campos) {
      doc.text(campo, x + 4, lineY);
      doc.line(x + 22, lineY + 0.4, x + boxW - 4, lineY + 0.4);
      lineY += 8;
    }
  });

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(90);
    doc.text(
      `Relación de Facturas Entregas a Cobranza · ${formatFechaHora(datos.fechaEmision)}`,
      marginX,
      pageH - 8,
    );
    doc.text(`Página ${i} de ${totalPages}`, pageW - marginX, pageH - 8, {
      align: "right",
    });
    doc.setTextColor(0);
  }

  const blobUrl = doc.output("bloburl");
  window.open(blobUrl, "_blank");
}
