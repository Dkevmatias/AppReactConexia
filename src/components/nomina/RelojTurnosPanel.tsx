/* NOMCONEXIA-UNIFY */
import { useEffect, useState } from "react";
import Button from "../ui/button/Button";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import { PlusIcon, PencilIcon, TrashBinIcon } from "../../icons";
import { horaToApi, horaToInput } from "../../services/politicaRetardoService";
import { NomTurno, NomTurnoSave, relojService } from "../../services/relojService";

type Props = {
  idEmpresa: number;
  onChange?: (turnos: NomTurno[]) => void;
};

type FormState = {
  idTurno?: number;
  nombre: string;
  horaEntrada: string;
  horaSalida: string;
  toleranciaMinutos: string;
  minutosFalta: string;
  activo: boolean;
};

const emptyForm = (): FormState => ({
  nombre: "",
  horaEntrada: "08:30",
  horaSalida: "17:30",
  toleranciaMinutos: "10",
  minutosFalta: "60",
  activo: true,
});

export default function RelojTurnosPanel({ idEmpresa, onChange }: Props) {
  const [rows, setRows] = useState<NomTurno[]>([]);
  const [form, setForm] = useState<FormState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    const data = await relojService.getTurnos(idEmpresa, false);
    setRows(data);
    onChange?.(data);
  };

  useEffect(() => {
    setLoading(true);
    setError("");
    setForm(null);
    load()
      .catch((e) => setError(e instanceof Error ? e.message : "No se pudieron cargar los turnos"))
      .finally(() => setLoading(false));
  }, [idEmpresa]);

  const toSave = (f: FormState): NomTurnoSave => ({
    idEmpresa,
    nombre: f.nombre.trim(),
    horaEntrada: horaToApi(f.horaEntrada),
    horaSalida: horaToApi(f.horaSalida),
    toleranciaMinutos: Number(f.toleranciaMinutos) || 0,
    minutosFalta: Number(f.minutosFalta) || 60,
    activo: f.activo,
  });

  const guardar = async () => {
    if (!form?.nombre.trim()) {
      setError("El nombre del turno es requerido");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await relojService.saveTurno(toSave(form), form.idTurno);
      setForm(null);
      await load();
      setNotice("Turno guardado. Ya se puede asignar a cualquier empleado.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar el turno");
    } finally {
      setSaving(false);
    }
  };

  const editar = (row: NomTurno) => {
    setForm({
      idTurno: row.idTurno,
      nombre: row.nombre,
      horaEntrada: horaToInput(row.horaEntrada),
      horaSalida: horaToInput(row.horaSalida),
      toleranciaMinutos: String(row.toleranciaMinutos),
      minutosFalta: String(row.minutosFalta),
      activo: row.activo,
    });
  };

  const baja = async (row: NomTurno) => {
    setError("");
    try {
      await relojService.bajaTurno(row.idTurno);
      await load();
      setNotice("Turno dado de baja.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo dar de baja");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Catálogo de la empresa (Matutino, Vespertino, Ruta). Los horarios del empleado copian estas
          horas y se pueden ajustar por persona.
        </p>
        <Button onClick={() => setForm(emptyForm())}>
          <PlusIcon className="mr-2 h-5 w-5" />
          Nuevo turno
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
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-gray-800 dark:bg-white/5">
          <div className="sm:col-span-2 lg:col-span-1">
            <Label>Nombre</Label>
            <Input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Matutino"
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
              value={form.toleranciaMinutos}
              onChange={(e) => setForm({ ...form, toleranciaMinutos: e.target.value })}
            />
          </div>
          <div>
            <Label>Falta a los (min)</Label>
            <Input
              type="number"
              min="1"
              value={form.minutosFalta}
              onChange={(e) => setForm({ ...form, minutosFalta: e.target.value })}
            />
          </div>
          <div className="flex items-end gap-2">
            <label className="mb-2 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={form.activo}
                onChange={(e) => setForm({ ...form, activo: e.target.checked })}
              />
              Activo
            </label>
          </div>
          <div className="flex items-end justify-end gap-2 sm:col-span-2 lg:col-span-3">
            <Button variant="outline" onClick={() => setForm(null)}>
              Cancelar
            </Button>
            <Button onClick={guardar} disabled={saving}>
              {saving ? "Guardando…" : "Guardar turno"}
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">Cargando turnos…</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600 dark:bg-white/5 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3">Turno</th>
                <th className="px-4 py-3">Horario</th>
                <th className="px-4 py-3">Tolerancia / falta</th>
                <th className="px-4 py-3">Estatus</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    No hay turnos. Crea Matutino / Vespertino para reutilizarlos en todo el personal.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.idTurno} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{row.nombre}</td>
                    <td className="px-4 py-3">
                      {horaToInput(row.horaEntrada)}–{horaToInput(row.horaSalida)}
                      {row.cruzaMedianoche ? " · nocturno" : ""}
                    </td>
                    <td className="px-4 py-3">
                      {row.toleranciaMinutos} min · falta {row.minutosFalta} min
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
