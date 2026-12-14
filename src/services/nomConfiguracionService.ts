/* NOMCONEXIA-UNIFY */
import { api, asArray, apiError } from "./apiServices";

export interface RolPortal {
  idRol: number;
  nombre: string;
}

export interface PersonaPortal {
  idPersona: number;
  nombre: string;
  aPaterno?: string | null;
  aMaterno?: string | null;
  fullName?: string | null;
  email?: string | null;
  telefono?: string | null;
  idEmpresa: number;
  idSucursal: number;
  cardCode?: string | null;
  activo: boolean;
  tieneUsuario: boolean;
  idEmpleado?: number | null;
}

export interface UsuarioPortal {
  idUsuario: number;
  nombre: string;
  aPaterno?: string | null;
  aMaterno?: string | null;
  username?: string | null;
  email: string;
  idPersona: number;
  nombrePersona?: string | null;
  idRol: number;
  nombreRol?: string | null;
  activo: boolean;
  idEmpresa: number;
  idSucursal: number;
}

export interface PersonaPortalCreate {
  nombre: string;
  aPaterno?: string | null;
  aMaterno?: string | null;
  email?: string | null;
  telefono?: string | null;
  idEmpresa: number;
  idSucursal: number;
  cardCode?: string | null;
}

export interface UsuarioPortalCreate {
  idPersona: number;
  nombre: string;
  aPaterno?: string | null;
  aMaterno?: string | null;
  username?: string | null;
  email: string;
  password: string;
  idRol: number;
  activo: boolean;
}

export interface PersonaUsuarioCreate extends PersonaPortalCreate {
  email: string;
  username?: string | null;
  password: string;
  idRol: number;
  activo: boolean;
}

function readOk<T>(res: { status: number; data: T }, fallback: string): T {
  if (res.status >= 400) throw new Error(apiError(res.data, fallback));
  return res.data;
}

export const nomConfiguracionService = {
  getRoles: async (): Promise<RolPortal[]> => {
    const res = await api.get<RolPortal[]>("/api/NomConfiguraciones/roles");
    return asArray<RolPortal>(readOk(res, "No se pudieron cargar los roles"));
  },

  getPersonas: async (idEmpresa?: number): Promise<PersonaPortal[]> => {
    const res = await api.get<PersonaPortal[]>("/api/NomConfiguraciones/personas", {
      params: idEmpresa ? { idEmpresa } : {},
    });
    return asArray<PersonaPortal>(readOk(res, "No se pudieron cargar las personas"));
  },

  getUsuarios: async (idEmpresa?: number): Promise<UsuarioPortal[]> => {
    const res = await api.get<UsuarioPortal[]>("/api/NomConfiguraciones/usuarios", {
      params: idEmpresa ? { idEmpresa } : {},
    });
    return asArray<UsuarioPortal>(readOk(res, "No se pudieron cargar los usuarios"));
  },

  crearPersona: async (dto: PersonaPortalCreate): Promise<PersonaPortal> => {
    const res = await api.post<PersonaPortal>("/api/NomConfiguraciones/personas", dto);
    return readOk(res, "No se pudo crear la persona");
  },

  crearUsuario: async (dto: UsuarioPortalCreate): Promise<UsuarioPortal> => {
    const res = await api.post<UsuarioPortal>("/api/NomConfiguraciones/usuarios", dto);
    return readOk(res, "No se pudo crear el usuario");
  },

  crearPersonaUsuario: async (dto: PersonaUsuarioCreate): Promise<{ idPersona: number; idUsuario: number }> => {
    const res = await api.post<{ idPersona: number; idUsuario: number }>(
      "/api/NomConfiguraciones/persona-usuario",
      dto
    );
    return readOk(res, "No se pudo registrar persona y usuario");
  },
};
