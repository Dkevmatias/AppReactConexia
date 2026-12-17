import { api } from "./apiServices";

export interface DashboardData {
  Resumen: ResumenVentas;
  VentasPorVendedor: VentaPorVendedor[];
  VentasPorAlmacen: VentaPorAlmacen[];
  TopClientes: TopCliente[];
  TopProductos: TopProducto[];
  VentasDiarias: VentaDiaria[];
}

export interface ResumenVentasKpis {
  ventasNetas: number;
  ventasBrutas: number;
  totalDocumentos: number;
  clientesUnicos: number;
  ulkp: number;
  ticketPromedio: number;
}

export interface ResumenVentas extends ResumenVentasKpis {
  periodoAnterior?: ResumenVentasKpis;
}
export interface VentaPorMarca {
  marca: string;
  ulkp: number;
  pesos: number;
  porcentaje: number;
}

export type TipoMetricaCumplimiento = "ulkp" | "pesos";

export interface CumplimientoMetricaValores {
  objetivo: number;
  ventaReal: number;
  diferencia: number;
  cobertura: number;
}

export interface CumplimientoObjetivoFila {
  firmName: string;
  marca: string;
  slpName: string | null;
  nombreVendedor: string | null;
  ulkp: CumplimientoMetricaValores;
  pesos: CumplimientoMetricaValores;
}

/** Fila aplanada según la métrica activa (solo presentación). */
export type CumplimientoObjetivoFilaVista = Pick<
  CumplimientoObjetivoFila,
  "firmName" | "marca" | "slpName" | "nombreVendedor"
> &
  CumplimientoMetricaValores;

export interface CumplimientoObjetivosPorMarcaResponse {
  fechaInicio: string;
  fechaFin: string;
  agruparPorVendedor: boolean;
  filas: CumplimientoObjetivoFila[];
}

export interface VentaPorVendedorMarca {
  vendedor: string;
  marca: string;
  ulkp: number;
  pesos: number;
  porcentaje: number;
}

export interface VentaPorVendedor {
  SlpName: string;
  TotalVenta: number;
  Documentos: number;
  Clientes: number;
  Porcentaje: number;
}

export interface VentaPorAlmacen {
  whsCode: string;
  totalVenta: number;
  documentos: number;
  porcentaje: number;
}

export interface ResumenObjetivos {
  firmName: string;
  slpName: string;
  objetivoPesos: number;
  objetivoUlkp: number;
}

export interface TopCliente {
  cardCode: string;
  cardName: string;
  totalVenta: number;
  documentos: number;
}

export interface TopProducto {
  itemCode: string;
  dscription: string;
  cantidad: number;
  totalVenta: number;
}

export interface VentaDiaria {
  Fecha: string;
  TotalVenta: number;
  Documentos: number;
}

export interface VentaPorGrupo {
  ItmsGrpNam: string;
  TotalVenta: number;
  Porcentaje: number;
}

export interface VentaPorRuta {
  Ruta: string;
  TotalVenta: number;
  Clientes: number;
  Porcentaje: number;
}

/** Fila de GET /api/PorSurtirGlobal */
export interface PorSurtirGlobalItem {
  base: string;
  documento: string;
  fecha: string;
  folio: string;
  nombreCliente: string;
  codCliente: string;
  vendedor: string;
  almacen: string;
  sucursal: string;
  ruta: string;
  articulo: string;
  codigoProv: string;
  descripcion: string;
  marca: string;
  cantidadTotal: number;
  cantidadPdnte: number;
  existencia: number;
  ulkp: number;
  ulkpsPartPdte: number;
  importePartPdte: number;
  comentarios?: string;
}

/** Fila de GET /api/TransferStatus */
export interface TransferStatusItem {
  docEntry: number;
  docNum: number;
  docDate: string;
  lineNum: number;
  itemCode: string;
  dscription: string;
  origen: string;
  destino: string;
  solicitado: number;
  enviado: number;
  pendiente: number;
  status: string;
}

export type TipoDocumentoEfectividad = "Orden de Venta" | "Factura de Reserva";

export type SociedadEfectividad = "CODIALUB" | "CODIAL";

export interface EfectividadPrimeraEntregaGrupo {
  sociedad: string;
  tipoDocumento: string;
  whsCode: string;
  whsName: string | null;
  totalDocumentos: number;
  completasALaPrimera: number;
  otif: number;
  conDesviacion: number;
  pctCompletaALaPrimera: number;
  pctOtif: number;
}

export interface EfectividadPrimeraEntregaDetalle {
  sociedad: string;
  tipoDocumento: string;
  docEntryOrigen: number;
  folioOrigen: number;
  fechaDocumento: string | null;
  fechaCompromiso: string | null;
  fechaPrimeraEntrega: string | null;
  cardCode: string | null;
  cardName: string | null;
  slpCode: number | null;
  bplId: number | null;
  whsCode: string | null;
  whsName: string | null;
  totalSolicitado: number;
  totalEntregado: number;
  cantidadEntregas: number;
  esCompletaALaPrimera: number;
  esOtif: number;
}

export interface EfectividadPrimeraEntregaResult {
  fechaInicio: string;
  fechaFin: string;
  sociedad: string | null;
  almacen: string | null;
  kpis: EfectividadPrimeraEntregaGrupo[];
  totales: EfectividadPrimeraEntregaGrupo;
  detalle: EfectividadPrimeraEntregaDetalle[] | null;
}

export interface EfectividadPrimeraEntregaParams {
  fechaInicio: string;
  fechaFin: string;
  almacen?: string | null;
  tipoDocumento?: TipoDocumentoEfectividad | "" | null;
  sociedad?: SociedadEfectividad | "" | null;
  idEmpresa?: number | null;
  detalle?: boolean;
}

/** Fila de GET /api/ClientesChurn (VW_CLIENTESCHURN). */
export interface ClienteChurn {
  sociedad: string;
  cardCode: string;
  cardName: string;
  slpCode: number;
  uDiaVisita: string | null;
  diasSinComprar: number;
  comprasAnuales: number;
  ventaAnual: number;
  rScore: number;
  fScore: number;
  mScore: number;
  rfmCell: string;
  categoriaSegmento: string;
}

export interface ClientesChurnParams {
  sociedad?: SociedadEfectividad | "" | null;
  slpCode?: number | null;
  diaVisita?: string | string[] | null;
}

/** Fila KPI de GET /api/Reportes/CancelacionDocumentos */
export interface CancelacionDocumentosGrupo {
  sociedad: string;
  tipoDocumento: string;
  totalDocumentos: number;
  canceladosDirectos: number;
  canceladosPorNc: number;
  cancelados: number;
  pctCancelacion: number;
  pctCancelacionDirecta: number;
  pctCancelacionPorNc: number;
}

export interface CancelacionDocumentosDetalle {
  sociedad: string;
  tipoDocumento: string;
  docEntry: number;
  folio: number;
  fechaDocumento: string | null;
  fechaCompromiso: string | null;
  docStatus: string | null;
  canceled: string | null;
  cardCode: string | null;
  cardName: string | null;
  slpCode: number | null;
  bplId: number | null;
  docTotal: number;
  totalNc: number;
  esCanceladoDirecto: number;
  esCanceladoPorNc: number;
  esCancelado: number;
}

export interface CancelacionDocumentosResult {
  fechaInicio: string;
  fechaFin: string;
  sociedad: string | null;
  tipoDocumento: string | null;
  kpis: CancelacionDocumentosGrupo[];
  totales: CancelacionDocumentosGrupo;
  detalle: CancelacionDocumentosDetalle[] | null;
}

export interface CancelacionDocumentosParams {
  fechaInicio: string;
  fechaFin: string;
  tipoDocumento?: TipoDocumentoEfectividad | "" | null;
  sociedad?: SociedadEfectividad | "" | null;
  idEmpresa?: number | null;
  slpCode?: number | null;
  bplId?: number | null;
  detalle?: boolean;
}

/** Fila de GET /api/Reportes/ControlFacturas */
export interface ControlFacturaItem {
  sociedad: string;
  docNum: number;
  docDate: string;
  cardCode: string;
  cardName: string;
  ruta: string;
  slpName: string;
  docTotal: number;
  whsCode: string;
  condicion: string;
  docRelacionado: string;
}

