/* NOMCONEXIA-UNIFY */
import { useEffect, useMemo, useState } from "react";
import { Circle, Marker, Popup } from "react-leaflet";
import Button from "../ui/button/Button";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Select from "../form/Select";
import { Modal } from "../ui/modal";
import { PlusIcon, TrashBinIcon } from "../../icons";
import MapaCarto from "../maps/MapaCarto";
import { iconMarcador, MEXICO_CENTER } from "../maps/leafletSafe";
import {
  GEOCERCA_TIPOS,
  RelojGeocerca,
  RelojGeocercaTipoPunto,
  relojService,
} from "../../services/relojService";

type Props = {
  idEmpresa: number;
  idEmpleado: number | null;
  idPersona?: number | null;
  idSucursal?: number | null;
};

type FormState = {
  nombre: string;
  latitud: string;
  longitud: string;
  radioMetros: string;
  precisionMaxMetros: string;
  tipoPunto: RelojGeocercaTipoPunto;
  requiereRostro: boolean;
  requiereDispositivo: boolean;
};

const emptyForm = (): FormState => ({
  nombre: "",
  latitud: "",
  longitud: "",
  radioMetros: "120",
  precisionMaxMetros: "50",
  tipoPunto: "PuntoEncuentro",
  requiereRostro: true,
  requiereDispositivo: true,
});

