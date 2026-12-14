/* NOMCONEXIA-UNIFY */
import { api, asArray, apiError } from "./apiServices";

export type RelojGeocercaAlcance = "Sucursal" | "Persona" | "Empresa";
export type RelojGeocercaTipoPunto = "Oficina" | "PuntoEncuentro" | "Cliente" | "Ruta" | "Casa";

export interface RelojGeocerca {
  idGeocerca: number;
  idEmpresa: number;
  idSucursal?: number | null;
  nombre: string;
  latitud: number;
  longitud: number;
  radioMetros: number;
  precisionMaxMetros: number;
  requiereRostro: boolean;
  requiereDispositivo: boolean;
  activo: boolean;
  fechaAlta: string;
  alcance?: RelojGeocercaAlcance | string | null;
  tipoPunto?: RelojGeocercaTipoPunto | string | null;
  idAsignacion?: number | null;
  idEmpleado?: number | null;
  idPersona?: number | null;
}

export interface RelojGeocercaSave {
  idEmpresa: number;
  idSucursal?: number | null;
  nombre: string;
  latitud: number;
  longitud: number;
  radioMetros: number;
  precisionMaxMetros: number;
  requiereRostro: boolean;
  requiereDispositivo: boolean;
  activo: boolean;
  alcance?: RelojGeocercaAlcance;
  tipoPunto?: RelojGeocercaTipoPunto;
}

export interface RelojDispositivo {
  idDispositivo: number;
  idPersona?: number | null;
  idEmpresa: number;
  alias?: string | null;
  nombrePersona?: string | null;
  plataforma: string;
  estatus: string;
  asignado: boolean;
  fechaAlta: string;
  fechaRevocacion?: string | null;
}

export interface RelojDispositivoSave {
  idPersona?: number | null;
  idEmpleado?: number | null;
  idEmpresa?: number | null;
  idSucursal?: number | null;
  idDispositivo?: number | null;
  alias?: string | null;
  identificadorDispositivo?: string | null;
  plataforma: "Android" | "iOS";
}

export interface RelojSucursal {
  idSucursal: number;
  nombre: string;
  personas: number;
  geocercasActivas: number;
}

export interface RelojPersonal {
  idPersona: number;
  idEmpleado?: number | null;
  nombre: string;
  idEmpresa: number;
  idSucursal: number;
  email?: string | null;
  tieneUsuario: boolean;
  dispositivoActivo: boolean;
  plantillaVigente: boolean;
  consentimientoAceptado: boolean;
  idDispositivoActivo?: number | null;
  idPlantillaVigente?: number | null;
  vinculado?: boolean;
  numeroEmpleado?: string | null;
  nombrePersona?: string | null;
}

export interface RelojChecada {
  idChecada: number;
  idPersona: number;
  nombrePersona?: string | null;
  idEmpresa: number;
  idSucursal: number;
  idDispositivo: number;
  idPlantilla: number;
  idGeocerca: number;
  geocercaNombre?: string | null;
  tipo: string;
  fechaServidor: string;
  fechaDispositivo?: string | null;
  latitud: number;
  longitud: number;
  precisionMetros: number;
  scoreRostro: number;
  pruebaVidaOk: boolean;
  idChecadaPareja?: number | null;
}

export interface RelojIntento {
  idIntento: number;
  idPersona?: number | null;
  idDispositivo?: number | null;
  tipoIntentado: string;
  fechaServidor: string;
  latitud?: number | null;
  longitud?: number | null;
  precisionMetros?: number | null;
  scoreRostro?: number | null;
  pruebaVidaOk: boolean;
  resultado: string;
  motivo?: string | null;
  idChecada?: number | null;
}

export interface NomTurno {
  idTurno: number;
  idEmpresa: number;
  nombre: string;
  horaEntrada: string;
  horaSalida: string;
  cruzaMedianoche: boolean;
  toleranciaMinutos: number;
  minutosFalta: number;
  activo: boolean;
  fechaAlta?: string;
}

export interface NomTurnoSave {
  idEmpresa: number;
  nombre: string;
  horaEntrada: string;
  horaSalida: string;
  toleranciaMinutos: number;
  minutosFalta: number;
  activo: boolean;
}

