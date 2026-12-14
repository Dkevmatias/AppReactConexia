import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { VscCommentDiscussionSparkle } from "react-icons/vsc";
import { MdOutlineCrisisAlert, MdPhotoLibrary, MdViewList } from "react-icons/md";
import { TbFileInvoice, TbTruckDelivery } from "react-icons/tb";
import AppLogo from "../components/logo/AppLogo";
import { SiCivicrm } from "react-icons/si";
import { FcDataConfiguration } from "react-icons/fc";
import { FaPersonWalkingArrowRight } from "react-icons/fa6";
import { RxActivityLog } from "react-icons/rx";
import { GiProcessor } from "react-icons/gi";
import { HiMiniClipboardDocumentCheck } from "react-icons/hi2";
import { TbReportAnalytics } from "react-icons/tb";

import {
  Inicio,
  TerminosIcon,
  PromocionesIcon,
  ChevronDownIcon,
  CanjearHicon,
  HorizontaLDots,
} from "../icons";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/useAuth";
import { BoxIcon, Clock } from "lucide-react";
import {
  permisoActivo,
  permisoActivoPorClaveORuta,
} from "../utils/permisosModulo";
import { crmPermisosDesdeMenu } from "../hooks/useCrmPermisos";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: {
    name: string;
    path: string;
    icon: React.ReactNode;
    pro?: boolean;
    new?: boolean;
  }[];
};

