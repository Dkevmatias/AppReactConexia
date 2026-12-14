/* NOMCONEXIA-UNIFY */
import { useMemo, useState } from "react";
import Label from "../form/Label";
import Select from "../form/Select";
import EmpleadoGeocercasTab from "./EmpleadoGeocercasTab";
import EmpleadoHorarioTab from "./EmpleadoHorarioTab";
import RelojTurnosPanel from "./RelojTurnosPanel";
import { NomTurno, RelojPersonal } from "../../services/relojService";

type SubTab = "horario" | "geocercas" | "turnos";

type Props = {
  idEmpresa: number;
  idSucursal?: number;
  personal: RelojPersonal[];
};

function personaKeyOf(p: RelojPersonal) {
  return p.idEmpleado ? `e:${p.idEmpleado}` : `p:${p.idPersona}`;
}

export default function RelojEmpleadoConfigPanel({ idEmpresa, idSucursal, personal }: Props) {
  const [sub, setSub] = useState<SubTab>("horario");
  const [personaKey, setPersonaKey] = useState("");
  const [turnos, setTurnos] = useState<NomTurno[]>([]);

  const personas = useMemo(() => {
    const list =
      idSucursal == null
        ? personal
        : personal.filter((p) => p.idSucursal === idSucursal || !p.idSucursal);
    return [...list].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }, [personal, idSucursal]);

  const seleccionado = useMemo(() => {
    const [tipo, raw] = personaKey.split(":");
    const id = Number(raw);
    if (tipo === "e") return personas.find((p) => p.idEmpleado === id);
    if (tipo === "p") return personas.find((p) => p.idPersona === id);
    return personas.find((p) => personaKeyOf(p) === personaKey);
  }, [personaKey, personas]);

  const idEmpleado = seleccionado?.idEmpleado ?? null;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label>Empleado</Label>
            <Select
              placeholder="Selecciona a quién configurar"
              options={personas.map((p) => ({
                value: personaKeyOf(p),
                label: `${p.nombre}${p.idEmpleado ? ` · #${p.idEmpleado}` : ""}${p.vinculado || p.idPersona ? "" : " · sin persona"}`,
              }))}
              value={personaKey}
              onChange={setPersonaKey}
            />
          </div>
          <div className="flex items-end">
            {seleccionado ? (
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Sucursal {seleccionado.idSucursal}
                {seleccionado.dispositivoActivo ? " · dispositivo listo" : " · sin dispositivo"}
                {seleccionado.plantillaVigente ? " · rostro enrolado" : ""}
              </p>
            ) : (
              <p className="text-sm text-gray-500">
                Elige al empleado para asignarle turno, horario y geocercas de ruta.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
        {(
          [
            ["horario", "Horarios"],
            ["geocercas", "Geocercas"],
            ["turnos", "Catálogo de turnos"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSub(key)}
            className={`px-4 py-2 text-sm font-medium ${
              sub === key ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {sub === "turnos" && (
        <RelojTurnosPanel idEmpresa={idEmpresa} onChange={setTurnos} />
      )}

      {sub === "horario" && !seleccionado && (
        <p className="text-sm text-gray-500">Selecciona un empleado para ver o asignar su horario.</p>
      )}
      {sub === "horario" && seleccionado && !idEmpleado && (
        <p className="text-sm text-amber-800 dark:text-amber-200">
          Esta persona no está ligada a un empleado de nómina. Vincula IdEmpleado en Dispositivos y
          personal para poder guardar horarios.
        </p>
      )}
      {sub === "horario" && idEmpleado != null && (
        <EmpleadoHorarioTab
          idEmpresa={idEmpresa}
          idEmpleado={idEmpleado}
          turnos={turnos.length ? turnos : undefined}
        />
      )}

      {sub === "geocercas" && !seleccionado && (
        <p className="text-sm text-gray-500">Selecciona un empleado para asignarle geocercas de ruta o cliente.</p>
      )}
      {sub === "geocercas" && seleccionado && !idEmpleado && (
        <p className="text-sm text-amber-800 dark:text-amber-200">
          Se necesita el empleado de nómina para asignar geocercas personales.
        </p>
      )}
      {sub === "geocercas" && idEmpleado != null && (
        <EmpleadoGeocercasTab
          idEmpresa={idEmpresa}
          idEmpleado={idEmpleado}
          idPersona={seleccionado?.idPersona ?? null}
          idSucursal={seleccionado?.idSucursal ?? idSucursal ?? null}
        />
      )}
    </div>
  );
}