export interface NomHorarioEmpleado {
  idHorario: number;
  idEmpleado: number;
  idEmpresa: number;
  idTurno?: number | null;
  nombre?: string | null;
  turnoNombre?: string | null;
  diasSemana: string;
  horaEntrada: string;
  horaSalida: string;
  cruzaMedianoche: boolean;
  toleranciaMinutos: number;
  minutosFalta: number;
  vigenteDesde?: string | null;
  vigenteHasta?: string | null;
  activo: boolean;
  fechaAlta?: string;
}

export interface NomHorarioSave {
  idEmpleado: number;
  idEmpresa: number;
  idTurno?: number | null;
  nombre?: string | null;
  diasSemana: string;
  horaEntrada: string;
  horaSalida: string;
  toleranciaMinutos: number;
  minutosFalta: number;
  vigenteDesde?: string | null;
  vigenteHasta?: string | null;
  activo: boolean;
}

export interface RelojGeocercaAsignarSave {
  idEmpresa: number;
  idGeocerca?: number | null;
  idPersona?: number | null;
  idSucursal?: number | null;
  nombre?: string;
  latitud?: number;
  longitud?: number;
  radioMetros?: number;
  precisionMaxMetros?: number;
  requiereRostro?: boolean;
  requiereDispositivo?: boolean;
  tipoPunto?: RelojGeocercaTipoPunto;
  vigenteDesde?: string | null;
  vigenteHasta?: string | null;
}

export interface RelojEmpleadoConfig {
  idEmpleado: number;
  idEmpresa: number;
  idPersona?: number | null;
  turnos: NomTurno[];
  horarios: NomHorarioEmpleado[];
  geocercasAsignadas: RelojGeocerca[];
  geocercasDisponibles: RelojGeocerca[];
}

export const DIAS_SEMANA = [
  { i: 0, corto: "L", label: "Lun" },
  { i: 1, corto: "M", label: "Mar" },
  { i: 2, corto: "X", label: "Mié" },
  { i: 3, corto: "J", label: "Jue" },
  { i: 4, corto: "V", label: "Vie" },
  { i: 5, corto: "S", label: "Sáb" },
  { i: 6, corto: "D", label: "Dom" },
] as const;

export const DIAS_SEMANA_DEFAULT = "1111100";

export const GEOCERCA_TIPOS: { value: RelojGeocercaTipoPunto; label: string }[] = [
  { value: "Oficina", label: "Oficina" },
  { value: "PuntoEncuentro", label: "Punto de encuentro" },
  { value: "Cliente", label: "Cliente" },
  { value: "Ruta", label: "Ruta" },
  { value: "Casa", label: "Casa" },
];

export function diasSemanaToFlags(value?: string | null): boolean[] {
  const s = String(value || DIAS_SEMANA_DEFAULT)
    .padEnd(7, "0")
    .slice(0, 7);
  return [...s].map((c) => c === "1");
}

export function flagsToDiasSemana(flags: boolean[]): string {
  const s = flags
    .slice(0, 7)
    .concat(Array(7).fill(false))
    .slice(0, 7)
    .map((f) => (f ? "1" : "0"))
    .join("");
  return s === "0000000" ? DIAS_SEMANA_DEFAULT : s;
}

export function etiquetaDiasSemana(value?: string | null): string {
  const flags = diasSemanaToFlags(value);
  const on = DIAS_SEMANA.filter((d) => flags[d.i]).map((d) => d.label);
  if (on.length === 7) return "Todos los días";
  if (flags[0] && flags[1] && flags[2] && flags[3] && flags[4] && !flags[5] && !flags[6]) {
    return "Lun–Vie";
  }
  return on.length ? on.join(", ") : "Sin días";
}

async function readOk<T>(res: { status: number; data: T }, fallback: string): Promise<T> {
  if (res.status === 404) throw new Error(apiError(res.data, fallback));
  if (res.status >= 400) throw new Error(apiError(res.data, fallback));
  return res.data;
}

