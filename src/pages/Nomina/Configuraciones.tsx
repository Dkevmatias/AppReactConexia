/* NOMCONEXIA-UNIFY */
import { useEffect, useState } from "react";
import Button from "../../components/ui/button/Button";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import { Modal } from "../../components/ui/modal";
import { empresaService, Empresa } from "../../services/empresaService";
import {
  nomConfiguracionService,
  PersonaPortal,
  PersonaUsuarioCreate,
  RolPortal,
  UsuarioPortal,
} from "../../services/nomConfiguracionService";

type Tab = "alta" | "personas" | "usuarios";

const emptyAlta = (idEmpresa: number): PersonaUsuarioCreate => ({
  nombre: "",
  aPaterno: "",
  aMaterno: "",
  email: "",
  telefono: "",
  idEmpresa,
  idSucursal: 0,
  cardCode: "",
  username: "",
  password: "",
  idRol: 0,
  activo: true,
});

export default function Configuraciones() {
  const [tab, setTab] = useState<Tab>("alta");
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [idEmpresa, setIdEmpresa] = useState(0);
  const [roles, setRoles] = useState<RolPortal[]>([]);
  const [personas, setPersonas] = useState<PersonaPortal[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioPortal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [alta, setAlta] = useState<PersonaUsuarioCreate>(emptyAlta(0));
  const [openUsuario, setOpenUsuario] = useState(false);
  const [usuarioForm, setUsuarioForm] = useState({
    idPersona: 0,
    nombre: "",
    email: "",
    username: "",
    password: "",
    idRol: 0,
    activo: true,
  });

  useEffect(() => {
    Promise.all([empresaService.getEmpresas(), nomConfiguracionService.getRoles()])
      .then(([emps, rolesList]) => {
        const activas = emps.filter((e) => e.activo !== false);
        setEmpresas(activas);
        setRoles(rolesList);
        const first = activas[0]?.idEmpresa ?? 0;
        setIdEmpresa(first);
        setAlta(emptyAlta(first));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "No se pudo cargar"))
      .finally(() => setLoading(false));
  }, []);

  const loadListas = async (empresa: number) => {
    const [p, u] = await Promise.all([
      nomConfiguracionService.getPersonas(empresa || undefined),
      nomConfiguracionService.getUsuarios(empresa || undefined),
    ]);
    setPersonas(p);
    setUsuarios(u);
  };

  useEffect(() => {
    if (!idEmpresa && empresas.length === 0) return;
    setError("");
    loadListas(idEmpresa).catch((e) => setError(e instanceof Error ? e.message : "No se pudieron cargar listas"));
  }, [idEmpresa]);

  const guardarAlta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alta.nombre.trim() || !alta.email.trim() || !alta.password || !alta.idRol || !alta.idEmpresa) {
      setError("Nombre, correo, contraseña, rol y empresa son obligatorios.");
      return;
    }
    if (alta.password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await nomConfiguracionService.crearPersonaUsuario({
        ...alta,
        username: alta.username?.trim() || alta.email.trim(),
      });
      setNotice(`Se registró a ${alta.nombre} ${alta.aPaterno ?? ""} con acceso al portal.`);
      setAlta(emptyAlta(idEmpresa));
      await loadListas(idEmpresa);
      setTab("usuarios");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo registrar");
    } finally {
      setSaving(false);
    }
  };

  const abrirUsuario = (p?: PersonaPortal) => {
    setUsuarioForm({
      idPersona: p?.idPersona ?? 0,
      nombre: p?.fullName || p?.nombre || "",
      email: p?.email || "",
      username: p?.email || "",
      password: "",
      idRol: roles[0]?.idRol ?? 0,
      activo: true,
    });
    setOpenUsuario(true);
    setError("");
  };

  const guardarUsuario = async () => {
    if (!usuarioForm.idPersona || !usuarioForm.email.trim() || !usuarioForm.password || !usuarioForm.idRol) {
      setError("Persona, correo, contraseña y rol son obligatorios.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await nomConfiguracionService.crearUsuario({
        ...usuarioForm,
        username: usuarioForm.username.trim() || usuarioForm.email.trim(),
      });
      setNotice("Usuario creado.");
      setOpenUsuario(false);
      await loadListas(idEmpresa);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el usuario");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">Configuraciones</h1>
        <p className="mt-1 max-w-3xl text-gray-500 dark:text-gray-400">
          Alta de persona y usuario del portal. El reloj y el checador usan la persona vinculada al empleado de nómina.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-200">
          {notice}
        </div>
      )}

      <div className="max-w-sm">
        <Label>Empresa</Label>
        <Select
          options={empresas.map((e) => ({ value: String(e.idEmpresa), label: e.nombre }))}
          value={idEmpresa ? String(idEmpresa) : ""}
          onChange={(v) => {
            const id = Number(v) || 0;
            setIdEmpresa(id);
            setAlta((prev) => ({ ...prev, idEmpresa: id }));
          }}
        />
      </div>

      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
        {(
          [
            ["alta", "Alta persona + usuario"],
            ["personas", "Personas"],
            ["usuarios", "Usuarios"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm font-medium ${
              tab === key ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "alta" && (
        <form onSubmit={guardarAlta} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <Label>Nombre *</Label>
              <Input value={alta.nombre} onChange={(e) => setAlta({ ...alta, nombre: e.target.value })} />
            </div>
            <div>
              <Label>Primer apellido</Label>
              <Input value={alta.aPaterno || ""} onChange={(e) => setAlta({ ...alta, aPaterno: e.target.value })} />
            </div>
            <div>
              <Label>Segundo apellido</Label>
              <Input value={alta.aMaterno || ""} onChange={(e) => setAlta({ ...alta, aMaterno: e.target.value })} />
            </div>
            <div>
              <Label>Correo *</Label>
              <Input type="email" value={alta.email} onChange={(e) => setAlta({ ...alta, email: e.target.value })} />
            </div>
            <div>
              <Label>Teléfono</Label>
              <Input value={alta.telefono || ""} onChange={(e) => setAlta({ ...alta, telefono: e.target.value })} />
            </div>
            <div>
              <Label>Id sucursal</Label>
              <Input
                type="number"
                min="0"
                value={String(alta.idSucursal)}
                onChange={(e) => setAlta({ ...alta, idSucursal: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label>Usuario (opcional)</Label>
              <Input
                value={alta.username || ""}
                onChange={(e) => setAlta({ ...alta, username: e.target.value })}
                placeholder="Por defecto el correo"
              />
            </div>
            <div>
              <Label>Contraseña *</Label>
              <Input
                type="password"
                value={alta.password}
                onChange={(e) => setAlta({ ...alta, password: e.target.value })}
              />
            </div>
            <div>
              <Label>Rol *</Label>
              <Select
                options={roles.map((r) => ({ value: String(r.idRol), label: r.nombre }))}
                value={alta.idRol ? String(alta.idRol) : ""}
                onChange={(v) => setAlta({ ...alta, idRol: Number(v) || 0 })}
                placeholder="Selecciona rol"
              />
            </div>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={alta.activo}
              onChange={(e) => setAlta({ ...alta, activo: e.target.checked })}
            />
            Usuario activo (puede iniciar sesión)
          </label>
          <div className="mt-5">
            <Button disabled={saving}>{saving ? "Guardando…" : "Registrar persona y usuario"}</Button>
          </div>
        </form>
      )}

      {tab === "personas" && (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600 dark:bg-white/5 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3">Persona</th>
                <th className="px-4 py-3">Correo</th>
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3">Empleado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {personas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    No hay personas en esta empresa. Usa Alta persona + usuario.
                  </td>
                </tr>
              ) : (
                personas.map((p) => (
                  <tr key={p.idPersona} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                      {p.fullName || p.nombre}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.email || "—"}</td>
                    <td className="px-4 py-3">{p.tieneUsuario ? "Sí" : "No"}</td>
                    <td className="px-4 py-3">{p.idEmpleado ? `#${p.idEmpleado}` : "Sin vincular"}</td>
                    <td className="px-4 py-3 text-right">
                      {!p.tieneUsuario && (
                        <button type="button" className="text-xs text-blue-600 hover:underline" onClick={() => abrirUsuario(p)}>
                          Crear usuario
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

      {tab === "usuarios" && (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600 dark:bg-white/5 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3">Correo</th>
                <th className="px-4 py-3">Persona</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Estatus</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    No hay usuarios en esta empresa.
                  </td>
                </tr>
              ) : (
                usuarios.map((u) => (
                  <tr key={u.idUsuario} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                      {u.nombre}
                      <div className="text-xs text-gray-500">{u.username}</div>
                    </td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">{u.nombrePersona || `#${u.idPersona}`}</td>
                    <td className="px-4 py-3">{u.nombreRol || u.idRol}</td>
                    <td className="px-4 py-3">{u.activo ? "Activo" : "Inactivo"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={openUsuario} onClose={() => setOpenUsuario(false)} className="max-w-lg p-6">
        <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">Crear usuario</h3>
        <div className="space-y-3">
          <div>
            <Label>Persona</Label>
            <Select
              options={personas
                .filter((p) => !p.tieneUsuario)
                .map((p) => ({ value: String(p.idPersona), label: p.fullName || p.nombre }))}
              value={usuarioForm.idPersona ? String(usuarioForm.idPersona) : ""}
              onChange={(v) => {
                const id = Number(v) || 0;
                const p = personas.find((x) => x.idPersona === id);
                setUsuarioForm((prev) => ({
                  ...prev,
                  idPersona: id,
                  nombre: p?.fullName || p?.nombre || prev.nombre,
                  email: p?.email || prev.email,
                }));
              }}
            />
          </div>
          <div>
            <Label>Correo</Label>
            <Input
              type="email"
              value={usuarioForm.email}
              onChange={(e) => setUsuarioForm({ ...usuarioForm, email: e.target.value })}
            />
          </div>
          <div>
            <Label>Contraseña</Label>
            <Input
              type="password"
              value={usuarioForm.password}
              onChange={(e) => setUsuarioForm({ ...usuarioForm, password: e.target.value })}
            />
          </div>
          <div>
            <Label>Rol</Label>
            <Select
              options={roles.map((r) => ({ value: String(r.idRol), label: r.nombre }))}
              value={usuarioForm.idRol ? String(usuarioForm.idRol) : ""}
              onChange={(v) => setUsuarioForm({ ...usuarioForm, idRol: Number(v) || 0 })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpenUsuario(false)}>
              Cancelar
            </Button>
            <Button onClick={guardarUsuario} disabled={saving}>
              {saving ? "Guardando…" : "Crear"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