export interface ControlFacturasResult {
  fechaInicio: string;
  fechaFin: string;
  sociedad: string | null;
  total: number;
  page: number;
  pageSize: number;
  facturas: ControlFacturaItem[];
}

export interface ControlFacturasParams {
  fechaInicio: string;
  fechaFin: string;
  sociedad?: SociedadEfectividad | "" | null;
  /** WhsCode enviado como query `almacen` (vacío = no filtrar en API). */
  almacen?: string | "" | null;
  whsCode?: string | "" | null;
  page?: number | null;
  pageSize?: number | null;
}

/** Fila de GET /api/ControlFacturas (SQL CRM) */
export interface ControlFacturaValidada extends ControlFacturaItem {
  idControl: number;
  tipoDocumento: string;
  fechaCreacion: string;
  validar: boolean;
}

/** Body de POST /api/ControlFacturas (lote) */
export interface ControlFacturaGuardar {
  docNum: number;
  docDate: string;
  sociedad: string;
  cardCode: string;
  cardName: string;
  ruta: string;
  slpName: string;
  docTotal: number;
  almacen: string;
  tipoDocumento: string;
  docRelacionado: string;
  idUsuarioCreacion: number;
  validar: boolean;
}

export interface ComparativoAnual {
  AnioActual: number;
  AnioAnterior: number;
  VentasAnioActual: number;
  VentasAnioAnterior: number;
  Crecimiento: number;
  PorcentajeCrecimiento: number;
  DetalleMensual: ComparativoMensual[];
}

export interface ComparativoMensual {
  Mes: number;
  MesNombre: string;
  AnioActual: number;
  AnioAnterior: number;
  Crecimiento: number;
}

/** Punto de GET /api/Reportes/TendenciaCompraCliente */
export interface TendenciaCompraSerieMensual {
  anio: number;
  mes: number;
  lineTotal: number;
  quantity: number;
  documentos: number;
}

/** Respuesta de GET /api/Reportes/TendenciaCompraCliente */
export interface TendenciaCompraCliente {
  cardCode: string;
  fechaInicio: string;
  fechaFin: string;
  ventaPeriodo: number;
  ventaPeriodoAnterior: number;
  variacionVsAnteriorPct: number;
  ventaMismoPeriodoAnioAnterior: number;
  variacionVsAnioAnteriorPct: number;
  ticketPromedio: number;
  documentos: number;
  pendienteMensual: number;
  etiqueta: string;
  serieMensual: TendenciaCompraSerieMensual[];
}

export interface Vendedor {
  idUsuario: number;
  nombre: string;
  username: string;
  /** Código SAP del vendedor (ej. VTX01); usar para reportes y objetivos */
  slpName?: string;
  email: string;
  idRol: number;
  idPersona: number;
  cardCode: string;
}

export interface Vendedores {
  idVendedor: number;
  nombre: string;
  slpName: string;
  /** SlpCode SAP Codialub. */
  salesPersonCode: number;
  /** SlpCode SAP Codial. */
  salesPersonCode2: number;
  idUsuarioPrizma: number;
  idUsuarioPrizma2: number;
  idEmpresa: number;
  idSucursal: number;
  activo: boolean;
}

export interface Marca {
  idMarca: number;
  firmName: string;
  firmCode: number;
  discountLimit: number;
  idEmpresa: number;
}

/** Fecha local `YYYY-MM-DD` (evita el desfase UTC de `toISOString`). */
const formatDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

function pickNumber(
  o: Record<string, unknown>,
  ...keys: string[]
): number | undefined {
  for (const key of keys) {
    const v = o[key];
    if (typeof v === "number" && !Number.isNaN(v)) return v;
    if (typeof v === "string" && v.trim()) {
      const parsed = Number(v);
      if (!Number.isNaN(parsed)) return parsed;
    }
  }
  return undefined;
}

function pickString(
  o: Record<string, unknown>,
  ...keys: string[]
): string | undefined {
  const byLower = new Map(
    Object.keys(o).map((k) => [k.toLowerCase(), o[k]] as const),
  );
  for (const key of keys) {
    const v = o[key] ?? byLower.get(key.toLowerCase());
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
    if (typeof v === "bigint") return String(v);
  }
  return undefined;
}

function normalizeVendedor(raw: unknown): Vendedor {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const username =
    pickString(o, "username", "Username", "userName", "UserName") ?? "";
  const slpName =
    pickString(o, "slpName", "SlpName", "slPName", "slpCode", "SlpCode") ??
    username;

  return {
    idUsuario: pickNumber(o, "idUsuario", "IdUsuario") ?? 0,
    nombre: pickString(o, "nombre", "Nombre") ?? "",
    username,
    slpName: slpName || undefined,
    email: pickString(o, "email", "Email") ?? "",
    idRol: pickNumber(o, "idRol", "IdRol") ?? 0,
    idPersona: pickNumber(o, "idPersona", "IdPersona") ?? 0,
    cardCode: pickString(o, "cardCode", "CardCode") ?? "",
  };
}

function toUnknownArray(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (!raw || typeof raw !== "object") return [];
  const o = raw as Record<string, unknown>;
  for (const key of [
    "data",
    "Data",
    "items",
    "Items",
    "result",
    "Result",
    "value",
    "Value",
    "$values",
    "lista",
    "Lista",
    "vendedores",
    "Vendedores",
    "usuarios",
    "Usuarios",
  ]) {
    const v = o[key];
    if (Array.isArray(v)) return v;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const nested = toUnknownArray(v);
      if (nested.length > 0) return nested;
    }
  }
  return [];
}

function normalizeVendedoresArray(raw: unknown): Vendedor[] {
  return toUnknownArray(raw)
    .map(normalizeVendedor)
    .filter((v) => v.idUsuario > 0);
}

function pickActivo(o: Record<string, unknown>): boolean {
  const v = o.activo ?? o.Activo;
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    if (["false", "0", "no", "n", "inactivo"].includes(s)) return false;
    if (["true", "1", "si", "sí", "yes", "s", "activo"].includes(s)) {
      return true;
    }
  }
  return true;
}

function normalizeVendedorPrizma(raw: unknown): Vendedores {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  return {
    idVendedor: pickNumber(o, "idVendedor", "IdVendedor") ?? 0,
    nombre: pickString(o, "nombre", "Nombre") ?? "",
    slpName: pickString(o, "slpName", "SlpName", "slPName") ?? "",
    salesPersonCode:
      pickNumber(
        o,
        "salesPersonCode",
        "SalesPersonCode",
        "slpCode",
        "SlpCode",
        "salesPersonCode1",
        "SalesPersonCode1",
      ) ?? 0,
    salesPersonCode2:
      pickNumber(
        o,
        "salesPersonCode2",
        "SalesPersonCode2",
        "slpCode2",
        "SlpCode2",
      ) ?? 0,
    idUsuarioPrizma: pickNumber(o, "idUsuarioPrizma", "IdUsuarioPrizma") ?? 0,
    idUsuarioPrizma2:
      pickNumber(o, "idUsuarioPrizma2", "IdUsuarioPrizma2") ?? 0,
    idEmpresa: pickNumber(o, "idEmpresa", "IdEmpresa") ?? 0,
    idSucursal: pickNumber(o, "idSucursal", "IdSucursal") ?? 0,
    activo: pickActivo(o),
  };
}

function unwrapObjectPayload(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  for (const key of ["data", "Data", "result", "Result", "value", "Value"]) {
    const nested = o[key];
    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
      return nested as Record<string, unknown>;
    }
  }
  return o;
}

function normalizeTendenciaSerieMensual(
  raw: unknown,
): TendenciaCompraSerieMensual | null {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const anio = pickNumber(o, "anio", "Anio", "año", "Año") ?? 0;
  const mes = pickNumber(o, "mes", "Mes") ?? 0;
  if (anio <= 0 && mes <= 0) return null;
  return {
    anio,
    mes,
    lineTotal: pickNumber(o, "lineTotal", "LineTotal") ?? 0,
    quantity:
      pickNumber(o, "quantity", "Quantity", "cantidad", "Cantidad") ?? 0,
    documentos: pickNumber(o, "documentos", "Documentos") ?? 0,
  };
}

