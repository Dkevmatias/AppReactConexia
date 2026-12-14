/** Config de sucursal operativa (fallback si aún no hay catálogo de almacenes). */
export type SucursalOperativaConfig = {
  nombre: string;
  almacenes: string[];
};

/**
 * idSucursal → nombre + almacenes SAP del usuario.
 * 1 Tuxtla · 2 Arriaga · 3 Tapachula · 4 Espinal · 5 Comitán
 */
export const SUCURSAL_POR_ID: Record<number, SucursalOperativaConfig> = {
  1: { nombre: "TUXTLA", almacenes: ["AM1TX01", "AM1TX05"] },
  2: { nombre: "ARRIAGA", almacenes: ["AM2AR01"] },
  3: { nombre: "TAPACHULA", almacenes: ["AM3TA01"] },
  4: { nombre: "ESPINAL", almacenes: ["AM4ES01"] },
  5: { nombre: "COMITAN", almacenes: ["AM5CO01"] },
};

/** idRol Administración (1) y Gerencia (13): ven todos los almacenes. */
export const ROLES_TODOS_ALMACENES: readonly number[] = [1, 13];

export function puedeVerTodosAlmacenes(
  idRol: number | null | undefined,
): boolean {
  return idRol != null && ROLES_TODOS_ALMACENES.includes(idRol);
}

export function origenesTodasSucursalesFallback(): string[] {
  return Object.values(SUCURSAL_POR_ID).flatMap((s) => [...s.almacenes]);
}

/** Empresas que se listan en combos (Codialub=1, Codial=2). */
export const IDS_EMPRESAS_COMBO = [1, 2] as const;

export function empresaVisibleEnCombo(
  idEmpresa: number | null | undefined,
): boolean {
  return (
    idEmpresa != null &&
    (IDS_EMPRESAS_COMBO as readonly number[]).includes(idEmpresa)
  );
}

export function configSucursalPorId(
  idSucursal: number | null | undefined,
): SucursalOperativaConfig | null {
  if (idSucursal == null || idSucursal <= 0) return null;
  return SUCURSAL_POR_ID[idSucursal] ?? null;
}

function sinAcentos(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function sameCode(a: string, b: string): boolean {
  return sinAcentos(a) === sinAcentos(b);
}

/** Etiqueta UI: "TUXTLA · AM1TX01" */
export function etiquetaSucursalAlmacen(
  sucursal: string | null | undefined,
  almacen: string | null | undefined,
): string {
  const s = (sucursal ?? "").trim();
  const a = (almacen ?? "").trim();
  if (s && a) return `${s} · ${a}`;
  return s || a || "—";
}

/** ¿La fila pertenece a la sucursal del usuario (por almacén o nombre)? */
export function perteneceASucursalUsuario(
  row: { sucursal?: string | null; almacen?: string | null },
  idSucursal: number | null | undefined,
): boolean {
  const cfg = configSucursalPorId(idSucursal);
  if (!cfg) return false;
  const alm = (row.almacen ?? "").trim();
  if (alm && cfg.almacenes.some((a) => sameCode(a, alm))) return true;
  const suc = (row.sucursal ?? "").trim();
  if (!suc) return false;
  const nombreCfg = sinAcentos(cfg.nombre);
  const nombreRow = sinAcentos(suc);
  return nombreRow === nombreCfg || nombreRow.includes(nombreCfg);
}
