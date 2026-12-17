import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw, Save, Search } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PaginacionTabla from "../../components/common/PaginacionTabla";
import TablaScroll from "../../components/reportes/TablaScroll";
import { useAuth } from "../../hooks/useAuth";
import { useClientPagination } from "../../hooks/useClientPagination";
import {
  getContextoOperativoPersona,
  type ContextoOperativoPersona,
} from "../../services/authService";
import {
  getReportesService,
  type ControlFacturaGuardar,
  type ControlFacturaItem,
  type ControlFacturaValidada,
  type SociedadEfectividad,
} from "../../services/reportesService";
import { formatCurrency, formatNumber } from "../../utils/format";
import {
  configSucursalPorId,
  empresaVisibleEnCombo,
  origenesTodasSucursalesFallback,
  puedeVerTodosAlmacenes,
  sameCode,
} from "../../utils/sucursalOperativa";
import {
  almacenService,
  agruparAlmacenesPorSucursal,
  origenesDeSucursal,
  type Almacen,
} from "../../services/almacenService";
import { generarPdfRelacionFacturasCobranza } from "./generarPdfRelacionFacturasCobranza";

const SOCIEDADES: SociedadEfectividad[] = ["CODIALUB", "CODIAL"];

type PestañaControl = "pendientes" | "validadas";

function sociedadDesdeEmpresa(
  idEmpresa: number | null | undefined,
): SociedadEfectividad {
  return idEmpresa === 2 ? "CODIAL" : "CODIALUB";
}

