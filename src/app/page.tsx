"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, BellOff, RotateCcw } from "lucide-react";
import {
  leerEstado,
  agregarMovimiento,
  eliminarMovimiento,
  calcularResumen,
  estadoInicial,
  type EstadoStorage,
  type Movimiento,
} from "@/lib/storage";
import {
  solicitarPermisoNotificaciones,
  obtenerEstadoPermiso,
  dispararNotificacionPresupuesto,
} from "@/lib/notifications";
import {
  MovimientoForm,
  MovimientoList,
  mostrarToast,
  type ToastTipo,
} from "@/components/Toast";
import { ConnectionStatus, InstallButton } from "@/components/ConnectionStatus";
import { ResumenCard } from "@/components/ResumenCard";
import { BudgetConfig } from "@/components/BudgetConfig";

export default function Home() {
  // Estado inicial estable (igual en servidor y cliente) para evitar
  // desajustes de hidratación; los datos reales se cargan tras montar.
  const [estado, setEstado] = useState<EstadoStorage>(estadoInicial);
  const [permiso, setPermiso] = useState<"default" | "granted" | "denied">(
    "default"
  );
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    setEstado(leerEstado());
    setPermiso(obtenerEstadoPermiso());
  }, []);

  useEffect(() => {
    const manejarPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", manejarPrompt as any);
    return () =>
      window.removeEventListener(
        "beforeinstallprompt",
        manejarPrompt as any
      );
  }, []);

  const resumen = calcularResumen(estado);

  const manejarAgregar = useCallback(
    (datos: { concepto: string; monto: number; tipo: "ingreso" | "gasto"; categoria: string }) => {
      const movimiento = { ...datos, fecha: new Date().toISOString() };
      agregarMovimiento(movimiento);
      // Calcular el resumen con el movimiento ya incluido, para que la
      // alerta del 80% se dispare en el gasto que realmente cruza el umbral.
      const nuevoEstado = leerEstado();
      setEstado(nuevoEstado);
      const nuevoResumen = calcularResumen(nuevoEstado);

      const tipo: ToastTipo = movimiento.tipo === "ingreso" ? "exito" : "alerta";
      mostrarToast({
        tipo,
        titulo: movimiento.tipo === "ingreso" ? "Ingreso registrado" : "Gasto registrado",
        descripcion: `${movimiento.concepto} - $${movimiento.monto.toLocaleString("es-MX", { minimumFractionDigits: 2 })}`,
      });

      if (
        permiso === "granted" &&
        movimiento.tipo === "gasto" &&
        nuevoResumen.alcanzaOchenta
      ) {
        dispararNotificacionPresupuesto({
          titulo: "Alerta de presupuesto",
          cuerpo: `Tus gastos han alcanzado el ${nuevoResumen.porcentajeConsumido.toFixed(0)}% de tu límite de $${nuevoResumen.presupuestoLimite.toLocaleString("es-MX")}.`,
        });
      }
    },
    [permiso]
  );

  const manejarEliminar = useCallback((id: string) => {
    eliminarMovimiento(id);
    setEstado(leerEstado());
    mostrarToast({
      tipo: "alerta",
      titulo: "Movimiento eliminado",
      descripcion: "El movimiento se ha eliminado correctamente.",
    });
  }, []);

  const activarNotificaciones = async () => {
    const p = await solicitarPermisoNotificaciones();
    setPermiso(p);
    if (p === "granted") {
      mostrarToast({
        tipo: "exito",
        titulo: "Notificaciones activadas",
        descripcion: "Recibirás alertas al superar el 80% de tu presupuesto.",
      });
      if (resumen.alcanzaOchenta) {
        dispararNotificacionPresupuesto({
          titulo: "Alerta de presupuesto",
          cuerpo: `Tus gastos están en el ${resumen.porcentajeConsumido.toFixed(0)}% de tu límite.`,
        });
      }
    } else {
      mostrarToast({
        tipo: "alerta",
        titulo: "Permiso denegado",
        descripcion: "No se podrán enviar notificaciones nativas.",
      });
    }
  };

  const instalarApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
      mostrarToast({
        tipo: "exito",
        titulo: "Instalación iniciada",
        descripcion: "La aplicación se está instalando en tu dispositivo.",
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestión de Gastos</h1>
          <p className="text-sm text-slate-500">
            Cartera digital personal • Offline • Alertas de presupuesto
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ConnectionStatus />
          <InstallButton disponible={!!deferredPrompt} onInstall={instalarApp} />
          <button
            onClick={() => window.location.reload()}
            className="p-2 rounded text-slate-600 hover:bg-slate-200 transition"
            title="Actualizar"
            aria-label="Actualizar página"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      <section className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {permiso === "granted" ? (
            <Bell className="w-5 h-5 text-emerald-500" />
          ) : (
            <BellOff className="w-5 h-5 text-slate-400" />
          )}
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Alertas de presupuesto
            </h3>
            <p className="text-xs text-slate-500">
              {permiso === "granted"
                ? "Activas - te avisaremos al superar el 80%"
                : "Desactivas - activa para recibir alertas nativas"}
            </p>
          </div>
        </div>
        <button
          onClick={activarNotificaciones}
          className={`px-4 py-2 rounded font-semibold transition ${
            permiso === "granted"
              ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {permiso === "granted" ? "Ya activadas" : "Activar notificaciones"}
        </button>
      </section>

      <BudgetConfig onConfigurado={() => setEstado(leerEstado())} />

      <ResumenCard
        totalIngresos={resumen.totalIngresos}
        totalEgresos={resumen.totalEgresos}
        saldoDisponible={resumen.saldoDisponible}
        porcentajeConsumido={resumen.porcentajeConsumido}
        presupuestoLimite={resumen.presupuestoLimite}
        superaLimite={resumen.superaLimite}
        alcanzaOchenta={resumen.alcanzaOchenta}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4">
          <MovimientoForm
            onGuardar={manejarAgregar}
            presupuestoConfigurado={estado.presupuestoConfigurado}
          />
        </div>
        <div className="lg:col-span-8">
          <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-3">
            Movimientos recientes
          </h2>
          {/* MovimientoList necesita onEditar; lo simplifico pasando una función vacía */}
          <MovimientoList
            movimientos={estado.movimientos}
            onEliminar={manejarEliminar}
          />
        </div>
      </div>

      <footer className="text-center text-xs text-slate-400 pb-10">
        Gestión de Gastos PWA • Datos guardados localmente (localStorage) •
        Funciona sin conexión
      </footer>
    </div>
  );
}