// === MENÚ PRINCIPAL ===
const navItems: NavItem[] = [
  {
    icon: <Inicio />,
    name: "Inicio",
    path: "/dashboard/home",
    /*
    subItems: [
      // {name: "Inicio", path: "/dashboard/home", icon:<HiOutlineShoppingCart />, pro: false },
       {name: "Canjear", path: "/dashboard/evento",icon:<HiOutlineShoppingCart />, pro: false },
      // {name: "Historial", path: "/dashboard/historial", pro: false },
      // {name: "Términos y Condiciones", path: "/dashboard/terminos", pro: false },
      // {name: "Aviso de Privacidad", path: "/dashboard/aviso", pro: false },
      //{name: "Mis Boletos", path: "/dashboard/boletos", pro: false },
     
    //  {name: "Acumulado", path: "/clientes/acumulado", pro: false },
      //  {name: "Sorteo", path: "/sorteo", pro: false },
     // {name: "Reportes BI", path: "/dashboard/reportes", pro: false },
    ],*/
    //Configuración de Menu
  },
  {
    icon: <CanjearHicon />,
    name: "Canjear",
    path: "/dashboard/evento",
  },
  {
    icon: <TerminosIcon />,
    name: "Terminos y Condiciones",
    path: "/dashboard/terminos",
  },
  //{
  //icon: <PromocionesIcon />,
  //name: "Promociones",
  //path: "/dashboard/promociones",
  //},
  {
    icon: <PromocionesIcon />,
    name: "Reportes BI",
    path: "/dashboard/reportes",
  },
  {
    icon: <TbTruckDelivery />,
    name: "Entregas de premios",
    path: "/configPage/entregasPremios",
  },
  {
    icon: <VscCommentDiscussionSparkle />,
    name: "Respuesta Clientes",
    path: "/configPage/Respuesta",
  },
  //Se comenta por lanzamiento a produccion
  {
    name: "Ventas",
    icon: <MdOutlineCrisisAlert />,
    subItems: [
      {
        name: "Buscador de Existencias",
        path: "/ventas/Articulos",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Lista de Precios",
        path: "/ventas/ListaPrecios",
        icon: <MdViewList className="w-4 h-4 shrink-0" />,
        pro: false,
      },

      {
        name: "Cotizador",
        path: "/ventas/Cotizador",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
    ],
  },
  {
    name: "Operaciones",
    icon: <GiProcessor />,
    subItems: [
      {
        name: "Generador de Bitacoras de Cobranza",
        path: "/operaciones/BitacoraCobranza",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Lista de Bitacoras de Cobranza",
        path: "/operaciones/ListaBitacorasCobranza",
        icon: <MdViewList className="w-4 h-4 shrink-0" />,
        pro: false,
      },

      {
        name: "Comprobación de Rutas",
        path: "/operaciones/ComprobacionRutas",
        icon: <HiMiniClipboardDocumentCheck className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Listado de Incidencias",
        path: "/operaciones/ManagerComprobacionRuta",
        icon: <HiMiniClipboardDocumentCheck className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Fotos por orden de distribución",
        path: "/operaciones/ListadoFotosDistribucion",
        icon: <MdPhotoLibrary className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Reportes Operaciones",
        path: "/operaciones/Reportes",
        icon: <TbReportAnalytics className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Control CEDIS",
        path: "/operaciones/ControlCedis",
        icon: <TbTruckDelivery className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Listado de Entregas de Mercancía",
        path: "/operaciones/ListaEntregasMercancia",
        icon: <MdViewList className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Control de Facturas",
        path: "/operaciones/ControlFacturas",
        icon: <TbFileInvoice className="w-4 h-4 shrink-0" />,
        pro: false,
      },
    ],
  },
  {
    name: "CRM",
    icon: <SiCivicrm />,
    subItems: [
      {
        name: "Configuración de CRM",
        path: "/CRM/Configuración",
        icon: <FcDataConfiguration className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Prospectos",
        path: "/CRM/Prospectos",
        icon: <FaPersonWalkingArrowRight className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Seguimientos de Prospectos",
        path: "/CRM/Seguimientos",
        icon: <RxActivityLog className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Clientes",
        path: "/CRM/Clientes",
        icon: <MdViewList className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Catálogos",
        path: "/CRM/Catalogos",
        icon: <MdViewList className="w-4 h-4 shrink-0" />,
        pro: false,
      },
    ],
  },
  // NOMCONEXIA-UNIFY
  {
    name: "NomConexia",
    icon: <Clock className="w-5 h-5 shrink-0" />,
    subItems: [
      {
        name: "Inicio",
        path: "/nomina",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Empresas nómina",
        path: "/nomina/empresas",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Empleados",
        path: "/nomina/empleados",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Catálogos",
        path: "/nomina/catalogos",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Reloj oficina",
        path: "/nomina/reloj",
        icon: <Clock className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Reporte asistencia",
        path: "/nomina/reporte-asistencia",
        icon: <TbReportAnalytics className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Checador Excel",
        path: "/nomina/incidencias/checador",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Solicitudes",
        path: "/nomina/solicitudes",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Percepciones/Deducciones",
        path: "/nomina/percepciones",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Nómina",
        path: "/nomina/nominas",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "GPS",
        path: "/nomina/gps",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
      {
        name: "Configuraciones",
        path: "/nomina/configuraciones",
        icon: <BoxIcon className="w-4 h-4 shrink-0" />,
        pro: false,
      },
    ],
  },
  // /NOMCONEXIA-UNIFY

  /*
  {
    icon: <CalenderIcon />,
    name: "Calendar",
    path: "/calendar",
  },
  {
    icon: <UserCircleIcon />,
    name: "User Profile",
    path: "/profile",
  },
  {
    name: "Forms",
    icon: <ListIcon />,
    subItems: [{ name: "Form Elements", path: "/form-elements", pro: false }],
  },
  {
    name: "Tables",
    icon: <TableIcon />,
    subItems: [{ name: "Basic Tables", path: "/basic-tables", pro: false }],
  },
  {
    name: "Pages",
    icon: <PageIcon />,
    subItems: [
      { name: "Blank Page", path: "/blank", pro: false },
      { name: "404 Error", path: "/error-404", pro: false },
    ],
  },

}*/
];

// === OTROS MENÚS ===
const othersItems: NavItem[] = [
  /*{

    icon: <PieChartIcon />,
    name: "Charts",
    subItems: [
      { name: "Line Chart", path: "/line-chart", pro: false },
      { name: "Bar Chart", path: "/bar-chart", pro: false },
    ],
  },
  {
    icon: <BoxCubeIcon />,
    name: "UI Elements",
    subItems: [
      { name: "Alerts", path: "/alerts", pro: false },
      { name: "Avatar", path: "/avatars", pro: false },
      { name: "Badge", path: "/badge", pro: false },
      { name: "Buttons", path: "/buttons", pro: false },
      { name: "Images", path: "/images", pro: false },
      { name: "Videos", path: "/videos", pro: false },
    ],
  },
  {
    icon: <PlugInIcon />,
    name: "Authentication",
    subItems: [
      { name: "Sign In", path: "/signin", pro: false },
      { name: "Sign Up", path: "/signup", pro: false },
    ],
  },*/
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();
  const { menu, menuLoading } = useAuth();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);

  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {},
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname],
  );

  // === FILTRO DE MENÚ SEGÚN ROL DESDE BACKEND ===
  // Debe declararse antes de cualquier useEffect que lo use.
  const filteredNavItems = useMemo((): NavItem[] => {
    if (menuLoading || menu.length === 0) return [];

    return navItems
      .map((item) => {
        if (item.name === "Ventas" && item.subItems) {
          const moduloVentas = menu.find(
            (m) => (m.clave ?? "").trim().toLowerCase() === "ventas",
          );
          if (!moduloVentas?.activo) return null;
          const ventasSubs: {
            clavePermiso: string;
            entry: NonNullable<NavItem["subItems"]>[number];
          }[] = [
            {
              clavePermiso: "Ventas.Articulos",
              entry: item.subItems[0],
            },
            {
              clavePermiso: "Ventas.Precios",
              entry: item.subItems[1],
            },
            {
              clavePermiso: "Ventas.Cotizador",
              entry: item.subItems[2],
            },
          ];
          const subItems = ventasSubs
            .filter(({ clavePermiso }) =>
              permisoActivo(moduloVentas.permisos, clavePermiso),
            )
            .map(({ entry }) => entry)
            .filter(Boolean);
          if (subItems.length === 0) return null;
          return { ...item, subItems };
        }

        if (item.name === "CRM" && item.subItems) {
          const crm = crmPermisosDesdeMenu(menu);
          const subItems = item.subItems.filter((sub) => {
            if (sub.path === "/CRM/Configuración") {
              return crm.puedeVerConfiguracion;
            }
            if (sub.path === "/CRM/Prospectos") return crm.puedeVerProspectos;
            if (sub.path === "/CRM/Seguimientos") {
              return crm.puedeVerSeguimientos;
            }
            if (sub.path === "/CRM/Clientes") return crm.puedeVerClientes;
            if (sub.path === "/CRM/Catalogos") return crm.puedeVerCatalogos;
            return false;
          });
          if (subItems.length === 0) return null;
          return { ...item, subItems };
        }

        // NOMCONEXIA-UNIFY
        if (item.name === "NomConexia" && item.subItems) {
          const moduloNom = menu.find((m) => {
            const clave = (m.clave ?? "").trim().toLowerCase();
            return clave === "nomconexia" || clave === "nomina";
          });
          if (!moduloNom?.activo) return null;
          const clavePorRuta: Record<string, string> = {
            "/nomina": "NomConexia.Inicio",
            "/nomina/empresas": "NomConexia.Empresas",
            "/nomina/empleados": "NomConexia.Empleados",
            "/nomina/catalogos": "NomConexia.Catalogos",
            "/nomina/incidencias": "NomConexia.Incidencias",
            "/nomina/reloj": "NomConexia.Reloj",
            "/nomina/reporte-asistencia": "NomConexia.Reloj",
            "/nomina/incidencias/checador": "NomConexia.Checador",
            "/nomina/solicitudes": "NomConexia.Solicitudes",
            "/nomina/percepciones": "NomConexia.Percepciones",
            "/nomina/nominas": "NomConexia.Nominas",
            "/nomina/gps": "NomConexia.GPS",
            "/nomina/configuraciones": "NomConexia.Configuraciones",
          };
          const subItems = item.subItems.filter((sub) =>
            permisoActivoPorClaveORuta(moduloNom.permisos, {
              claves:
                sub.path === "/nomina/configuraciones"
                  ? ["NomConexia.Configuraciones", "NomConexia.Empleados", "NomConexia.Empresas"]
                  : clavePorRuta[sub.path]
                    ? [clavePorRuta[sub.path]]
                    : [],
              ruta: sub.path,
            }),
          );
          if (subItems.length === 0) return null;
          return { ...item, subItems };
        }

        if (item.name === "Operaciones" && item.subItems) {
          const moduloOperaciones = menu.find((m) => {
            const clave = (m.clave ?? "").trim().toLowerCase();
            return (
              clave === "bitacora" ||
              clave === "bitacora.cobranza" ||
              clave === "operaciones"
            );
          });
          const moduloCedis = menu.find((m) => {
            const clave = (m.clave ?? "").trim().toLowerCase();
            return (
              clave === "cedis" ||
              clave === "cedis.operar" ||
              clave === "cedis.control"
            );
          });
          if (!moduloOperaciones?.activo && !moduloCedis?.activo) return null;

          const operacionesSubs: {
            claves: string[];
            ruta: string;
            rutasAlt?: string[];
            entry: NonNullable<NavItem["subItems"]>[number];
            permisosExtra?: typeof menu[number]["permisos"];
            siempreVisible?: boolean;
          }[] = [
            {
              claves: ["bitacora.ver", "bitacora.operar"],
              ruta: "/operaciones/BitacoraCobranza",
              entry: item.subItems[0],
            },
            {
              claves: ["bitacora.ver", "bitacora.lista", "bitacora.listar"],
              ruta: "/operaciones/ListaBitacorasCobranza",
              entry: item.subItems[1],
            },
            {
              claves: ["comprobacion.ver", "comprobacion.operar"],
              ruta: "/operaciones/ComprobacionRutas",
              entry: item.subItems[2],
            },
            {
              claves: [
                "comprobacion.manager",
                "comprobacion.incidencias",
                "manager.ver",
              ],
              ruta: "/operaciones/ManagerComprobacionRuta",
              entry: item.subItems[3],
            },
            {
              claves: [
                "comprobacion.ver",
                "comprobacion.operar",
                "comprobacion.manager",
              ],
              ruta: "/operaciones/ListadoFotosDistribucion",
              entry: item.subItems[4],
            },
            {
              claves: ["Reportes.Ver"],
              ruta: "/operaciones/Reportes",
              entry: item.subItems[5],
            },
            {
              claves: [
                "cedis.operar",
                "cedis",
                "cedis.control",
                "CEDIS.Operar",
              ],
              ruta: "/operaciones/ControlCedis",
              rutasAlt: ["/control-cedis"],
              entry: item.subItems[6],
              permisosExtra: moduloCedis?.activo
                ? moduloCedis.permisos
                : undefined,
            },
            {
              claves: [
                "cedis.operar",
                "cedis",
                "cedis.control",
                "CEDIS.Operar",
              ],
              ruta: "/operaciones/ListaEntregasMercancia",
              rutasAlt: ["/control-cedis", "/operaciones/ControlCedis"],
              entry: item.subItems[7],
              permisosExtra: moduloCedis?.activo
                ? moduloCedis.permisos
                : undefined,
            },
            {
              claves: ["Reportes.Ver", "ControlFacturas.Ver"],
              ruta: "/operaciones/ControlFacturas",
              entry: item.subItems[8],
              siempreVisible: true,
            },
          ];

          const permisosBase = moduloOperaciones?.activo
            ? (moduloOperaciones.permisos ?? [])
            : [];

          const subItems = operacionesSubs
            .filter(({ claves, ruta, rutasAlt, permisosExtra, siempreVisible }) => {
              if (siempreVisible && moduloOperaciones?.activo) return true;
              const permisos = [...permisosBase, ...(permisosExtra ?? [])];
              if (permisoActivoPorClaveORuta(permisos, { claves, ruta })) {
                return true;
              }
              return (rutasAlt ?? []).some((rutaAlt) =>
                permisoActivoPorClaveORuta(permisos, {
                  claves,
                  ruta: rutaAlt,
                }),
              );
            })
            .map(({ entry }) => entry)
            .filter(Boolean);

          if (subItems.length === 0) return null;
          return { ...item, subItems };
        }

        const menuClaveMap: Record<string, string> = {
          Inicio: "Dashboard.Inicio",
          Canjear: "Dashboard.Canjear",
          "Terminos y Condiciones": "Dashboard.Terminos",
          Promociones: "Dashboard.Promociones",
          "Reportes BI": "Dashboard.Reportes",
          "Respuesta Clientes": "Config.RespuestaClientes",
          "Entregas de premios": "Entrega",
        };

        const clave = menuClaveMap[item.name];
        if (!clave) return null;

        const moduloEncontrado = menu.find((m) => m.clave === clave);
        if (
          !moduloEncontrado?.activo ||
          !moduloEncontrado.permisos?.some((p) => p.activo)
        ) {
          return null;
        }
        return item;
      })
      .filter((item): item is NavItem => item != null);
  }, [menu, menuLoading]);

  const filteredOthersItems = othersItems;

  useEffect(() => {
    let submenuMatched = false;
    ["main", "others"].forEach((menuType) => {
      const items =
        menuType === "main" ? filteredNavItems : filteredOthersItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({ type: menuType as "main" | "others", index });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) setOpenSubmenu(null);
  }, [location, isActive, filteredNavItems, filteredOthersItems]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu, filteredNavItems]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const renderMenuItems = (items: NavItem[], menuType: "main" | "others") => (
    <ul className="flex flex-col gap-6">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`menu-item group ${
                openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
              } cursor-pointer ${
                !isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "lg:justify-start"
              }`}
            >
              <span
                className={`menu-item-icon-size ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                    openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                      ? "rotate-180 text-brand-500"
                      : ""
                  }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                to={nav.path}
                className={`menu-item group ${
                  isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span
                  className={`menu-item-icon-size ${
                    isActive(nav.path)
                      ? "menu-item-icon-active"
                      : "menu-item-icon-inactive"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{nav.name}</span>
                )}
              </Link>
            )
          )}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      to={subItem.path}
                      className={`menu-dropdown-item ${
                        isActive(subItem.path)
                          ? "menu-dropdown-item-active"
                          : "menu-dropdown-item-inactive"
                      }`}
                    >
                      {/*Anteriormente no tenía Icono {subItem.name}*/}
                      <div className="flex items-center gap-2">
                        {subItem.icon}
                        <span>{subItem.name}</span>
                      </div>
                      <span className="flex items-center gap-1 ml-auto">
                        {subItem.new && (
                          <span
                            className={`ml-auto ${
                              isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                            } menu-dropdown-badge`}
                          >
                            new
                          </span>
                        )}
                        {subItem.pro && (
                          <span
                            className={`ml-auto ${
                              isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                            } menu-dropdown-badge`}
                          >
                            pro
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-black dark:border-neutral-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${
          isExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
              ? "w-[290px]"
              : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link to="/" className="flex items-center justify-center w-full">
          {isExpanded || isHovered || isMobileOpen ? (
            <AppLogo size="h-30" />
          ) : (
            <AppLogo size="h-22" />
          )}
        </Link>
      </div>

      <div className="flex flex-col  h-full overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Menu"
                ) : (
                  <HorizontaLDots className="size-6" />
                )}
              </h2>
              {menuLoading ? (
                <ul className="flex flex-col gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <li key={i}>
                      <div
                        className={`menu-item group h-11 rounded-lg bg-gray-100 dark:bg-gray-800/80 animate-pulse ${
                          !isExpanded && !isHovered
                            ? "lg:justify-center"
                            : "lg:justify-start"
                        }`}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                renderMenuItems(filteredNavItems, "main")
              )}
            </div>
            {filteredOthersItems.length > 0 && (
              <div className="">
                <h2
                  className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                    !isExpanded && !isHovered
                      ? "lg:justify-center"
                      : "justify-start"
                  }`}
                >
                  {isExpanded || isHovered || isMobileOpen ? (
                    "Others"
                  ) : (
                    <HorizontaLDots />
                  )}
                </h2>
                {renderMenuItems(filteredOthersItems, "others")}
              </div>
            )}
          </div>
        </nav>
        <div
          className={`mt-auto pb-6 flex flex-col items-center text-center px-4
    ${isExpanded || isHovered || isMobileOpen ? "flex" : "hidden"}  // si isOpen false → oculto`}
        >
          {/* Imagen modo claro */}
          <img
            src="/images/page/footerSB-white.png"
            className="block dark:hidden max-w-[150px] mb-3"
          />

          {/* Imagen modo oscuro */}
          <img
            src="/images/page/footerSBar-dark.png"
            className="hidden dark:block max-w-[150px] mb-3"
          />
          {/* Texto */}
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            © 2026 CODIALUB - Programa de Recompensas.
            <br />
            Todos los derechos reservados.
          </p>
        </div>
        {/* {isExpanded || isHovered || isMobileOpen ? <SidebarWidget /> : null} */}
      </div>
    </aside>
  );
};

export default AppSidebar;