function csvEscape(value: string | number | null | undefined): string {
  const s = String(value ?? "");
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function formatFechaCorta(iso: string | null | undefined): string {
  if (!iso?.trim()) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function opcionesUnicas(valores: string[]): string[] {
  return Array.from(new Set(valores.map((v) => v.trim()).filter(Boolean))).sort(
    (a, b) => a.localeCompare(b, "es"),
  );
}

function claveFila(row: ControlFacturaItem): string {
  return `${(row.sociedad ?? "").trim().toUpperCase()}::${row.docNum}::${(
    row.whsCode ?? ""
  )
    .trim()
    .toUpperCase()}`;
}

function dedupePorClave<T extends ControlFacturaItem>(filas: T[]): T[] {
  const vistos = new Set<string>();
  const out: T[] = [];
  for (const fila of filas) {
    const clave = claveFila(fila);
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    out.push(fila);
  }
  return out;
}

function fechaIso(valor: string | null | undefined): string {
  if (!valor?.trim()) return new Date().toISOString();
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return valor;
  return d.toISOString();
}

function toPayload(
  row: ControlFacturaItem,
  idUsuarioCreacion: number,
): ControlFacturaGuardar {
  return {
    docNum: row.docNum,
    docDate: fechaIso(row.docDate),
    sociedad: row.sociedad,
    cardCode: row.cardCode,
    cardName: row.cardName,
    ruta: row.ruta,
    slpName: row.slpName,
    docTotal: row.docTotal,
    almacen: row.whsCode,
    tipoDocumento: row.condicion,
    docRelacionado: row.docRelacionado,
    idUsuarioCreacion,
    validar: true,
  };
}

function filtrarFacturas(
  origen: ControlFacturaItem[],
  busqueda: string,
  filtroRuta: string,
  filtroVendedor: string,
  filtroAlmacen: string,
): ControlFacturaItem[] {
  const q = busqueda.trim().toLowerCase();
  return origen.filter((f) => {
    if (filtroRuta && f.ruta !== filtroRuta) return false;
    if (filtroVendedor && f.slpName !== filtroVendedor) return false;
    if (filtroAlmacen && !sameCode(f.whsCode ?? "", filtroAlmacen))
      return false;
    if (!q) return true;
    const hay = [
      f.docNum,
      f.cardCode,
      f.cardName,
      f.ruta,
      f.slpName,
      f.whsCode,
      f.sociedad,
      f.docRelacionado,
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

export default function ControlFacturas() {
  const { user } = useAuth();
  const defaults = useMemo(
    () => getReportesService.getFechasEfectividadDefault(),
    [],
  );
  const [fechaInicio, setFechaInicio] = useState(defaults.fechaInicio);
  const [fechaFin, setFechaFin] = useState(defaults.fechaFin);
  const [sociedad, setSociedad] = useState<SociedadEfectividad | "">("");
  const [pestaña, setPestaña] = useState<PestañaControl>("pendientes");
  const [busqueda, setBusqueda] = useState("");
  const [filtroRuta, setFiltroRuta] = useState("");
  const [filtroVendedor, setFiltroVendedor] = useState("");
  const [filtroAlmacen, setFiltroAlmacen] = useState("");
  const [loading, setLoading] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [pendientes, setPendientes] = useState<ControlFacturaItem[]>([]);
  const [validadas, setValidadas] = useState<ControlFacturaValidada[]>([]);
  const [seleccionadas, setSeleccionadas] = useState<Set<string>>(
    () => new Set(),
  );
  const [consultado, setConsultado] = useState(false);
  const [contexto, setContexto] = useState<ContextoOperativoPersona | null>(
    null,
  );
  const [contextoListo, setContextoListo] = useState(false);
  const [almacenesCatalogo, setAlmacenesCatalogo] = useState<Almacen[]>([]);
  const [catalogoListo, setCatalogoListo] = useState(false);

  const esPendientes = pestaña === "pendientes";

  useEffect(() => {
    let cancelled = false;
    const loadCtx = async () => {
      if (!user?.idPersona) {
        if (!cancelled) setContextoListo(true);
        return;
      }
      try {
        const ctx = await getContextoOperativoPersona(user.idPersona);
        if (!cancelled && ctx) {
          setContexto(ctx);
          setSociedad(sociedadDesdeEmpresa(ctx.idEmpresa));
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setContextoListo(true);
      }
    };
    void loadCtx();
    return () => {
      cancelled = true;
    };
  }, [user?.idPersona]);

  useEffect(() => {
    let cancelled = false;
    const loadAlmacenes = async () => {
      try {
        const lista = await almacenService.getAlmacenes(true);
        if (!cancelled) setAlmacenesCatalogo(lista);
      } catch (err) {
        console.error(err);
        if (!cancelled) setAlmacenesCatalogo([]);
      } finally {
        if (!cancelled) setCatalogoListo(true);
      }
    };
    void loadAlmacenes();
    return () => {
      cancelled = true;
    };
  }, []);

  const veTodosAlmacenes = puedeVerTodosAlmacenes(user?.role);

  const cfgSucursal = useMemo(
    () => configSucursalPorId(contexto?.idSucursal),
    [contexto?.idSucursal],
  );

  const origenesMiSucursal = useMemo(() => {
    const desdeApi = origenesDeSucursal(
      almacenesCatalogo,
      contexto?.idSucursal,
    );
    if (desdeApi.length > 0) return desdeApi;
    return cfgSucursal ? [...cfgSucursal.almacenes] : [];
  }, [almacenesCatalogo, contexto?.idSucursal, cfgSucursal]);

  const gruposAlmacen = useMemo(() => {
    const visibles = almacenesCatalogo.filter((a) => {
      if (!empresaVisibleEnCombo(a.idEmpresa)) return false;
      if (
        !veTodosAlmacenes &&
        contexto?.idSucursal &&
        a.idSucursal !== contexto.idSucursal
      ) {
        return false;
      }
      return true;
    });
    return agruparAlmacenesPorSucursal(visibles);
  }, [almacenesCatalogo, contexto?.idSucursal, veTodosAlmacenes]);

  const almacenesCombo = useMemo(() => {
    const fromGrupos = gruposAlmacen.flatMap((g) =>
      g.almacenes.map((a) => a.origen.trim()).filter(Boolean),
    );
    if (fromGrupos.length > 0) return fromGrupos;
    if (veTodosAlmacenes) return origenesTodasSucursalesFallback();
    return [...origenesMiSucursal];
  }, [gruposAlmacen, veTodosAlmacenes, origenesMiSucursal]);

  const facturaDeMiSucursal = useCallback(
    (whsCode: string | null | undefined) => {
      if (veTodosAlmacenes) return true;
      const whs = (whsCode ?? "").trim();
      if (!whs || origenesMiSucursal.length === 0) return false;
      return origenesMiSucursal.some((a) => sameCode(a, whs));
    },
    [origenesMiSucursal, veTodosAlmacenes],
  );

  const cargar = async () => {
    if (!fechaInicio || !fechaFin) {
      setError("Indique fecha inicio y fecha fin.");
      return;
    }
    if (fechaInicio > fechaFin) {
      setError("La fecha inicio no puede ser mayor que la fecha fin.");
      return;
    }
    const almacenElegido = filtroAlmacen.trim();
    const consultarTodos = veTodosAlmacenes && !almacenElegido;
    const almacenesConsulta = consultarTodos
      ? []
      : (almacenElegido ? [almacenElegido] : [...origenesMiSucursal]).filter(
          (a) => a.length > 0,
        );
    if (!consultarTodos && almacenesConsulta.length === 0) {
      setError("No se pudo resolver tu sucursal. No hay almacenes para filtrar.");
      setPendientes([]);
      setValidadas([]);
      setConsultado(true);
      return;
    }
    setLoading(true);
    setError(null);
    setExito(null);
    const filtrosBase = {
      fechaInicio,
      fechaFin,
      sociedad: sociedad || null,
    };
    try {
      const consultar = (almacen?: string) => ({
        ...filtrosBase,
        ...(almacen ? { almacen } : {}),
      });
      const [sapList, guardadasList] = consultarTodos
        ? await Promise.all([
            getReportesService.getControlFacturas(consultar()).then((s) => [s]),
            getReportesService
              .getControlFacturasValidadas(consultar())
              .then((g) => [g]),
          ])
        : await Promise.all([
            Promise.all(
              almacenesConsulta.map((almacen) =>
                getReportesService.getControlFacturas(consultar(almacen)),
              ),
            ),
            Promise.all(
              almacenesConsulta.map((almacen) =>
                getReportesService.getControlFacturasValidadas(
                  consultar(almacen),
                ),
              ),
            ),
          ]);
      const sapFacturas = sapList.flatMap((s) => s.facturas);
      const guardadas = dedupePorClave(guardadasList.flat());
      const clavesValidadas = new Set(guardadas.map(claveFila));
      setPendientes(
        sapFacturas.filter((f) => !clavesValidadas.has(claveFila(f))),
      );
      setValidadas(guardadas);
      setSeleccionadas(new Set());
      setFiltroRuta("");
      setFiltroVendedor("");
      setConsultado(true);
    } catch (err) {
      console.error(err);
      setPendientes([]);
      setValidadas([]);
      setConsultado(true);
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el control de facturas.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!contextoListo || !catalogoListo) return;
    if (!veTodosAlmacenes && origenesMiSucursal.length === 0) return;
    void cargar();
    // Carga inicial cuando ya hay sociedad y almacenes de la sucursal
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextoListo, catalogoListo, origenesMiSucursal.length, veTodosAlmacenes]);

  useEffect(() => {
    if (
      filtroAlmacen &&
      !almacenesCombo.some((a) => sameCode(a, filtroAlmacen))
    ) {
      setFiltroAlmacen("");
    }
  }, [filtroAlmacen, almacenesCombo]);

  const pendientesSucursal = useMemo(
    () => pendientes.filter((f) => facturaDeMiSucursal(f.whsCode)),
    [pendientes, facturaDeMiSucursal],
  );
  const validadasSucursal = useMemo(
    () => validadas.filter((f) => facturaDeMiSucursal(f.whsCode)),
    [validadas, facturaDeMiSucursal],
  );

  const origen = esPendientes ? pendientesSucursal : validadasSucursal;

  const rutas = useMemo(
    () => opcionesUnicas(origen.map((f) => f.ruta)),
    [origen],
  );
  const vendedores = useMemo(
    () => opcionesUnicas(origen.map((f) => f.slpName)),
    [origen],
  );

  const filas = useMemo(
    () =>
      filtrarFacturas(
        origen,
        busqueda,
        filtroRuta,
        filtroVendedor,
        filtroAlmacen,
      ),
    [busqueda, filtroAlmacen, filtroRuta, filtroVendedor, origen],
  );
  const pagination = useClientPagination(filas, 50);
  const filasPagina = pagination.pageItems;

  const totalImporte = useMemo(
    () => filas.reduce((acc, f) => acc + (f.docTotal ?? 0), 0),
    [filas],
  );
  const clientesUnicos = useMemo(
    () => new Set(filas.map((f) => f.cardCode).filter(Boolean)).size,
    [filas],
  );

  const clavesVisibles = useMemo(() => filas.map(claveFila), [filas]);
  const todasVisiblesSeleccionadas =
    esPendientes &&
    clavesVisibles.length > 0 &&
    clavesVisibles.every((k) => seleccionadas.has(k));
  const algunasVisiblesSeleccionadas =
    esPendientes && clavesVisibles.some((k) => seleccionadas.has(k));

  const toggleFila = (row: ControlFacturaItem) => {
    const clave = claveFila(row);
    setSeleccionadas((prev) => {
      const next = new Set(prev);
      if (next.has(clave)) next.delete(clave);
      else next.add(clave);
      return next;
    });
  };

  const toggleTodasVisibles = () => {
    setSeleccionadas((prev) => {
      const next = new Set(prev);
      if (todasVisiblesSeleccionadas) {
        for (const k of clavesVisibles) next.delete(k);
      } else {
        for (const k of clavesVisibles) next.add(k);
      }
      return next;
    });
  };

  const cambiarPestaña = (next: PestañaControl) => {
    setPestaña(next);
    setFiltroRuta("");
    setFiltroVendedor("");
    setFiltroAlmacen("");
    setBusqueda("");
  };

  const guardar = async () => {
    const porValidar = pendientesSucursal.filter((f) =>
      seleccionadas.has(claveFila(f)),
    );
    if (porValidar.length === 0) {
      setError("Seleccione al menos una factura para validar.");
      return;
    }
    setGuardando(true);
    setError(null);
    setExito(null);
    try {
      await getReportesService.guardarControlFacturas(
        porValidar.map((row) => toPayload(row, user?.idUsuario ?? 0)),
      );
      const mensaje = `Se validaron ${porValidar.length} factura${
        porValidar.length === 1 ? "" : "s"
      }.`;
      await cargar();
      setExito(mensaje);
      try {
        await generarPdfRelacionFacturasCobranza({
          fechaEmision: new Date(),
          fechaInicio,
          fechaFin,
          sociedad: sociedad || "Todas",
          generadoPor: user?.fullname || undefined,
          empresa: contexto?.empresa || undefined,
          facturas: porValidar.map((row) => ({
            ...row,
            idControl: 0,
            tipoDocumento: row.condicion,
            fechaCreacion: new Date().toISOString(),
            validar: true,
          })),
        });
      } catch (pdfErr) {
        console.error(pdfErr);
        setError(
          "Las facturas se guardaron, pero no se pudo abrir el PDF. Permita ventanas emergentes e intente de nuevo.",
        );
      }
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron guardar las facturas seleccionadas.",
      );
    } finally {
      setGuardando(false);
    }
  };

  const exportarCsv = () => {
    if (filas.length === 0) return;
    const headers = [
      "Sociedad",
      "Folio",
      "DocRelacionado",
      "Condición",
      "Fecha",
      "Código cliente",
      "Cliente",
      "Ruta",
      "Vendedor",
      "Almacén",
      "Total",
      ...(esPendientes ? [] : ["Validada el"]),
    ];
    const lines = [
      headers.join(","),
      ...filas.map((r) =>
        [
          r.sociedad,
          r.docNum,
          r.docRelacionado,
          r.condicion,
          formatFechaCorta(r.docDate),
          r.cardCode,
          r.cardName,
          r.ruta,
          r.slpName,
          r.whsCode,
          r.docTotal,
          ...(esPendientes
            ? []
            : [
                formatFechaCorta(
                  (r as ControlFacturaValidada).fechaCreacion,
                ),
              ]),
        ]
          .map(csvEscape)
          .join(","),
      ),
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${
      esPendientes ? "control_facturas_pendientes" : "facturas_validadas"
    }_${fechaInicio}_${fechaFin}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const emptyColSpan = esPendientes ? 12 : 13;

  return (
    <div className="min-w-0 space-y-6">
      <PageMeta
        title="Control de Facturas"
        description="Facturas emitidas por sociedad, ruta y vendedor"
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Control de Facturas
          </h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            {esPendientes
              ? "Facturas del periodo que aún no se han validado."
              : "Facturas ya guardadas en ControlFacturas."}
          </p>
          {contexto?.empresa || contexto?.sucursal ? (
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
              {contexto.empresa || sociedad}{" "}
              {contexto.sucursal ? `· ${contexto.sucursal}` : ""}
              {veTodosAlmacenes
                ? " · todos los almacenes"
                : origenesMiSucursal.length > 0
                  ? ` · ${origenesMiSucursal.join(", ")}`
                  : ""}
            </p>
          ) : null}
          {contextoListo &&
          catalogoListo &&
          !veTodosAlmacenes &&
          origenesMiSucursal.length === 0 ? (
            <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
              No se pudo resolver tu sucursal. No hay almacenes para filtrar.
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {esPendientes ? (
            <button
              type="button"
              onClick={() => void guardar()}
              disabled={seleccionadas.size === 0 || guardando || loading}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save className={`h-4 w-4 ${guardando ? "animate-pulse" : ""}`} />
              Guardar
              {seleccionadas.size > 0 ? ` (${seleccionadas.size})` : ""}
            </button>
          ) : null}
          <button
            type="button"
            onClick={exportarCsv}
            disabled={filas.length === 0 || loading}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Exportar CSV
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void cargar();
        }}
        className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:flex-row sm:flex-wrap sm:items-end"
      >
        <div className="w-full sm:w-40">
          <label
            htmlFor="control-facturas-fecha-inicio"
            className="mb-1 block text-xs text-gray-500"
          >
            Fecha inicio
          </label>
          <input
            id="control-facturas-fecha-inicio"
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            className="w-full min-h-[40px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>
        <div className="w-full sm:w-40">
          <label
            htmlFor="control-facturas-fecha-fin"
            className="mb-1 block text-xs text-gray-500"
          >
            Fecha fin
          </label>
          <input
            id="control-facturas-fecha-fin"
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            className="w-full min-h-[40px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>
        <div className="w-full sm:w-44">
          <label
            htmlFor="control-facturas-sociedad"
            className="mb-1 block text-xs text-gray-500"
          >
            Sociedad
          </label>
          <select
            id="control-facturas-sociedad"
            value={sociedad}
            onChange={(e) =>
              setSociedad(e.target.value as SociedadEfectividad | "")
            }
            className="w-full min-h-[40px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="">Todas</option>
            {SOCIEDADES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-48">
          <label
            htmlFor="control-facturas-almacen"
            className="mb-1 block text-xs text-gray-500"
          >
            Almacén
          </label>
          <select
            id="control-facturas-almacen"
            value={filtroAlmacen}
            onChange={(e) => setFiltroAlmacen(e.target.value)}
            disabled={!veTodosAlmacenes && almacenesCombo.length === 0}
            className="w-full min-h-[40px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white disabled:opacity-50"
          >
            <option value="">
              {veTodosAlmacenes ? "Todos los almacenes" : "Todos de mi sucursal"}
            </option>
            {gruposAlmacen.length > 0
              ? gruposAlmacen.map((grupo) => (
                  <optgroup key={grupo.idSucursal} label={grupo.etiqueta}>
                    {grupo.almacenes.map((a) => (
                      <option key={a.idAlmacen || a.origen} value={a.origen}>
                        {a.origen}
                      </option>
                    ))}
                  </optgroup>
                ))
              : almacenesCombo.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Consultar
        </button>
      </form>

      <nav
        className="flex flex-wrap gap-1 border-b border-gray-200 dark:border-gray-700"
        aria-label="Estado de facturas"
      >
        {(
          [
            {
              id: "pendientes" as const,
              label: "Pendientes",
              count: pendientes.length,
            },
            {
              id: "validadas" as const,
              label: "Facturas Validadas",
              count: validadas.length,
            },
          ] as const
        ).map((tab) => {
          const activa = pestaña === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => cambiarPestaña(tab.id)}
              className={`-mb-px px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activa
                  ? "border-brand-500 text-brand-600 dark:text-brand-400"
                  : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
            >
              {tab.label}
              <span
                className={`ml-1.5 tabular-nums ${
                  activa ? "" : "text-gray-400 dark:text-gray-500"
                }`}
              >
                ({formatNumber(tab.count)})
              </span>
            </button>
          );
        })}
      </nav>

      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="w-full sm:min-w-[220px] sm:flex-1">
          <label
            htmlFor="control-facturas-buscar"
            className="mb-1 block text-xs text-gray-500"
          >
            Buscar
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="control-facturas-buscar"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Folio, cliente, ruta o vendedor"
              className="w-full min-h-[40px] rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>
        <div className="w-full sm:w-44">
          <label
            htmlFor="control-facturas-ruta"
            className="mb-1 block text-xs text-gray-500"
          >
            Ruta
          </label>
          <select
            id="control-facturas-ruta"
            value={filtroRuta}
            onChange={(e) => setFiltroRuta(e.target.value)}
            className="w-full min-h-[40px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="">Todas</option>
            {rutas.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-44">
          <label
            htmlFor="control-facturas-vendedor"
            className="mb-1 block text-xs text-gray-500"
          >
            Vendedor
          </label>
          <select
            id="control-facturas-vendedor"
            value={filtroVendedor}
            onChange={(e) => setFiltroVendedor(e.target.value)}
            className="w-full min-h-[40px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="">Todos</option>
            {vendedores.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Facturas", value: formatNumber(filas.length) },
          { label: "Importe", value: formatCurrency(totalImporte) },
          { label: "Clientes", value: formatNumber(clientesUnicos) },
          {
            label: esPendientes ? "Pendientes" : "Validadas",
            value: formatNumber(origen.length),
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800"
          >
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {kpi.label}
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900 dark:text-white">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-200">
          {error}
        </p>
      ) : null}
      {exito ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200">
          {exito}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        {!loading && filas.length > 0 ? (
          <PaginacionTabla
            pagination={pagination}
            etiqueta="factura(s)"
            posicion="arriba"
          />
        ) : null}
        <TablaScroll>
          <table className="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                {esPendientes ? (
                  <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-300">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={todasVisiblesSeleccionadas}
                        ref={(el) => {
                          if (el) {
                            el.indeterminate =
                              algunasVisiblesSeleccionadas &&
                              !todasVisiblesSeleccionadas;
                          }
                        }}
                        onChange={toggleTodasVisibles}
                        disabled={filas.length === 0 || loading || guardando}
                        className="h-4 w-4 rounded border-gray-300"
                        aria-label="Seleccionar todas"
                      />
                      Validar
                    </label>
                  </th>
                ) : (
                  <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                    Estatus
                  </th>
                )}
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Sociedad
                </th>
                <th className="px-3 py-2 text-right font-medium text-gray-600 dark:text-gray-300">
                  Folio
                </th>
                <th className="px-3 py-2 text-right font-medium text-gray-600 dark:text-gray-300">
                  Doc relacionado
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  {esPendientes ? "Condición" : "Tipo documento"}
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Fecha
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  CardCode
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Cliente
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Ruta
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Vendedor
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Almacén
                </th>
                <th className="px-3 py-2 text-right font-medium text-gray-600 dark:text-gray-300">
                  Total
                </th>
                {esPendientes ? null : (
                  <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                    Validada el
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading && origen.length === 0 ? (
                <tr>
                  <td
                    colSpan={emptyColSpan}
                    className="px-3 py-8 text-center text-gray-500"
                  >
                    Cargando facturas…
                  </td>
                </tr>
              ) : filas.length === 0 ? (
                <tr>
                  <td
                    colSpan={emptyColSpan}
                    className="px-3 py-8 text-center text-gray-500"
                  >
                    {consultado
                      ? esPendientes
                        ? "No hay facturas pendientes para los filtros seleccionados."
                        : "No hay facturas validadas para los filtros seleccionados."
                      : "Consulte para ver el control de facturas."}
                  </td>
                </tr>
              ) : (
                filasPagina.map((row, idx) => {
                  const clave = claveFila(row);
                  const marcada = seleccionadas.has(clave);
                  const validada = row as ControlFacturaValidada;
                  return (
                    <tr
                      key={`${clave}-${idx}`}
                      className="hover:bg-gray-50 dark:hover:bg-gray-900/30"
                    >
                      {esPendientes ? (
                        <td className="whitespace-nowrap px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            checked={marcada}
                            onChange={() => toggleFila(row)}
                            disabled={guardando}
                            className="h-4 w-4 rounded border-gray-300"
                            aria-label={`Validar folio ${row.docNum}`}
                          />
                        </td>
                      ) : (
                        <td className="whitespace-nowrap px-3 py-2">
                          <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
                            Validada
                          </span>
                        </td>
                      )}
                      <td className="whitespace-nowrap px-3 py-2">
                        {row.sociedad || "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                        {row.docNum || "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                        {row.docRelacionado
                          ? `${row.docRelacionado} - OE`
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        {esPendientes
                          ? row.condicion || "—"
                          : (row as ControlFacturaValidada).tipoDocumento ||
                            row.condicion ||
                            "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        {formatFechaCorta(row.docDate)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        {row.cardCode || "—"}
                      </td>
                      <td className="px-3 py-2">{row.cardName || "—"}</td>
                      <td className="whitespace-nowrap px-3 py-2">
                        {row.ruta || "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        {row.slpName || "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        {row.whsCode || "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                        {formatCurrency(row.docTotal)}
                      </td>
                      {esPendientes ? null : (
                        <td className="whitespace-nowrap px-3 py-2">
                          {formatFechaCorta(validada.fechaCreacion)}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
            {filas.length > 0 ? (
              <tfoot className="bg-gray-50 font-semibold dark:bg-gray-900/50">
                <tr>
                  <td className="px-3 py-2" colSpan={11}>
                    Totales · {formatNumber(filas.length)} factura
                    {filas.length === 1 ? "" : "s"}
                    {esPendientes && seleccionadas.size > 0
                      ? ` · ${seleccionadas.size} por validar`
                      : ""}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                    {formatCurrency(totalImporte)}
                  </td>
                  {esPendientes ? null : <td />}
                </tr>
              </tfoot>
            ) : null}
          </table>
        </TablaScroll>
        {!loading && filas.length > 0 ? (
          <PaginacionTabla
            pagination={pagination}
            etiqueta="factura(s)"
            posicion="abajo"
          />
        ) : null}
      </div>
    </div>
  );
}
