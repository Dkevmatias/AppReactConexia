/* NOMCONEXIA-UNIFY */
import { useEffect, useState } from "react";
import Button from "../ui/button/Button";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Select from "../form/Select";
import { PlusIcon, PencilIcon, TrashBinIcon } from "../../icons";
import { fechaToInput, horaToApi, horaToInput } from "../../services/politicaRetardoService";
import {
  DIAS_SEMANA,
  DIAS_SEMANA_DEFAULT,
  NomHorarioEmpleado,
  NomHorarioSave,
  NomTurno,
  diasSemanaToFlags,
  etiquetaDiasSemana,
  flagsToDiasSemana,
  relojService,
} from "../../services/relojService";

type Props = {
  idEmpresa: number;
  idEmpleado: number | null;
  turnos?: NomTurno[];
  onTurnosChange?: () => void;
};

type FormState = {
  idHorario?: number;
  idTurno: string;
  nombre: string;
  horaEntrada: string;
  horaSalida: string;
  toleranciaMinutos: string;
  minutosFalta: string;
  dias: boolean[];
  vigenteDesde: string;
  vigenteHasta: string;
  activo: boolean;
};

const emptyForm = (): FormState => ({
  idTurno: "",
  nombre: "",
  horaEntrada: "08:30",
  horaSalida: "17:30",
  toleranciaMinutos: "10",
  minutosFalta: "60",
  dias: diasSemanaToFlags(DIAS_SEMANA_DEFAULT),
  vigenteDesde: "",
  vigenteHasta: "",
  activo: true,
});