function normalizeTendenciaCompraCliente(
  raw: unknown,
): TendenciaCompraCliente | null {
  const o = unwrapObjectPayload(raw);
  if (!o) return null;
  const cardCode = pickString(o, "cardCode", "CardCode") ?? "";
  const serieRaw = o.serieMensual ?? o.SerieMensual ?? o.serie ?? o.Serie ?? [];
  const serieMensual = (Array.isArray(serieRaw) ? serieRaw : [])
    .map(normalizeTendenciaSerieMensual)
    .filter((r): r is TendenciaCompraSerieMensual => r !== null);
  return {
    cardCode,
    fechaInicio: pickString(o, "fechaInicio", "FechaInicio") ?? "",
    fechaFin: pickString(o, "fechaFin", "FechaFin") ?? "",
    ventaPeriodo: pickNumber(o, "ventaPeriodo", "VentaPeriodo") ?? 0,
    ventaPeriodoAnterior:
      pickNumber(o, "ventaPeriodoAnterior", "VentaPeriodoAnterior") ?? 0,
    variacionVsAnteriorPct:
      pickNumber(o, "variacionVsAnteriorPct", "VariacionVsAnteriorPct") ?? 0,
    ventaMismoPeriodoAnioAnterior:
      pickNumber(
        o,
        "ventaMismoPeriodoAnioAnterior",
        "VentaMismoPeriodoAnioAnterior",
      ) ?? 0,
    variacionVsAnioAnteriorPct:
      pickNumber(
        o,
        "variacionVsAnioAnteriorPct",
        "VariacionVsAnioAnteriorPct",
      ) ?? 0,
    ticketPromedio: pickNumber(o, "ticketPromedio", "TicketPromedio") ?? 0,
    documentos: pickNumber(o, "documentos", "Documentos") ?? 0,
    pendienteMensual:
      pickNumber(o, "pendienteMensual", "PendienteMensual") ?? 0,
    etiqueta: pickString(o, "etiqueta", "Etiqueta") ?? "",
    serieMensual,
  };
}

function unwrapVendedorPayload(data: unknown): unknown {
  if (data == null || typeof data !== "object" || Array.isArray(data)) {
    return data;
  }
  const o = data as Record<string, unknown>;
  for (const key of ["data", "Data", "result", "Result", "value", "Value"]) {
    const nested = o[key];
    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
      return nested;
    }
  }
  return data;
}

async function fetchVendedorPorSlpName(
  slpName: string,
): Promise<Vendedores | null> {
  const clave = slpName.trim();
  if (!clave) return null;
  const response = await api.get<unknown>(
    `/api/Vendedores/slpname/${encodeURIComponent(clave)}`,
  );
  if (response.status < 200 || response.status >= 300) return null;
  const data = unwrapVendedorPayload(response.data);
  if (data == null || typeof data !== "object") return null;
  const vendedor = normalizeVendedorPrizma(data);
  return vendedor.idVendedor > 0 || vendedor.slpName ? vendedor : null;
}

function normalizeVendedoresPrizmaArray(raw: unknown): Vendedores[] {
  return toUnknownArray(raw)
    .map(normalizeVendedorPrizma)
    .filter((v) => v.idVendedor > 0)
    .sort((a, b) =>
      a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }),
    );
}

function normalizePorSurtirGlobalItem(
  raw: unknown,
): PorSurtirGlobalItem | null {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const folio = pickString(o, "folio", "Folio") ?? "";
  const articulo = pickString(o, "articulo", "Articulo") ?? "";
  if (!folio && !articulo) return null;

  return {
    base: pickString(o, "base", "Base") ?? "",
    documento: pickString(o, "documento", "Documento") ?? "",
    fecha: pickString(o, "fecha", "Fecha") ?? "",
    folio,
    nombreCliente: pickString(o, "nombreCliente", "NombreCliente") ?? "",
    codCliente: pickString(o, "codCliente", "CodCliente") ?? "",
    vendedor: pickString(o, "vendedor", "Vendedor") ?? "",
    almacen: pickString(o, "almacen", "Almacen") ?? "",
    sucursal: pickString(o, "sucursal", "Sucursal") ?? "",
    ruta: pickString(o, "ruta", "Ruta") ?? "",
    articulo,
    codigoProv: pickString(o, "codigoProv", "CodigoProv") ?? "",
    descripcion: pickString(o, "descripcion", "Descripcion") ?? "",
    marca: pickString(o, "marca", "Marca") ?? "",
    cantidadTotal: pickNumber(o, "cantidadTotal", "CantidadTotal") ?? 0,
    cantidadPdnte: pickNumber(o, "cantidadPdnte", "CantidadPdnte") ?? 0,
    existencia: pickNumber(o, "existencia", "Existencia") ?? 0,
    ulkp: pickNumber(o, "ulkp", "Ulkp", "ULKP") ?? 0,
    ulkpsPartPdte: pickNumber(o, "ulkpsPartPdte", "UlkpsPartPdte") ?? 0,
    importePartPdte: pickNumber(o, "importePartPdte", "ImportePartPdte") ?? 0,
    comentarios: pickString(o, "comentarios", "Comentarios") ?? undefined,
  };
}

function unwrapList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (!raw || typeof raw !== "object") return [];
  const o = raw as Record<string, unknown>;
  for (const key of [
    "data",
    "Data",
    "items",
    "Items",
    "resultado",
    "Resultado",
  ]) {
    const v = o[key];
    if (Array.isArray(v)) return v;
  }
  return [];
}

function normalizePorSurtirGlobalList(raw: unknown): PorSurtirGlobalItem[] {
  return unwrapList(raw)
    .map(normalizePorSurtirGlobalItem)
    .filter((r): r is PorSurtirGlobalItem => r !== null);
}

function normalizeTransferStatusItem(raw: unknown): TransferStatusItem | null {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const docNum = pickNumber(o, "docNum", "DocNum");
  const itemCode = pickString(o, "itemCode", "ItemCode") ?? "";
  if (docNum == null && !itemCode) return null;

  return {
    docEntry: pickNumber(o, "docEntry", "DocEntry") ?? 0,
    docNum: docNum ?? 0,
    docDate: pickString(o, "docDate", "DocDate") ?? "",
    lineNum: pickNumber(o, "lineNum", "LineNum") ?? 0,
    itemCode,
    dscription: pickString(o, "dscription", "Dscription", "descripcion") ?? "",
    origen: pickString(o, "origen", "Origen") ?? "",
    destino: pickString(o, "destino", "Destino") ?? "",
    solicitado: pickNumber(o, "solicitado", "Solicitado") ?? 0,
    enviado: pickNumber(o, "enviado", "Enviado") ?? 0,
    pendiente: pickNumber(o, "pendiente", "Pendiente") ?? 0,
    status: pickString(o, "status", "Status", "estatus", "Estatus") ?? "",
  };
}

function normalizeTransferStatusList(raw: unknown): TransferStatusItem[] {
  const list = Array.isArray(raw)
    ? raw
    : raw &&
        typeof raw === "object" &&
        Array.isArray((raw as { data?: unknown }).data)
      ? (raw as { data: unknown[] }).data
      : [];
  return list
    .map(normalizeTransferStatusItem)
    .filter((r): r is TransferStatusItem => r !== null);
}