export const relojService = {
  getGeocercas: async (idEmpresa: number, idSucursal?: number, soloActivas = false): Promise<RelojGeocerca[]> => {
    const res = await api.get<RelojGeocerca[]>("/api/Reloj/geocercas", {
      params: { idEmpresa, idSucursal, soloActivas },
    });
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudieron cargar las geocercas"));
    return asArray<RelojGeocerca>(res.data);
  },

  saveGeocerca: async (dto: RelojGeocercaSave, id?: number): Promise<RelojGeocerca> => {
    const res = id
      ? await api.put<RelojGeocerca>(`/api/Reloj/geocercas/${id}`, dto)
      : await api.post<RelojGeocerca>("/api/Reloj/geocercas", dto);
    return readOk(res, "No se pudo guardar la geocerca");
  },

  getSucursales: async (idEmpresa: number): Promise<RelojSucursal[]> => {
    const res = await api.get<RelojSucursal[]>("/api/Reloj/sucursales", { params: { idEmpresa } });
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudieron cargar las sucursales"));
    return asArray<RelojSucursal>(res.data);
  },

  getPersonal: async (idEmpresa: number, idSucursal?: number): Promise<RelojPersonal[]> => {
    const res = await api.get<RelojPersonal[]>("/api/Reloj/personal", {
      params: { idEmpresa, idSucursal },
    });
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudo cargar el personal del reloj"));
    return asArray<RelojPersonal>(res.data);
  },

  getDispositivos: async (opts: { idEmpresa?: number; idPersona?: number }): Promise<RelojDispositivo[]> => {
    const res = await api.get<RelojDispositivo[]>("/api/Reloj/dispositivos", { params: opts });
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudieron cargar los dispositivos"));
    return asArray<RelojDispositivo>(res.data);
  },

  autorizarDispositivo: async (dto: RelojDispositivoSave): Promise<RelojDispositivo> => {
    const res = await api.post<RelojDispositivo>("/api/Reloj/dispositivos", dto);
    return readOk(res, "No se pudo guardar el dispositivo");
  },

  asignarDispositivo: async (
    id: number,
    dto: { idPersona?: number | null; idEmpleado?: number | null; idEmpresa?: number; idSucursal?: number }
  ): Promise<RelojDispositivo> => {
    const res = await api.post<RelojDispositivo>(`/api/Reloj/dispositivos/${id}/asignar`, dto);
    return readOk(res, "No se pudo asignar el dispositivo");
  },

  revocarDispositivo: async (id: number): Promise<void> => {
    const res = await api.post(`/api/Reloj/dispositivos/${id}/revocar`);
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudo revocar el dispositivo"));
  },

  enrollarPlantilla: async (dto: {
    idPersona?: number | null;
    idEmpleado?: number | null;
    idEmpresa?: number;
    idSucursal?: number;
    vectorCifradoBase64: string;
    versionModelo?: string;
  }): Promise<{ idPlantilla: number }> => {
    const res = await api.post<{ idPlantilla: number }>("/api/Reloj/plantillas", {
      ...dto,
      versionModelo: dto.versionModelo || "web-rh-1.0",
    });
    return readOk(res, "No se pudo guardar la plantilla facial");
  },

  bajaPlantilla: async (id: number): Promise<void> => {
    const res = await api.post(`/api/Reloj/plantillas/${id}/baja`);
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudo dar de baja la plantilla"));
  },

  getChecadas: async (params: {
    idEmpresa?: number;
    idSucursal?: number;
    idPersona?: number;
    desde?: string;
    hasta?: string;
  }): Promise<RelojChecada[]> => {
    const res = await api.get<RelojChecada[]>("/api/Reloj/checadas", { params });
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudieron cargar las checadas"));
    return asArray<RelojChecada>(res.data);
  },

  getIntentos: async (params: {
    idEmpresa?: number;
    idSucursal?: number;
    idPersona?: number;
    desde?: string;
    hasta?: string;
  }): Promise<RelojIntento[]> => {
    const res = await api.get<RelojIntento[]>("/api/Reloj/intentos", { params });
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudieron cargar los intentos"));
    return asArray<RelojIntento>(res.data);
  },

  getTurnos: async (idEmpresa: number, soloActivos = false): Promise<NomTurno[]> => {
    const res = await api.get<NomTurno[]>("/api/Reloj/turnos", { params: { idEmpresa, soloActivos } });
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudieron cargar los turnos"));
    return asArray<NomTurno>(res.data);
  },

  saveTurno: async (dto: NomTurnoSave, id?: number): Promise<NomTurno> => {
    const res = id
      ? await api.put<NomTurno>(`/api/Reloj/turnos/${id}`, dto)
      : await api.post<NomTurno>("/api/Reloj/turnos", dto);
    return readOk(res, "No se pudo guardar el turno");
  },

  bajaTurno: async (id: number): Promise<void> => {
    const res = await api.post(`/api/Reloj/turnos/${id}/baja`);
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudo dar de baja el turno"));
  },

  getEmpleadoConfig: async (
    idEmpleado: number,
    idEmpresa: number,
    idPersona?: number | null
  ): Promise<RelojEmpleadoConfig> => {
    const res = await api.get<RelojEmpleadoConfig>(`/api/Reloj/empleados/${idEmpleado}/configuracion`, {
      params: { idEmpresa, idPersona: idPersona || undefined },
    });
    const data = await readOk(res, "No se pudo cargar la configuración del empleado");
    return {
      idEmpleado: data.idEmpleado ?? idEmpleado,
      idEmpresa: data.idEmpresa ?? idEmpresa,
      idPersona: data.idPersona ?? idPersona ?? null,
      turnos: asArray<NomTurno>(data.turnos),
      horarios: asArray<NomHorarioEmpleado>(data.horarios),
      geocercasAsignadas: asArray<RelojGeocerca>(data.geocercasAsignadas),
      geocercasDisponibles: asArray<RelojGeocerca>(data.geocercasDisponibles),
    };
  },

  getHorarios: async (idEmpleado: number, idEmpresa: number): Promise<NomHorarioEmpleado[]> => {
    const res = await api.get<NomHorarioEmpleado[]>(`/api/Reloj/empleados/${idEmpleado}/horarios`, {
      params: { idEmpresa },
    });
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudieron cargar los horarios"));
    return asArray<NomHorarioEmpleado>(res.data);
  },

  saveHorario: async (idEmpleado: number, dto: NomHorarioSave, id?: number): Promise<NomHorarioEmpleado> => {
    const res = id
      ? await api.put<NomHorarioEmpleado>(`/api/Reloj/horarios/${id}`, dto)
      : await api.post<NomHorarioEmpleado>(`/api/Reloj/empleados/${idEmpleado}/horarios`, dto);
    return readOk(res, "No se pudo guardar el horario");
  },

  bajaHorario: async (id: number): Promise<void> => {
    const res = await api.post(`/api/Reloj/horarios/${id}/baja`);
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudo dar de baja el horario"));
  },

  getGeocercasEmpleado: async (
    idEmpleado: number,
    idEmpresa: number,
    idPersona?: number | null
  ): Promise<RelojGeocerca[]> => {
    const res = await api.get<RelojGeocerca[]>(`/api/Reloj/empleados/${idEmpleado}/geocercas`, {
      params: { idEmpresa, idPersona: idPersona || undefined },
    });
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudieron cargar las geocercas del empleado"));
    return asArray<RelojGeocerca>(res.data);
  },

  asignarGeocercaEmpleado: async (
    idEmpleado: number,
    dto: RelojGeocercaAsignarSave
  ): Promise<{ idGeocerca: number; idAsignacion: number }> => {
    const res = await api.post<{ idGeocerca: number; idAsignacion: number }>(
      `/api/Reloj/empleados/${idEmpleado}/geocercas`,
      dto
    );
    return readOk(res, "No se pudo asignar la geocerca");
  },

  quitarGeocercaEmpleado: async (
    idEmpleado: number,
    idGeocerca: number,
    idPersona?: number | null
  ): Promise<void> => {
    const res = await api.delete(`/api/Reloj/empleados/${idEmpleado}/geocercas/${idGeocerca}`, {
      params: { idPersona: idPersona || undefined },
    });
    if (res.status >= 400) throw new Error(apiError(res.data, "No se pudo quitar la geocerca"));
  },
};
