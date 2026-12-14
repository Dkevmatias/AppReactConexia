/* NOMCONEXIA-UNIFY */
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Download, RefreshCw } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import TablaScroll from "../../components/reportes/TablaScroll";
import { empresaService, Empresa } from "../../services/empresaService";
import { empleadoService, Empleado } from "../../services/empleadoService";
import {
  RelojChecada,
  RelojPersonal,
  relojService,
} from "../../services/relojService";
import {
  SolicitudAusencia,
  etiquetaEstatusSolicitud,
  etiquetaTipoSolicitud,
  solicitudAusenciaService,
} from "../../services/solicitudAusenciaService";

function isoDay(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function diaLocal(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  return isoDay(d);
}

function horaLocal(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
}

function fechaCorta(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("es-MX", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + n);
  return isoDay(d);
}

function diasEnRango(desde: string, hasta: string) {
  const out: string[] = [];
  if (!desde || !hasta || desde > hasta) return out;
  let cur = desde;
  while (cur <= hasta) {
    out.push(cur);
    cur = addDays(cur, 1);
    if (out.length > 93) break;
  }
  return out;
}

function fechaSolicitud(value?: string | null) {
  return String(value ?? "").slice(0, 10);
}

function solicitudCubreDia(s: SolicitudAusencia, dia: string) {
  const ini = fechaSolicitud(s.fechaInicio);
  const fin = fechaSolicitud(s.fechaFin) || ini;
  return ini && dia >= ini && dia <= fin;
}

function estatusVisible(estatus?: string | null) {
  const e = (estatus || "").toUpperCase();
  return e === "SOLICITADA" || e === "AUTORIZADA";
}

type FilaAsistencia = {
  key: string;
  fecha: string;
  idEmpleado: number;
  idPersona: number | null;
  nombre: string;
  numeroEmpleado: string;
  entrada: string;
  salida: string;
  resultado: string;
  solicitudTipo: string;
  solicitudEstatus: string;
  solicitudId: number | null;
};

function csvEscape(value: string | number | null | undefined) {
  const s = String(value ?? "");
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export default function ReporteAsistencia() {
  const hoy = isoDay(new Date());
  const hace15 = isoDay(new Date(Date.now() - 14 * 86400000));
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [idEmpresa, setIdEmpresa] = useState(0);
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [personal, setPersonal] = useState<RelojPersonal[]>([]);
  const [idEmpleado, setIdEmpleado] = useState("");
  const [desde, setDesde] = useState(hace15);
  const [hasta, setHasta] = useState(hoy);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filas, setFilas] = useState<FilaAsistencia[]>([]);
  const [consultado, setConsultado] = useState(false);

  useEffect(() => {
    empresaService
      .getEmpresas()
      .then((list) => {
        const activas = (Array.isArray(list) ? list : []).filter(
          (e) => e.activo !== false,
        );
        setEmpresas(activas);
        setIdEmpresa((actual) => actual || activas[0]?.idEmpresa || 0);
      })
      .catch(() => setError("No se pudieron cargar las empresas."));
  }, []);

  useEffect(() => {
    if (!idEmpresa) {
      setEmpleados([]);
      setPersonal([]);
      return;
    }
    let cancelled = false;
    Promise.all([
      empleadoService.getEmpleados(idEmpresa),
      relojService.getPersonal(idEmpresa).catch(() => [] as RelojPersonal[]),
    ])
      .then(([emps, pers]) => {
        if (cancelled) return;
        setEmpleados(Array.isArray(emps) ? emps : []);
        setPersonal(Array.isArray(pers) ? pers : []);
      })
      .catch(() => {
        if (!cancelled) {
          setEmpleados([]);
          setPersonal([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [idEmpresa]);

  const cargar = async () => {
    if (!idEmpresa) {
      setError("Selecciona una empresa.");
      return;
    }
    if (!desde || !hasta || desde > hasta) {
      setError("Indica un rango de fechas válido.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [checadas, solicitudes] = await Promise.all([
        relojService.getChecadas({
          idEmpresa,
          desde: `${desde}T00:00:00`,
          hasta: `${hasta}T23:59:59`,
        }),
        solicitudAusenciaService.getSolicitudes({ idEmpresa }),
      ]);

      const personaPorEmpleado = new Map<number, RelojPersonal>();
      const empleadoPorPersona = new Map<number, RelojPersonal>();
      for (const p of personal) {
        if (p.idEmpleado) personaPorEmpleado.set(p.idEmpleado, p);
        if (p.idPersona) empleadoPorPersona.set(p.idPersona, p);
      }

      const empById = new Map(empleados.map((e) => [e.idEmpleado, e]));
      const filtroEmp = idEmpleado ? Number(idEmpleado) : 0;

      const checadasOk = (checadas as RelojChecada[]).filter((c) => {
        if (!filtroEmp) return true;
        const p = empleadoPorPersona.get(c.idPersona);
        return p?.idEmpleado === filtroEmp;
      });

      const solicitudesOk = solicitudes.filter((s) => {
        if (!estatusVisible(s.estatus)) return false;
        if (filtroEmp && s.idEmpleado !== filtroEmp) return false;
        const ini = fechaSolicitud(s.fechaInicio);
        const fin = fechaSolicitud(s.fechaFin) || ini;
        return ini <= hasta && fin >= desde;
      });

      const ids = new Set<number>();
      for (const s of solicitudesOk) ids.add(s.idEmpleado);
      for (const c of checadasOk) {
        const p = empleadoPorPersona.get(c.idPersona);
        if (p?.idEmpleado) ids.add(p.idEmpleado);
        else if (filtroEmp) ids.add(filtroEmp);
      }

      const punchesPorEmpDia = new Map<string, RelojChecada[]>();
      for (const c of checadasOk) {
        const p = empleadoPorPersona.get(c.idPersona);
        const idEmp = p?.idEmpleado ?? 0;
        if (!idEmp) continue;
        const dia = diaLocal(c.fechaServidor);
        const key = `${idEmp}|${dia}`;
        const list = punchesPorEmpDia.get(key) ?? [];
        list.push(c);
        punchesPorEmpDia.set(key, list);
      }

      const built: FilaAsistencia[] = [];
      const dias = diasEnRango(desde, hasta);
      const nombreByEmp = new Map<number, string>();
      const numeroByEmp = new Map<number, string>();
      for (const e of empleados) {
        nombreByEmp.set(e.idEmpleado, e.fullName);
        if (e.numeroEmpleado) numeroByEmp.set(e.idEmpleado, e.numeroEmpleado);
      }
      for (const s of solicitudesOk) {
        if (s.empleadoNombre) nombreByEmp.set(s.idEmpleado, s.empleadoNombre);
      }
      const empleadosReporte = [...ids]
        .map((id) => ({
          idEmpleado: id,
          nombre: nombreByEmp.get(id) || `Empleado #${id}`,
          numeroEmpleado: numeroByEmp.get(id) || empById.get(id)?.numeroEmpleado || "",
          idPersona: personaPorEmpleado.get(id)?.idPersona ?? empById.get(id)?.idPersona ?? null,
        }))
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

      for (const emp of empleadosReporte) {
        const pers = personaPorEmpleado.get(emp.idEmpleado);
        for (const dia of dias) {
          const punches = punchesPorEmpDia.get(`${emp.idEmpleado}|${dia}`) ?? [];
          const sols = solicitudesOk.filter((s) =>
            solicitudCubreDia(s, dia) && s.idEmpleado === emp.idEmpleado,
          );
          if (punches.length === 0 && sols.length === 0) continue;

          const entradas = punches
            .filter((c) => (c.tipo || "").toLowerCase() === "entrada")
            .sort((a, b) => a.fechaServidor.localeCompare(b.fechaServidor));
          const salidas = punches
            .filter((c) => (c.tipo || "").toLowerCase() === "salida")
            .sort((a, b) => a.fechaServidor.localeCompare(b.fechaServidor));
          const sol = sols.sort((a, b) => {
            const pa = (a.estatus || "").toUpperCase() === "AUTORIZADA" ? 0 : 1;
            const pb = (b.estatus || "").toUpperCase() === "AUTORIZADA" ? 0 : 1;
            return pa - pb;
          })[0];

          const tipoLabel = sol ? etiquetaTipoSolicitud(sol.tipo) : "";
          const estatusLabel = sol ? etiquetaEstatusSolicitud(sol.estatus) : "";
          const resultado = sol
            ? (sol.estatus || "").toUpperCase() === "SOLICITADA"
              ? `${tipoLabel} (por autorizar)`
              : tipoLabel
            : punches.length
              ? "Asistió"
              : "Sin checada";

          built.push({
            key: `${emp.idEmpleado}|${dia}|${sol?.idSolicitud ?? 0}`,
            fecha: dia,
            idEmpleado: emp.idEmpleado,
            idPersona: pers?.idPersona ?? emp.idPersona,
            nombre: emp.nombre,
            numeroEmpleado: emp.numeroEmpleado,
            entrada: horaLocal(entradas[0]?.fechaServidor),
            salida: horaLocal(salidas[salidas.length - 1]?.fechaServidor),
            resultado,
            solicitudTipo: tipoLabel,
            solicitudEstatus: estatusLabel,
            solicitudId: sol?.idSolicitud ?? null,
          });
        }
      }

      setFilas(built);
      setConsultado(true);
    } catch (e) {
      setFilas([]);
      setConsultado(true);
      setError(e instanceof Error ? e.message : "No se pudo armar el reporte.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!idEmpresa) return;
    void cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idEmpresa, empleados.length, personal.length]);

  const resumen = useMemo(() => {
    const porTipo = new Map<string, number>();
    for (const f of filas) {
      const k = f.solicitudTipo || f.resultado;
      porTipo.set(k, (porTipo.get(k) ?? 0) + 1);
    }
    return {
      empleados: new Set(filas.map((f) => f.idEmpleado)).size,
      dias: filas.length,
      solicitudes: filas.filter((f) => f.solicitudId).length,
      porTipo,
    };
  }, [filas]);

  const exportarCsv = () => {
    if (filas.length === 0) return;
    const headers = [
      "Empleado",
      "No. empleado",
      "Fecha",
      "Entrada",
      "Salida",
      "Resultado",
      "Tipo solicitud",
      "Estatus solicitud",
    ];
    const lines = [
      headers.join(","),
      ...filas.map((f) =>
        [
          f.nombre,
          f.numeroEmpleado,
          f.fecha,
          f.entrada,
          f.salida,
          f.resultado,
          f.solicitudTipo,
          f.solicitudEstatus,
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
    a.download = `asistencia_${desde}_${hasta}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-w-0 space-y-6">
      <PageMeta
        title="Reporte asistencia"
        description="Checadas del Reloj cruzadas con solicitudes de vacaciones, permiso e incapacidad"
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
            Reporte de asistencia
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-gray-500 dark:text-gray-400">
            Checadas del Reloj en el rango. Si el empleado tiene vacaciones, permiso o
            incapacidad en{" "}
            <Link to="/nomina/solicitudes" className="text-blue-600 underline">
              Solicitudes
            </Link>
            , ese día se muestra con el tipo de solicitud (autorizada o por autorizar).
            No se usan las incidencias RH.
          </p>
        </div>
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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void cargar();
        }}
        className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:flex-row sm:flex-wrap sm:items-end"
      >
        <div className="w-full sm:w-52">
          <Label>Empresa</Label>
          <Select
            options={empresas.map((e) => ({
              value: String(e.idEmpresa),
              label: e.nombre,
            }))}
            value={idEmpresa ? String(idEmpresa) : ""}
            onChange={(v) => setIdEmpresa(Number(v) || 0)}
          />
        </div>
        <div className="w-full sm:w-56">
          <Label>Empleado</Label>
          <Select
            options={[
              { value: "", label: "Todos" },
              ...empleados.map((e) => ({
                value: String(e.idEmpleado),
                label: e.fullName,
              })),
            ]}
            value={idEmpleado}
            onChange={setIdEmpleado}
          />
        </div>
        <div className="w-full sm:w-40">
          <Label>Desde</Label>
          <Input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-40">
          <Label>Hasta</Label>
          <Input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
          />
        </div>
        <Button disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Consultar
        </Button>
      </form>

      {consultado ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Empleados", value: String(resumen.empleados) },
            { label: "Días en reporte", value: String(resumen.dias) },
            { label: "Con solicitud", value: String(resumen.solicitudes) },
            {
              label: "Tipos",
              value:
                [...resumen.porTipo.entries()]
                  .map(([k, n]) => `${k} (${n})`)
                  .join(" · ") || "—",
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <p className="text-xs text-gray-500 dark:text-gray-400">{kpi.label}</p>
              <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                {kpi.value}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-200">
          {error}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <TablaScroll>
          <table className="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Empleado
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Fecha
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Entrada
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Salida
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Resultado
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                  Solicitud
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading && filas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-gray-500">
                    Armando reporte…
                  </td>
                </tr>
              ) : filas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-gray-500">
                    {consultado
                      ? "No hay checadas ni solicitudes en ese rango."
                      : "Consulta un rango para ver asistencia y solicitudes."}
                  </td>
                </tr>
              ) : (
                filas.map((f) => (
                  <tr key={f.key} className="hover:bg-gray-50 dark:hover:bg-white/5">
                    <td className="px-3 py-2">
                      <div className="font-medium text-gray-800 dark:text-white">
                        {f.nombre}
                      </div>
                      {f.numeroEmpleado ? (
                        <div className="text-xs text-gray-500">#{f.numeroEmpleado}</div>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-gray-700 dark:text-gray-200">
                      {fechaCorta(f.fecha)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">{f.entrada || "—"}</td>
                    <td className="px-3 py-2 tabular-nums">{f.salida || "—"}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          f.solicitudId
                            ? "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100"
                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                        }`}
                      >
                        {f.resultado}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-gray-600 dark:text-gray-300">
                      {f.solicitudId
                        ? `${f.solicitudTipo} · ${f.solicitudEstatus}`
                        : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TablaScroll>
      </div>
    </div>
  );
}