function fechaApiEfectividad(value?: string | null): string {
  const t = (value ?? "").trim();
  const m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}/${m[2]}/${m[3]}`;
  return t;
}

function normalizeEfectividadGrupo(
  raw: unknown,
): EfectividadPrimeraEntregaGrupo | null {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const tipoDocumento = pickString(o, "tipoDocumento", "TipoDocumento") ?? "";
  const totalDocumentos =
    pickNumber(o, "totalDocumentos", "TotalDocumentos") ?? 0;
  if (
    !tipoDocumento &&
    totalDocumentos <= 0 &&
    !pickString(o, "whsCode", "WhsCode")
  ) {
    return null;
  }
  return {
    sociedad: pickString(o, "sociedad", "Sociedad") ?? "",
    tipoDocumento,
    whsCode: pickString(o, "whsCode", "WhsCode") ?? "",
    whsName: pickString(o, "whsName", "WhsName") ?? null,
    totalDocumentos,
    completasALaPrimera:
      pickNumber(o, "completasALaPrimera", "CompletasALaPrimera") ?? 0,
    otif: pickNumber(o, "otif", "Otif") ?? 0,
    conDesviacion: pickNumber(o, "conDesviacion", "ConDesviacion") ?? 0,
    pctCompletaALaPrimera:
      pickNumber(o, "pctCompletaALaPrimera", "PctCompletaALaPrimera") ?? 0,
    pctOtif: pickNumber(o, "pctOtif", "PctOtif") ?? 0,
  };
}

function normalizeEfectividadDetalle(
  raw: unknown,
): EfectividadPrimeraEntregaDetalle | null {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const folioOrigen = pickNumber(o, "folioOrigen", "FolioOrigen") ?? 0;
  const docEntryOrigen = pickNumber(o, "docEntryOrigen", "DocEntryOrigen") ?? 0;
  if (folioOrigen <= 0 && docEntryOrigen <= 0) return null;
  return {
    sociedad: pickString(o, "sociedad", "Sociedad") ?? "",
    tipoDocumento: pickString(o, "tipoDocumento", "TipoDocumento") ?? "",
    docEntryOrigen,
    folioOrigen,
    fechaDocumento: pickString(o, "fechaDocumento", "FechaDocumento") ?? null,
    fechaCompromiso:
      pickString(o, "fechaCompromiso", "FechaCompromiso") ?? null,
    fechaPrimeraEntrega:
      pickString(o, "fechaPrimeraEntrega", "FechaPrimeraEntrega") ?? null,
    cardCode: pickString(o, "cardCode", "CardCode") ?? null,
    cardName: pickString(o, "cardName", "CardName") ?? null,
    slpCode: pickNumber(o, "slpCode", "SlpCode") ?? null,
    bplId: pickNumber(o, "bplId", "BplId") ?? null,
    whsCode: pickString(o, "whsCode", "WhsCode") ?? null,
    whsName: pickString(o, "whsName", "WhsName") ?? null,
    totalSolicitado: pickNumber(o, "totalSolicitado", "TotalSolicitado") ?? 0,
    totalEntregado: pickNumber(o, "totalEntregado", "TotalEntregado") ?? 0,
    cantidadEntregas:
      pickNumber(o, "cantidadEntregas", "CantidadEntregas") ?? 0,
    esCompletaALaPrimera:
      pickNumber(o, "esCompletaALaPrimera", "EsCompletaALaPrimera") ?? 0,
    esOtif: pickNumber(o, "esOtif", "EsOtif") ?? 0,
  };
}

function grupoEfectividadVacio(): EfectividadPrimeraEntregaGrupo {
  return {
    sociedad: "",
    tipoDocumento: "Todos",
    whsCode: "",
    whsName: null,
    totalDocumentos: 0,
    completasALaPrimera: 0,
    otif: 0,
    conDesviacion: 0,
    pctCompletaALaPrimera: 0,
    pctOtif: 0,
  };
}

function normalizeEfectividadResult(
  raw: unknown,
): EfectividadPrimeraEntregaResult {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const kpisRaw = o.kpis ?? o.Kpis;
  const kpis = (Array.isArray(kpisRaw) ? kpisRaw : [])
    .map(normalizeEfectividadGrupo)
    .filter((r): r is EfectividadPrimeraEntregaGrupo => r != null);
  const totales =
    normalizeEfectividadGrupo(o.totales ?? o.Totales) ??
    grupoEfectividadVacio();
  const detalleRaw = o.detalle ?? o.Detalle;
  const detalle = Array.isArray(detalleRaw)
    ? detalleRaw
        .map(normalizeEfectividadDetalle)
        .filter((r): r is EfectividadPrimeraEntregaDetalle => r != null)
    : null;
  return {
    fechaInicio: pickString(o, "fechaInicio", "FechaInicio") ?? "",
    fechaFin: pickString(o, "fechaFin", "FechaFin") ?? "",
    sociedad: pickString(o, "sociedad", "Sociedad") ?? null,
    almacen: pickString(o, "almacen", "Almacen") ?? null,
    kpis,
    totales,
    detalle,
  };
}

function normalizeClienteChurn(raw: unknown): ClienteChurn | null {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const cardCode = pickString(o, "cardCode", "CardCode") ?? "";
  const cardName = pickString(o, "cardName", "CardName") ?? "";
  if (!cardCode && !cardName) return null;
  return {
    sociedad: pickString(o, "sociedad", "Sociedad") ?? "",
    cardCode,
    cardName,
    slpCode: pickNumber(o, "slpCode", "SlpCode") ?? 0,
    uDiaVisita:
      pickString(o, "uDiaVisita", "UDiaVisita", "u_DiaVisita", "U_DiaVisita") ??
      null,
    diasSinComprar: pickNumber(o, "diasSinComprar", "DiasSinComprar") ?? 0,
    comprasAnuales: pickNumber(o, "comprasAnuales", "ComprasAnuales") ?? 0,
    ventaAnual: pickNumber(o, "ventaAnual", "VentaAnual") ?? 0,
    rScore: pickNumber(o, "rScore", "RScore", "r_Score", "R_Score") ?? 0,
    fScore: pickNumber(o, "fScore", "FScore", "f_Score", "F_Score") ?? 0,
    mScore: pickNumber(o, "mScore", "MScore", "m_Score", "M_Score") ?? 0,
    rfmCell: pickString(o, "rfmCell", "RfmCell", "rfm_Cell", "RFM_Cell") ?? "",
    categoriaSegmento:
      pickString(o, "categoriaSegmento", "CategoriaSegmento") ?? "",
  };
}

function normalizeClientesChurnList(raw: unknown): ClienteChurn[] {
  const lista = unwrapList(raw);
  if (lista.length > 0) {
    return lista
      .map(normalizeClienteChurn)
      .filter((r): r is ClienteChurn => r != null);
  }
  const uno = normalizeClienteChurn(raw);
  return uno ? [uno] : [];
}

function normalizeCancelacionGrupo(
  raw: unknown,
): CancelacionDocumentosGrupo | null {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const tipoDocumento = pickString(o, "tipoDocumento", "TipoDocumento") ?? "";
  const totalDocumentos =
    pickNumber(o, "totalDocumentos", "TotalDocumentos") ?? 0;
  if (!tipoDocumento && totalDocumentos <= 0) return null;
  return {
    sociedad: pickString(o, "sociedad", "Sociedad") ?? "",
    tipoDocumento,
    totalDocumentos,
    canceladosDirectos:
      pickNumber(o, "canceladosDirectos", "CanceladosDirectos") ?? 0,
    canceladosPorNc: pickNumber(o, "canceladosPorNc", "CanceladosPorNc") ?? 0,
    cancelados: pickNumber(o, "cancelados", "Cancelados") ?? 0,
    pctCancelacion: pickNumber(o, "pctCancelacion", "PctCancelacion") ?? 0,
    pctCancelacionDirecta:
      pickNumber(o, "pctCancelacionDirecta", "PctCancelacionDirecta") ?? 0,
    pctCancelacionPorNc:
      pickNumber(o, "pctCancelacionPorNc", "PctCancelacionPorNc") ?? 0,
  };
}

function normalizeCancelacionDetalle(
  raw: unknown,
): CancelacionDocumentosDetalle | null {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const folio = pickNumber(o, "folio", "Folio") ?? 0;
  const docEntry = pickNumber(o, "docEntry", "DocEntry") ?? 0;
  if (folio <= 0 && docEntry <= 0) return null;
  return {
    sociedad: pickString(o, "sociedad", "Sociedad") ?? "",
    tipoDocumento: pickString(o, "tipoDocumento", "TipoDocumento") ?? "",
    docEntry,
    folio,
    fechaDocumento: pickString(o, "fechaDocumento", "FechaDocumento") ?? null,
    fechaCompromiso:
      pickString(o, "fechaCompromiso", "FechaCompromiso") ?? null,
    docStatus: pickString(o, "docStatus", "DocStatus") ?? null,
    canceled: pickString(o, "canceled", "Canceled") ?? null,
    cardCode: pickString(o, "cardCode", "CardCode") ?? null,
    cardName: pickString(o, "cardName", "CardName") ?? null,
    slpCode: pickNumber(o, "slpCode", "SlpCode") ?? null,
    bplId: pickNumber(o, "bplId", "BplId") ?? null,
    docTotal: pickNumber(o, "docTotal", "DocTotal") ?? 0,
    totalNc: pickNumber(o, "totalNc", "TotalNc") ?? 0,
    esCanceladoDirecto:
      pickNumber(o, "esCanceladoDirecto", "EsCanceladoDirecto") ?? 0,
    esCanceladoPorNc:
      pickNumber(o, "esCanceladoPorNc", "EsCanceladoPorNc") ?? 0,
    esCancelado: pickNumber(o, "esCancelado", "EsCancelado") ?? 0,
  };
}

function grupoCancelacionVacio(): CancelacionDocumentosGrupo {
  return {
    sociedad: "",
    tipoDocumento: "Todos",
    totalDocumentos: 0,
    canceladosDirectos: 0,
    canceladosPorNc: 0,
    cancelados: 0,
    pctCancelacion: 0,
    pctCancelacionDirecta: 0,
    pctCancelacionPorNc: 0,
  };
}

function normalizeCancelacionResult(raw: unknown): CancelacionDocumentosResult {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const kpisRaw = o.kpis ?? o.Kpis;
  const kpis = (Array.isArray(kpisRaw) ? kpisRaw : [])
    .map(normalizeCancelacionGrupo)
    .filter((r): r is CancelacionDocumentosGrupo => r != null);
  const totales =
    normalizeCancelacionGrupo(o.totales ?? o.Totales) ??
    grupoCancelacionVacio();
  const detalleRaw = o.detalle ?? o.Detalle;
  const detalle = Array.isArray(detalleRaw)
    ? detalleRaw
        .map(normalizeCancelacionDetalle)
        .filter((r): r is CancelacionDocumentosDetalle => r != null)
    : null;
  return {
    fechaInicio: pickString(o, "fechaInicio", "FechaInicio") ?? "",
    fechaFin: pickString(o, "fechaFin", "FechaFin") ?? "",
    sociedad: pickString(o, "sociedad", "Sociedad") ?? null,
    tipoDocumento: pickString(o, "tipoDocumento", "TipoDocumento") ?? null,
    kpis,
    totales,
    detalle,
  };
}

function normalizeControlFacturaItem(raw: unknown): ControlFacturaItem | null {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const docNum = pickNumber(o, "docNum", "DocNum");
  const cardCode = pickString(o, "cardCode", "CardCode") ?? "";
  if (docNum == null && !cardCode) return null;
  return {
    sociedad: pickString(o, "sociedad", "Sociedad") ?? "",
    docNum: docNum ?? 0,
    docDate: pickString(o, "docDate", "DocDate") ?? "",
    cardCode,
    cardName: pickString(o, "cardName", "CardName") ?? "",
    ruta: pickString(o, "ruta", "Ruta") ?? "",
    slpName: pickString(o, "slpName", "SlpName") ?? "",
    docTotal: pickNumber(o, "docTotal", "DocTotal") ?? 0,
    whsCode: pickString(o, "whsCode", "WhsCode") ?? "",
    condicion: pickString(o, "condicion", "Condicion") ?? "",
    docRelacionado: pickString(o, "docRelacionado", "DocRelacionado") ?? "",
  };
}

function normalizeControlFacturaValidada(
  raw: unknown,
): ControlFacturaValidada | null {
  const item = normalizeControlFacturaItem(raw);
  if (!item) return null;
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const almacen =
    pickString(o, "almacen", "Almacen", "whsCode", "WhsCode") ?? item.whsCode;
  const tipoDocumento =
    pickString(o, "tipoDocumento", "TipoDocumento", "condicion", "Condicion") ??
    item.condicion;
  const docRelacionado =
    pickString(o, "docRelacionado", "DocRelacionado") ?? item.docRelacionado;
  return {
    ...item,
    whsCode: almacen,
    condicion: tipoDocumento,
    docRelacionado,
    tipoDocumento,
    idControl: pickNumber(o, "idControl", "IdControl") ?? 0,
    fechaCreacion:
      pickString(o, "fechaCreacion", "FechaCreacion") ?? item.docDate,
    validar: o.validar === true || o.Validar === true,
  };
}

function normalizeControlFacturasValidadas(
  raw: unknown,
): ControlFacturaValidada[] {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const listRaw =
    (Array.isArray(raw) ? raw : null) ??
    o.facturas ??
    o.Facturas ??
    o.data ??
    o.Data ??
    [];
  return (Array.isArray(listRaw) ? listRaw : [])
    .map(normalizeControlFacturaValidada)
    .filter((r): r is ControlFacturaValidada => r != null);
}

function normalizeControlFacturasResult(raw: unknown): ControlFacturasResult {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const listRaw =
    o.facturas ??
    o.Facturas ??
    o.data ??
    o.Data ??
    (Array.isArray(raw) ? raw : []);
  const facturas = (Array.isArray(listRaw) ? listRaw : [])
    .map(normalizeControlFacturaItem)
    .filter((r): r is ControlFacturaItem => r != null);
  const total = pickNumber(o, "total", "Total") ?? facturas.length;
  return {
    fechaInicio: pickString(o, "fechaInicio", "FechaInicio") ?? "",
    fechaFin: pickString(o, "fechaFin", "FechaFin") ?? "",
    sociedad: pickString(o, "sociedad", "Sociedad") ?? null,
    total,
    page: pickNumber(o, "page", "Page") ?? 1,
    pageSize: pickNumber(o, "pageSize", "PageSize") ?? facturas.length,
    facturas,
  };
}

/** Tope de HanaQueryLimits.MaxPageSize en el API. */
const CONTROL_FACTURAS_HANA_PAGE_SIZE = 500;
const CONTROL_FACTURAS_MAX_PAGES = 40;

function buildControlFacturasQuery(opts: ControlFacturasParams): URLSearchParams {
  const params = new URLSearchParams();
  const inicio = (opts.fechaInicio ?? "").trim();
  const fin = (opts.fechaFin ?? "").trim();
  if (inicio) params.set("fechaInicio", inicio);
  if (fin) params.set("fechaFin", fin);
  const sociedad = opts.sociedad?.trim() ?? "";
  if (sociedad) params.set("sociedad", sociedad);
  const almacen = (opts.almacen ?? opts.whsCode ?? "").trim();
  if (almacen) params.set("almacen", almacen);
  if (opts.page != null && opts.page > 0) params.set("page", String(opts.page));
  if (opts.pageSize != null && opts.pageSize > 0) {
    params.set("pageSize", String(opts.pageSize));
  }
  return params;
}

const appendFechas = (
  params: URLSearchParams,
  fechaInicio?: string,
  fechaFin?: string,
) => {
  if (fechaInicio) params.append("fechaInicio", fechaInicio);
  if (fechaFin) params.append("fechaFin", fechaFin);
};

function fechaIsoDia(value?: string | null): string {
  const m = (value ?? "").trim().match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : "";
}

function payloadErrorTendencia(data: unknown): string | null {
  const o = unwrapObjectPayload(data);
  if (!o) {
    if (typeof data === "string" && /error al obtener tendencia/i.test(data)) {
      return data.trim();
    }
    return null;
  }
  const ok = o.success ?? o.isSuccess ?? o.ok ?? o.exito ?? o.Exito;
  const mensaje = mensajeErrorReporte(o, "");
  const tieneDatos =
    Boolean(pickString(o, "cardCode", "CardCode")) ||
    o.serieMensual != null ||
    o.SerieMensual != null ||
    o.ventaPeriodo != null ||
    o.VentaPeriodo != null;
  if (
    ok === false ||
    (mensaje && /error al obtener tendencia/i.test(mensaje))
  ) {
    return mensaje || "Error al obtener tendencia de compra del cliente.";
  }
  if (!tieneDatos && mensaje && /error/i.test(mensaje)) return mensaje;
  return null;
}

function flattenValidationErrors(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const errors = (data as { errors?: unknown }).errors;
  if (!errors || typeof errors !== "object") return null;
  const parts: string[] = [];
  for (const val of Object.values(errors as Record<string, unknown>)) {
    if (Array.isArray(val)) {
      for (const item of val) {
        if (typeof item === "string" && item.trim()) parts.push(item.trim());
      }
    } else if (typeof val === "string" && val.trim()) {
      parts.push(val.trim());
    }
  }
  return parts.length ? parts.join(" ") : null;
}

function mensajeErrorReporte(data: unknown, fallback: string): string {
  const validation = flattenValidationErrors(data);
  if (validation) return validation.slice(0, 400);

  if (typeof data === "string" && data.trim()) {
    const texto = data.trim();
    if (texto.startsWith("<")) return fallback;
    return texto.slice(0, 400);
  }
  if (!data || typeof data !== "object") return fallback;
  const o = data as Record<string, unknown>;
  for (const key of [
    "detalle",
    "Detalle",
    "detail",
    "Detail",
    "mensaje",
    "Mensaje",
    "message",
    "Message",
    "exceptionMessage",
    "ExceptionMessage",
    "title",
    "Title",
  ]) {
    const v = o[key];
    if (typeof v === "string" && v.trim() && !v.trim().startsWith("<")) {
      return v.trim().slice(0, 400);
    }
  }
  return fallback;
}

export const getReportesService = {
  getDashboard: async (fechaInicio?: string, fechaFin?: string) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    const response = await api.get<DashboardData>(
      `/api/Reportes/DashboardHana?${params}`,
    );
    return response.data;
  },

  getResumenVentas: async (fechaInicio?: string, fechaFin?: string) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    const response = await api.get<ResumenVentas>(
      `/api/Reportes/ResumenVentas?${params}`,
    );
    return response.data;
  },
  getResumenObjetivos: async (
    fechaInicio?: string,
    fechaFin?: string,
    año?: number,
    mes?: number,
    slpName?: string,
    agruparPorVendedor?: boolean,
  ) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    if (año) params.append("año", String(año));
    if (mes) params.append("mes", String(mes));
    if (slpName) params.append("slpName", slpName);
    if (agruparPorVendedor !== undefined) {
      params.append("agruparPorVendedor", String(agruparPorVendedor));
    }
    const response = await api.get<ResumenObjetivos[]>(
      `/api/ObjetivoVendedor/GetObjetivosporPeriodo?${params}`,
    );
    console.log("ResumenObjetivosData:", response.data);
    return response.data;
  },

  getVentasPorVendedor: async (fechaInicio?: string, fechaFin?: string) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    const response = await api.get<VentaPorVendedor[]>(
      `/api/Reportes/VentasPorVendedorHana?${params}`,
    );
    return response.data;
  },

  getVentasPorAlmacen: async (fechaInicio?: string, fechaFin?: string) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    const response = await api.get<VentaPorAlmacen[]>(
      `/api/Reportes/VentasPorAlmacenHana?${params}`,
    );
    return response.data;
  },

  getVentasPorMarca: async (
    fechaInicio?: string,
    fechaFin?: string,
    username?: string,
    firmName?: string | null,
  ) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    if (username) params.append("username", username);
    if (firmName != null) params.append("firmName", firmName);
    const response = await api.get<VentaPorMarca[]>(
      `/api/Reportes/VentasPorMarca?${params}`,
    );
    return response.data;
  },

  getCumplimientoObjetivosPorMarca: async (
    fechaInicio?: string,
    fechaFin?: string,
    options?: {
      slpName?: string;
      /** Alias de slpName (valor del filtro de vendedor) */
      username?: string;
      firmName?: string;
      agruparPorVendedor?: boolean;
    },
  ) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    const slpName = options?.slpName ?? options?.username;
    if (slpName) params.append("slpName", slpName);
    if (options?.firmName) params.append("firmName", options.firmName);
    params.append(
      "agruparPorVendedor",
      String(options?.agruparPorVendedor ?? false),
    );
    const response = await api.get<CumplimientoObjetivosPorMarcaResponse>(
      `/api/Reportes/CumplimientoObjetivosPorMarca?${params}`,
    );
    return response.data;
  },

  getVentasPorVendedorMarca: async (
    fechaInicio?: string,
    fechaFin?: string,
    username?: string,
    firmName?: string | null,
  ) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    if (username) params.append("username", username);
    if (firmName != null) params.append("firmName", firmName);
    const response = await api.get<VentaPorVendedorMarca[]>(
      `/api/Reportes/VentasPorVendedorMarca?${params}`,
    );
    return response.data;
  },

  getTopClientes: async (top = 10, fechaInicio?: string, fechaFin?: string) => {
    const params = new URLSearchParams();
    params.append("top", String(top));
    appendFechas(params, fechaInicio, fechaFin);
    const response = await api.get<TopCliente[]>(
      `/api/Reportes/TopClientes?${params}`,
    );
    return response.data;
  },

  getTopClientesVendedor: async (
    top = 10,
    fechaInicio?: string,
    fechaFin?: string,
    username?: string,
    firmName?: string | null,
  ) => {
    const params = new URLSearchParams();
    params.append("top", String(top));
    appendFechas(params, fechaInicio, fechaFin);
    if (username) params.append("username", username);
    if (firmName != null) params.append("firmName", firmName);
    const response = await api.get<TopCliente[]>(
      `/api/Reportes/TopClientesVendedor?${params}`,
    );
    return response.data;
  },

  getTopProductos: async (
    top = 10,
    fechaInicio?: string,
    fechaFin?: string,
  ) => {
    const params = new URLSearchParams();
    params.append("top", String(top));
    appendFechas(params, fechaInicio, fechaFin);
    const response = await api.get<TopProducto[]>(
      `/api/Reportes/TopProductos?${params}`,
    );
    return response.data;
  },

  getVentasDiarias: async (fechaInicio?: string, fechaFin?: string) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    const response = await api.get<VentaDiaria[]>(
      `/api/Reportes/VentasDiarias?${params}`,
    );
    return response.data;
  },

  getVentasPorGrupo: async (fechaInicio?: string, fechaFin?: string) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    const response = await api.get<VentaPorGrupo[]>(
      `/api/Reportes/VentasPorGrupo?${params}`,
    );
    return response.data;
  },

  getVentasPorRuta: async (fechaInicio?: string, fechaFin?: string) => {
    const params = new URLSearchParams();
    appendFechas(params, fechaInicio, fechaFin);
    const response = await api.get<VentaPorRuta[]>(
      `/api/Reportes/VentasPorRuta?${params}`,
    );
    return response.data;
  },

  getComparativoAnual: async (anio?: number) => {
    const params = anio ? `?anio=${anio}` : "";
    const response = await api.get<ComparativoAnual>(
      `/api/Reportes/ComparativoAnualHana${params}`,
    );
    return response.data;
  },

  /** Rango KPI: primer día del mes en curso → hoy. */
  getFechasDefault: () => {
    const fin = new Date();
    const inicio = new Date(fin.getFullYear(), fin.getMonth(), 1);
    return {
      fechaInicio: formatDate(inicio),
      fechaFin: formatDate(fin),
    };
  },

  getVendedores: async (): Promise<Vendedor[]> => {
    const response = await api.get<unknown>(`/api/Usuarios/GetVendedores`);
    return normalizeVendedoresArray(response.data);
  },

  // Endpoint específico para obtener vendedores con estructura y datos necesarios para Prizma
  getVendedoresPrizma: async (): Promise<Vendedores[]> => {
    const response = await api.get<unknown>(`/api/Vendedores/`);
    return normalizeVendedoresPrizmaArray(response.data);
  },

  /**
   * SlpCode SAP del vendedor por username/slpName (Usuarios.username).
   * GET /api/Vendedores/slpname/{slpName}
   */
  getVendedorPorSlpName: fetchVendedorPorSlpName,

  /** Vendedores de reparto: GET /api/Vendedores/reparto?soloActivos=true */
  getVendedoresReparto: async (soloActivos = true): Promise<Vendedores[]> => {
    const qs = new URLSearchParams();
    if (soloActivos) qs.set("soloActivos", "true");
    const response = await api.get<unknown>(
      `/api/Vendedores/reparto?${qs.toString()}`,
    );
    return normalizeVendedoresPrizmaArray(response.data);
  },

  getMarcas: async (): Promise<Marca[]> => {
    const response = await api.get<unknown>(`/api/Marcas/GetMarcas`);
    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        `No se pudieron cargar las marcas (HTTP ${response.status}).`,
      );
    }
    const list = unwrapList(response.data);
    return list
      .map((item) => {
        const o = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        return {
          idMarca: pickNumber(o, "idMarca", "IdMarca") ?? 0,
          firmName:
            pickString(o, "firmName", "FirmName", "nombre", "Nombre") ?? "",
          firmCode: pickNumber(o, "firmCode", "FirmCode") ?? 0,
          discountLimit: pickNumber(o, "discountLimit", "DiscountLimit") ?? 0,
          idEmpresa: pickNumber(o, "idEmpresa", "IdEmpresa") ?? 0,
        } satisfies Marca;
      })
      .filter(
        (m) =>
          m.idMarca > 0 ||
          m.firmCode > 0 ||
          !!m.firmName.trim() ||
          m.discountLimit > 0,
      )
      .sort((a, b) =>
        a.firmName.localeCompare(b.firmName, "es", { sensitivity: "base" }),
      );
  },

  /**
   * Órdenes / partidas pendientes por surtir.
   * GET /api/PorSurtirGlobal?sucursal={almacen}
   * `sucursal` es el código de almacén SAP (ej. AM1TX01).
   */
  getPorSurtirGlobal: async (opts?: {
    sucursal?: string | null;
  }): Promise<PorSurtirGlobalItem[]> => {
    const params = new URLSearchParams();
    const sucursal = opts?.sucursal?.trim() ?? "";
    if (sucursal) params.set("sucursal", sucursal);
    const qs = params.toString();
    const response = await api.get<unknown>(
      `/api/PorSurtirGlobal${qs ? `?${qs}` : ""}`,
      { timeout: 60_000 },
    );
    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        `No se pudo cargar Por surtir global (HTTP ${response.status}).`,
      );
    }

    // DEBUG: quitar cuando se confirme comentarios
    const listaRaw = unwrapList(response.data);
    console.log(
      `[PorSurtirGlobal] ${sucursal || "(sin sucursal)"} — ${listaRaw.length} filas. JSON completo:`,
    );
    console.log(JSON.stringify(response.data, null, 2));
    (window as unknown as { __porSurtirDebug?: unknown }).__porSurtirDebug =
      response.data;
    const conComentario = listaRaw.filter((row) => {
      if (!row || typeof row !== "object") return false;
      const o = row as Record<string, unknown>;
      const c =
        o.comentarios ?? o.Comentarios ?? o.comentario ?? o.Comentario ?? "";
      return String(c).trim().length > 0;
    });
    console.log(
      `[PorSurtirGlobal] filas con comentarios: ${conComentario.length}`,
      conComentario.slice(0, 20),
    );

    return normalizePorSurtirGlobalList(response.data);
  },

  /**
   * Estatus de traspasos (líneas).
   * GET /api/TransferStatus?fechaInicio=&fechaFin=&docNum=
   */
  getTransferStatus: async (opts?: {
    docNum?: string | number | null;
    fechaInicio?: string | null;
    fechaFin?: string | null;
  }): Promise<TransferStatusItem[]> => {
    const params = new URLSearchParams();
    const docNum = opts?.docNum != null ? String(opts.docNum).trim() : "";
    if (docNum) params.set("docNum", docNum);
    if (opts?.fechaInicio?.trim()) {
      params.set("fechaInicio", opts.fechaInicio.trim());
    }
    if (opts?.fechaFin?.trim()) {
      params.set("fechaFin", opts.fechaFin.trim());
    }
    const qs = params.toString();
    const response = await api.get<unknown>(
      `/api/TransferStatus${qs ? `?${qs}` : ""}`,
      { timeout: 60_000 },
    );
    if (response.status < 200 || response.status >= 300) {
      throw new Error(`No se pudo cargar Traspasos (HTTP ${response.status}).`);
    }
    return normalizeTransferStatusList(response.data);
  },

  /**
   * Tendencia de compra de un cliente.
   * GET /api/Reportes/TendenciaCompraCliente?cardCode=&fechaInicio=&fechaFin=&idEmpresa=
   */
  getTendenciaCompraCliente: async (opts: {
    cardCode: string;
    fechaInicio: string;
    fechaFin: string;
    idEmpresa: number;
  }): Promise<TendenciaCompraCliente> => {
    const cardCode = opts.cardCode.trim();
    const fechaInicio = fechaIsoDia(opts.fechaInicio);
    const fechaFin = fechaIsoDia(opts.fechaFin);
    const idEmpresa = Number(opts.idEmpresa);
    if (!cardCode) {
      throw new Error("Indique el CardCode del cliente.");
    }
    if (!idEmpresa || idEmpresa <= 0) {
      throw new Error("Indique la empresa (idEmpresa).");
    }
    if (!fechaInicio || !fechaFin) {
      throw new Error("Indique fecha inicio y fecha fin.");
    }

    const qs = new URLSearchParams();
    qs.set("cardCode", cardCode);
    qs.set("fechaInicio", fechaInicio);
    qs.set("fechaFin", fechaFin);
    qs.set("idEmpresa", String(idEmpresa));
    const path = `/api/Reportes/TendenciaCompraCliente?${qs.toString()}`;

    const response = await api.get<unknown>(path, {
      timeout: 60_000,
      headers: {
        Accept: "application/json",
        "Content-Type": false,
      },
    });

    if (response.status >= 200 && response.status < 300) {
      const data = normalizeTendenciaCompraCliente(response.data);
      if (data && (data.cardCode || data.serieMensual.length > 0)) {
        return data;
      }
      const errorPayload = payloadErrorTendencia(response.data);
      if (errorPayload) throw new Error(errorPayload);
      if (data) return data;
      throw new Error("La respuesta de tendencia de compra no es válida.");
    }

    throw new Error(
      payloadErrorTendencia(response.data) ||
        mensajeErrorReporte(
          response.data,
          `No se pudo cargar la tendencia de compra (HTTP ${response.status}).`,
        ),
    );
  },

  /** Rango tendencia: 90 días atrás → hoy (mismo tramo que el ejemplo de Swagger). */
  getFechasTendenciaDefault: () => {
    const fin = new Date();
    const inicio = new Date(fin);
    inicio.setDate(inicio.getDate() - 90);
    return {
      fechaInicio: formatDate(inicio),
      fechaFin: formatDate(fin),
    };
  },

  /** Rango por defecto: 1er día del mes pasado → hoy (GETDATE). */
  getFechasTraspasosDefault: () => {
    const fin = new Date();
    const inicio = new Date(fin.getFullYear(), fin.getMonth() - 1, 1);
    return {
      fechaInicio: formatDate(inicio),
      fechaFin: formatDate(fin),
    };
  },

  /**
   * GET /api/Reportes/EfectividadPrimeraEntrega
   * Fechas en yyyy/MM/dd. detalle=false devuelve KPIs por almacén/tipo.
   */
  getEfectividadPrimeraEntrega: async (
    opts: EfectividadPrimeraEntregaParams,
  ): Promise<EfectividadPrimeraEntregaResult> => {
    const params = new URLSearchParams();
    const inicio = fechaApiEfectividad(opts.fechaInicio);
    const fin = fechaApiEfectividad(opts.fechaFin);
    if (inicio) params.set("fechaInicio", inicio);
    if (fin) params.set("fechaFin", fin);
    const almacen = opts.almacen?.trim() ?? "";
    if (almacen) params.set("almacen", almacen);
    const tipo = opts.tipoDocumento?.trim() ?? "";
    if (tipo) params.set("tipoDocumento", tipo);
    const sociedad = opts.sociedad?.trim() ?? "";
    if (sociedad) params.set("sociedad", sociedad);
    if (opts.idEmpresa != null && opts.idEmpresa > 0) {
      params.set("idEmpresa", String(opts.idEmpresa));
    }
    params.set("detalle", opts.detalle ? "true" : "false");

    const response = await api.get<unknown>(
      `/api/Reportes/EfectividadPrimeraEntrega?${params.toString()}`,
      { timeout: 90_000 },
    );
    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        mensajeErrorReporte(
          response.data,
          `No se pudo cargar Efectividad (HTTP ${response.status}).`,
        ),
      );
    }
    return normalizeEfectividadResult(response.data);
  },

  /** Rango efectividad: 1er día del mes actual → hoy. */
  getFechasEfectividadDefault: () => {
    const fin = new Date();
    const inicio = new Date(fin.getFullYear(), fin.getMonth(), 1);
    return {
      fechaInicio: formatDate(inicio),
      fechaFin: formatDate(fin),
    };
  },

  /**
   * GET /api/ClientesChurn?sociedad=&slpCode=&diaVisita=
   * Segmentación RFM / churn (VW_CLIENTESCHURN).
   */
  getClientesChurn: async (
    opts: ClientesChurnParams = {},
  ): Promise<ClienteChurn[]> => {
    const params = new URLSearchParams();
    const sociedad = (opts.sociedad ?? "").trim().toUpperCase();
    if (sociedad) params.set("sociedad", sociedad);
    if (opts.slpCode != null && opts.slpCode > 0) {
      params.set("slpCode", String(opts.slpCode));
    }
    const dias = (
      Array.isArray(opts.diaVisita)
        ? opts.diaVisita
        : opts.diaVisita
          ? [opts.diaVisita]
          : []
    )
      .map((d) => d.trim())
      .filter(Boolean);
    for (const dia of dias) params.append("diaVisita", dia);

    const qs = params.toString();
    const response = await api.get<unknown>(
      `/api/ClientesChurn${qs ? `?${qs}` : ""}`,
      { timeout: 90_000 },
    );
    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        mensajeErrorReporte(
          response.data,
          `No se pudo cargar CCV Zero (HTTP ${response.status}).`,
        ),
      );
    }
    return normalizeClientesChurnList(response.data);
  },

  /**
   * GET /api/Reportes/CancelacionDocumentos
   * Fechas en yyyy/MM/dd. detalle=false devuelve KPIs por sociedad/tipo.
   */
  getCancelacionDocumentos: async (
    opts: CancelacionDocumentosParams,
  ): Promise<CancelacionDocumentosResult> => {
    const params = new URLSearchParams();
    const inicio = fechaApiEfectividad(opts.fechaInicio);
    const fin = fechaApiEfectividad(opts.fechaFin);
    if (inicio) params.set("fechaInicio", inicio);
    if (fin) params.set("fechaFin", fin);
    const tipo = opts.tipoDocumento?.trim() ?? "";
    if (tipo) params.set("tipoDocumento", tipo);
    const sociedad = opts.sociedad?.trim() ?? "";
    if (sociedad) params.set("sociedad", sociedad);
    if (opts.idEmpresa != null && opts.idEmpresa > 0) {
      params.set("idEmpresa", String(opts.idEmpresa));
    }
    if (opts.slpCode != null && opts.slpCode > 0) {
      params.set("slpCode", String(opts.slpCode));
    }
    if (opts.bplId != null && opts.bplId > 0) {
      params.set("bplId", String(opts.bplId));
    }
    params.set("detalle", opts.detalle ? "true" : "false");

    const response = await api.get<unknown>(
      `/api/Reportes/CancelacionDocumentos?${params.toString()}`,
      { timeout: 90_000 },
    );
    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        mensajeErrorReporte(
          response.data,
          `No se pudo cargar % de cancelaciones (HTTP ${response.status}).`,
        ),
      );
    }
    return normalizeCancelacionResult(response.data);
  },

  /**
   * GET /api/Reportes/ControlFacturas
   * Fechas en yyyy-MM-dd.
   * El API pagina (default 100, máx. 500); aquí se recorren las páginas
   * hasta reunir el total, salvo que se pida una página concreta.
   */
  getControlFacturas: async (
    opts: ControlFacturasParams,
  ): Promise<ControlFacturasResult> => {
    const fetchPage = async (
      page: number,
      pageSize: number,
    ): Promise<ControlFacturasResult> => {
      const params = buildControlFacturasQuery({ ...opts, page, pageSize });
      const response = await api.get<unknown>(
        `/api/Reportes/ControlFacturas?${params.toString()}`,
        { timeout: 90_000 },
      );
      if (response.status < 200 || response.status >= 300) {
        throw new Error(
          mensajeErrorReporte(
            response.data,
            `No se pudo cargar Control de Facturas (HTTP ${response.status}).`,
          ),
        );
      }
      return normalizeControlFacturasResult(response.data);
    };

    const pageSizePedido = opts.pageSize != null && opts.pageSize > 0
      ? opts.pageSize
      : CONTROL_FACTURAS_HANA_PAGE_SIZE;
    const paginaPedido = opts.page != null && opts.page > 0 ? opts.page : null;

    if (paginaPedido != null) {
      return fetchPage(paginaPedido, pageSizePedido);
    }

    const first = await fetchPage(1, pageSizePedido);
    const facturas = [...first.facturas];
    const apiPageSize =
      first.pageSize > 0 ? first.pageSize : pageSizePedido;
    const totalConfiable =
      first.pageSize === pageSizePedido && first.total > 0;
    const total = totalConfiable ? first.total : Math.max(first.total, facturas.length);
    const pagesNeeded = Math.max(
      1,
      Math.ceil(total / Math.max(apiPageSize, 1)),
    );

    if (totalConfiable && facturas.length < total) {
      const extraPages = Math.min(
        pagesNeeded - 1,
        CONTROL_FACTURAS_MAX_PAGES - 1,
      );
      if (extraPages > 0) {
        const rest = await Promise.all(
          Array.from({ length: extraPages }, (_, i) =>
            fetchPage(i + 2, pageSizePedido),
          ),
        );
        for (const page of rest) facturas.push(...page.facturas);
      }
    } else if (!totalConfiable && facturas.length >= apiPageSize) {
      for (let page = 2; page <= CONTROL_FACTURAS_MAX_PAGES; page += 1) {
        const next = await fetchPage(page, pageSizePedido);
        facturas.push(...next.facturas);
        if (next.facturas.length < apiPageSize) break;
      }
    }

    const vistos = new Set<string>();
    const unicas: ControlFacturaItem[] = [];
    for (const fila of facturas) {
      const clave = `${(fila.sociedad ?? "").trim().toUpperCase()}::${fila.docNum}::${(fila.whsCode ?? "").trim().toUpperCase()}`;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      unicas.push(fila);
    }

    return {
      ...first,
      facturas: unicas,
      total: Math.max(total, unicas.length),
      page: 1,
      pageSize: unicas.length,
    };
  },

  /**
   * GET /api/ControlFacturas
   * Facturas ya guardadas / validadas en SQL.
   */
  getControlFacturasValidadas: async (
    opts: ControlFacturasParams,
  ): Promise<ControlFacturaValidada[]> => {
    const params = new URLSearchParams();
    const inicio = (opts.fechaInicio ?? "").trim();
    const fin = (opts.fechaFin ?? "").trim();
    if (inicio) params.set("fechaInicio", inicio);
    if (fin) params.set("fechaFin", fin);
    const sociedad = opts.sociedad?.trim() ?? "";
    if (sociedad) params.set("sociedad", sociedad);
    const almacen = (opts.almacen ?? opts.whsCode ?? "").trim();
    if (almacen) params.set("almacen", almacen);

    const response = await api.get<unknown>(
      `/api/ControlFacturas?${params.toString()}`,
      { timeout: 90_000 },
    );
    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        mensajeErrorReporte(
          response.data,
          `No se pudieron cargar las facturas validadas (HTTP ${response.status}).`,
        ),
      );
    }
    return normalizeControlFacturasValidadas(response.data);
  },

  /**
   * POST /api/ControlFacturas
   * Guarda las facturas validadas (seleccionadas).
   */
  guardarControlFacturas: async (
    facturas: ControlFacturaGuardar[],
  ): Promise<void> => {
    const response = await api.post<unknown>("/api/ControlFacturas", facturas, {
      timeout: 90_000,
    });
    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        mensajeErrorReporte(
          response.data,
          `No se pudieron guardar las facturas (HTTP ${response.status}).`,
        ),
      );
    }
  },
};