export default function EmpleadoHorarioTab({ idEmpresa, idEmpleado, turnos: turnosProp, onTurnosChange }: Props) {
  const [turnos, setTurnos] = useState<NomTurno[]>(turnosProp ?? []);
  const [rows, setRows] = useState<NomHorarioEmpleado[]>([]);
  const [form, setForm] = useState<FormState | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    if (!idEmpleado || !idEmpresa) return;
    const [horarios, catalogo] = await Promise.all([
      relojService.getHorarios(idEmpleado, idEmpresa),
      turnosProp ? Promise.resolve(turnosProp) : relojService.getTurnos(idEmpresa, true),
    ]);
    setRows(horarios);
    setTurnos(catalogo.filter((t) => t.activo !== false));
  };

  useEffect(() => {
    if (turnosProp) setTurnos(turnosProp.filter((t) => t.activo !== false));
  }, [turnosProp]);

  useEffect(() => {
    setError("");
    setNotice("");
    setForm(null);
    setRows([]);
    if (!idEmpleado || !idEmpresa) return;
    setLoading(true);
    load()
      .catch((e) => setError(e instanceof Error ? e.message : "No se pudieron cargar los horarios"))
      .finally(() => setLoading(false));
  }, [idEmpleado, idEmpresa]);

  if (!idEmpleado) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Guarda el empleado primero para asignarle turnos y horarios.
      </p>
    );
  }

  const aplicarTurno = (id: string, prev: FormState): FormState => {
    const t = turnos.find((x) => String(x.idTurno) === id);
    if (!t) return { ...prev, idTurno: id };
    return {
      ...prev,
      idTurno: id,
      nombre: prev.nombre || t.nombre,
      horaEntrada: horaToInput(t.horaEntrada),
      horaSalida: horaToInput(t.horaSalida),
      toleranciaMinutos: String(t.toleranciaMinutos),
      minutosFalta: String(t.minutosFalta),
    };
  };

  const toSave = (f: FormState): NomHorarioSave => ({
    idEmpleado,
    idEmpresa,
    idTurno: f.idTurno ? Number(f.idTurno) : null,
    nombre: f.nombre.trim() || null,
    diasSemana: flagsToDiasSemana(f.dias),
    horaEntrada: horaToApi(f.horaEntrada),
    horaSalida: horaToApi(f.horaSalida),
    toleranciaMinutos: Number(f.toleranciaMinutos) || 0,
    minutosFalta: Number(f.minutosFalta) || 60,
    vigenteDesde: f.vigenteDesde || null,
    vigenteHasta: f.vigenteHasta || null,
    activo: f.activo,
  });

  const guardar = async () => {
    if (!form) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await relojService.saveHorario(idEmpleado, toSave(form), form.idHorario);
      setForm(null);
      await load();
      onTurnosChange?.();
      setNotice("Horario guardado.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar el horario");
    } finally {
      setSaving(false);
    }
  };

  const editar = (row: NomHorarioEmpleado) => {
    setForm({
      idHorario: row.idHorario,
      idTurno: row.idTurno ? String(row.idTurno) : "",
      nombre: row.nombre || row.turnoNombre || "",
      horaEntrada: horaToInput(row.horaEntrada),
      horaSalida: horaToInput(row.horaSalida),
      toleranciaMinutos: String(row.toleranciaMinutos),
      minutosFalta: String(row.minutosFalta),
      dias: diasSemanaToFlags(row.diasSemana),
      vigenteDesde: fechaToInput(row.vigenteDesde),
      vigenteHasta: fechaToInput(row.vigenteHasta),
      activo: row.activo,
    });
  };

  const baja = async (row: NomHorarioEmpleado) => {
    setError("");
    try {
      await relojService.bajaHorario(row.idHorario);
      await load();
      setNotice("Horario dado de baja.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo dar de baja");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Asigna un turno del catálogo o un horario propio. Los días son Lun–Dom. Si cruza medianoche, la
          salida cuenta al día siguiente.
        </p>
        <Button onClick={() => setForm(emptyForm())}>
          <PlusIcon className="mr-2 h-5 w-5" />
          Nuevo horario
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-200">
          {notice}
        </div>
      )}

      {form && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2 lg:col-span-1">
              <Label>Turno (opcional)</Label>
              <Select
                placeholder="Horario personalizado"
                options={turnos.map((t) => ({
                  value: String(t.idTurno),
                  label: `${t.nombre} · ${horaToInput(t.horaEntrada)}–${horaToInput(t.horaSalida)}`,
                }))}
                value={form.idTurno}
                onChange={(v) => setForm((prev) => (prev ? aplicarTurno(v, prev) : prev))}
              />
            </div>
            <div>
              <Label>Nombre</Label>
              <Input
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Ej. Matutino planta"
              />
            </div>
            <div>
              <Label>Entrada</Label>
              <Input
                type="time"
                value={form.horaEntrada}
                onChange={(e) => setForm({ ...form, horaEntrada: e.target.value })}
              />
            </div>
            <div>
              <Label>Salida</Label>
              <Input
                type="time"
                value={form.horaSalida}
                onChange={(e) => setForm({ ...form, horaSalida: e.target.value })}
              />
            </div>
            <div>
              <Label>Tolerancia (min)</Label>
              <Input
                type="number"
                min="0"
                max="240"
                value={form.toleranciaMinutos}
                onChange={(e) => setForm({ ...form, toleranciaMinutos: e.target.value })}
              />
            </div>
            <div>
              <Label>Falta a los (min)</Label>
              <Input
                type="number"
                min="1"
                max="720"
                value={form.minutosFalta}
                onChange={(e) => setForm({ ...form, minutosFalta: e.target.value })}
              />
            </div>
            <div>
              <Label>Vigente desde</Label>
              <Input
                type="date"
                value={form.vigenteDesde}
                onChange={(e) => setForm({ ...form, vigenteDesde: e.target.value })}
              />
            </div>
            <div>
              <Label>Vigente hasta</Label>
              <Input
                type="date"
                value={form.vigenteHasta}
                onChange={(e) => setForm({ ...form, vigenteHasta: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-3">
            <Label>Días</Label>
            <div className="mt-1 flex flex-wrap gap-1">
              {DIAS_SEMANA.map((d) => (
                <button
                  key={d.i}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      dias: form.dias.map((on, i) => (i === d.i ? !on : on)),
                    })
                  }
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                    form.dias[d.i]
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-600 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-300 dark:ring-gray-700"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={form.activo}
              onChange={(e) => setForm({ ...form, activo: e.target.checked })}
            />
            Activo
          </label>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setForm(null)}>
              Cancelar
            </Button>
            <Button onClick={guardar} disabled={saving}>
              {saving ? "Guardando…" : "Guardar horario"}
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">Cargando horarios…</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600 dark:bg-white/5 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3">Horario</th>
                <th className="px-4 py-3">Días</th>
                <th className="px-4 py-3">Entrada–salida</th>
                <th className="px-4 py-3">Tolerancia</th>
                <th className="px-4 py-3">Vigencia</th>
                <th className="px-4 py-3">Estatus</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    Sin horarios. Asigna un turno o crea uno personalizado.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.idHorario} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                      {row.nombre || row.turnoNombre || "Personalizado"}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {etiquetaDiasSemana(row.diasSemana)}
                    </td>
                    <td className="px-4 py-3">
                      {horaToInput(row.horaEntrada)}–{horaToInput(row.horaSalida)}
                      {row.cruzaMedianoche ? " · cruza medianoche" : ""}
                    </td>
                    <td className="px-4 py-3">
                      {row.toleranciaMinutos} min · falta {row.minutosFalta} min
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {fechaToInput(row.vigenteDesde) || "—"} → {fechaToInput(row.vigenteHasta) || "abierto"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          row.activo
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                        }`}
                      >
                        {row.activo ? "Activo" : "Baja"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button type="button" onClick={() => editar(row)} className="mr-3 text-blue-600 hover:underline">
                        <PencilIcon className="inline h-4 w-4" /> Editar
                      </button>
                      {row.activo && (
                        <button type="button" onClick={() => baja(row)} className="text-red-600 hover:underline">
                          <TrashBinIcon className="inline h-4 w-4" /> Baja
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