export default function EmpleadoGeocercasTab({ idEmpresa, idEmpleado, idPersona, idSucursal }: Props) {
  const [asignadas, setAsignadas] = useState<RelojGeocerca[]>([]);
  const [disponibles, setDisponibles] = useState<RelojGeocerca[]>([]);
  const [idCatalogo, setIdCatalogo] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm());

  const load = async () => {
    if (!idEmpleado || !idEmpresa) return;
    const cfg = await relojService.getEmpleadoConfig(idEmpleado, idEmpresa, idPersona);
    setAsignadas(cfg.geocercasAsignadas);
    const ids = new Set(cfg.geocercasAsignadas.map((g) => g.idGeocerca));
    setDisponibles(cfg.geocercasDisponibles.filter((g) => !ids.has(g.idGeocerca)));
  };

  useEffect(() => {
    setError("");
    setNotice("");
    setAsignadas([]);
    setDisponibles([]);
    setIdCatalogo("");
    if (!idEmpleado || !idEmpresa) return;
    setLoading(true);
    load()
      .catch((e) => setError(e instanceof Error ? e.message : "No se pudieron cargar las geocercas"))
      .finally(() => setLoading(false));
  }, [idEmpleado, idEmpresa, idPersona]);

  const lat = Number(form.latitud);
  const lng = Number(form.longitud);
  const radio = Number(form.radioMetros) || 120;
  const hasPoint = Number.isFinite(lat) && Number.isFinite(lng) && form.latitud !== "" && form.longitud !== "";
  const center = useMemo<[number, number]>(
    () => (hasPoint ? [lat, lng] : MEXICO_CENTER),
    [hasPoint, lat, lng]
  );
  const puntosVista = useMemo(
    () =>
      asignadas
        .filter((g) => Number.isFinite(g.latitud) && Number.isFinite(g.longitud))
        .map((g) => ({ latitud: g.latitud, longitud: g.longitud, radioMetros: g.radioMetros })),
    [asignadas]
  );

  if (!idEmpleado) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Guarda el empleado primero para asignarle geocercas (oficina, cliente o punto de ruta).
      </p>
    );
  }

  const asignarCatalogo = async () => {
    const idGeocerca = Number(idCatalogo);
    if (!idGeocerca) {
      setError("Selecciona una geocerca de sucursal o empresa");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await relojService.asignarGeocercaEmpleado(idEmpleado, {
        idEmpresa,
        idGeocerca,
        idPersona: idPersona || null,
        idSucursal: idSucursal ?? null,
      });
      setIdCatalogo("");
      await load();
      setNotice("Geocerca asignada. La app la incluirá en la sesión del empleado.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo asignar");
    } finally {
      setSaving(false);
    }
  };

  const crearPersonal = async () => {
    const latitud = Number(form.latitud);
    const longitud = Number(form.longitud);
    const radioMetros = Number(form.radioMetros);
    const precisionMaxMetros = Number(form.precisionMaxMetros);
    if (!form.nombre.trim()) {
      setError("El nombre es requerido");
      return;
    }
    if (!Number.isFinite(latitud) || !Number.isFinite(longitud)) {
      setError("Haz clic en el mapa o captura latitud y longitud");
      return;
    }
    if (radioMetros <= 0 || radioMetros > 5000) {
      setError("El radio debe estar entre 1 y 5000 metros");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await relojService.asignarGeocercaEmpleado(idEmpleado, {
        idEmpresa,
        idPersona: idPersona || null,
        idSucursal: idSucursal ?? null,
        nombre: form.nombre.trim(),
        latitud,
        longitud,
        radioMetros,
        precisionMaxMetros: precisionMaxMetros > 0 ? precisionMaxMetros : 50,
        tipoPunto: form.tipoPunto,
        requiereRostro: form.requiereRostro,
        requiereDispositivo: form.requiereDispositivo,
      });
      setOpen(false);
      setForm(emptyForm());
      await load();
      setNotice("Punto personal creado y asignado.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo crear la geocerca");
    } finally {
      setSaving(false);
    }
  };

  const quitar = async (row: RelojGeocerca) => {
    setError("");
    try {
      await relojService.quitarGeocercaEmpleado(idEmpleado, row.idGeocerca, idPersona);
      await load();
      setNotice("Geocerca desasignada.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo quitar");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Además de las oficinas de sucursal, puedes asignar puntos de ruta, clientes o casa. Solo esos
          radios autorizan la checada de esta persona.
        </p>
        <Button
          onClick={() => {
            setForm(emptyForm());
            setOpen(true);
          }}
        >
          <PlusIcon className="mr-2 h-5 w-5" />
          Nueva geocerca personal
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

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <Label>Asignar geocerca de sucursal o empresa</Label>
          <Select
            placeholder="Selecciona una geocerca"
            options={disponibles.map((g) => ({
              value: String(g.idGeocerca),
              label: `${g.nombre} · ${g.alcance || "Sucursal"}${g.tipoPunto ? ` · ${g.tipoPunto}` : ""}`,
            }))}
            value={idCatalogo}
            onChange={setIdCatalogo}
          />
        </div>
        <Button variant="outline" onClick={asignarCatalogo} disabled={saving || !idCatalogo}>
          Asignar
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Cargando geocercas…</p>
      ) : (
        <>
          <div className="h-64 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <MapaCarto
              key={`emp-geo-${idEmpleado}-${asignadas.length}`}
              puntosAjuste={puntosVista}
              zoom={puntosVista.length ? 14 : 5}
            >
              {asignadas.map((g) =>
                Number.isFinite(g.latitud) && Number.isFinite(g.longitud) ? (
                  <Circle
                    key={g.idGeocerca}
                    center={[g.latitud, g.longitud]}
                    radius={g.radioMetros}
                    pathOptions={{ color: "#7c3aed", fillColor: "#8b5cf6", fillOpacity: 0.18 }}
                  >
                    <Popup>
                      <div className="text-sm">
                        <strong>{g.nombre}</strong>
                        <div>
                          {g.tipoPunto || "Punto"} · {g.radioMetros} m
                        </div>
                      </div>
                    </Popup>
                  </Circle>
                ) : null
              )}
            </MapaCarto>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-600 dark:bg-white/5 dark:text-gray-300">
                <tr>
                  <th className="px-4 py-3">Punto</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Alcance</th>
                  <th className="px-4 py-3">Radio</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {asignadas.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      Sin geocercas personales. Asigna una oficina o crea un punto de ruta.
                    </td>
                  </tr>
                ) : (
                  asignadas.map((row) => (
                    <tr key={row.idGeocerca} className="border-t border-gray-100 dark:border-gray-800">
                      <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{row.nombre}</td>
                      <td className="px-4 py-3">{row.tipoPunto || "—"}</td>
                      <td className="px-4 py-3">{row.alcance || "Persona"}</td>
                      <td className="px-4 py-3">{row.radioMetros} m</td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" onClick={() => quitar(row)} className="text-red-600 hover:underline">
                          <TrashBinIcon className="inline h-4 w-4" /> Quitar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Modal isOpen={open} onClose={() => setOpen(false)} className="max-w-3xl p-6">
        <h3 className="mb-1 text-lg font-semibold text-gray-800 dark:text-white">Geocerca personal</h3>
        <p className="mb-4 text-sm text-gray-500">
          Clic en el mapa para el punto donde esta persona puede checar (cliente, ruta o casa).
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <Label>Nombre</Label>
            <Input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Cliente Norte / Punto de descarga"
            />
          </div>
          <div>
            <Label>Tipo de punto</Label>
            <Select
              options={GEOCERCA_TIPOS.map((t) => ({ value: t.value, label: t.label }))}
              value={form.tipoPunto}
              onChange={(v) => setForm({ ...form, tipoPunto: v as RelojGeocercaTipoPunto })}
            />
          </div>
          <div>
            <Label>Radio (metros)</Label>
            <Input
              type="number"
              min="1"
              max="5000"
              value={form.radioMetros}
              onChange={(e) => setForm({ ...form, radioMetros: e.target.value })}
            />
          </div>
          <div>
            <Label>Latitud</Label>
            <Input
              type="number"
              step="0.000001"
              value={form.latitud}
              onChange={(e) => setForm({ ...form, latitud: e.target.value })}
            />
          </div>
          <div>
            <Label>Longitud</Label>
            <Input
              type="number"
              step="0.000001"
              value={form.longitud}
              onChange={(e) => setForm({ ...form, longitud: e.target.value })}
            />
          </div>
        </div>
        <div className="mt-3 h-64 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
          {open ? (
            <MapaCarto
              key={`emp-new-${hasPoint ? "p" : "m"}`}
              center={center}
              zoom={hasPoint ? 16 : 5}
              puntosAjuste={hasPoint ? [{ latitud: lat, longitud: lng, radioMetros: radio }] : []}
              onPick={(nextLat, nextLng) =>
                setForm((prev) => ({
                  ...prev,
                  latitud: nextLat.toFixed(6),
                  longitud: nextLng.toFixed(6),
                }))
              }
            >
              {hasPoint ? (
                <>
                  <Marker position={[lat, lng]} icon={iconMarcador} />
                  <Circle
                    center={[lat, lng]}
                    radius={radio}
                    pathOptions={{ color: "#7c3aed", fillColor: "#8b5cf6", fillOpacity: 0.15 }}
                  />
                </>
              ) : null}
            </MapaCarto>
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-700 dark:text-gray-300">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.requiereRostro}
              onChange={(e) => setForm({ ...form, requiereRostro: e.target.checked })}
            />
            Requiere rostro
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.requiereDispositivo}
              onChange={(e) => setForm({ ...form, requiereDispositivo: e.target.checked })}
            />
            Requiere dispositivo
          </label>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={crearPersonal} disabled={saving}>
            {saving ? "Guardando…" : "Crear y asignar"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
