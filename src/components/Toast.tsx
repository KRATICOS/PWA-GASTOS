"use client";

import { useEffect, useState } from "react";
import { CheckCircle, AlertCircle, Plus } from "lucide-react";

export type ToastTipo = "exito" | "alerta" | "info";

export interface ToastItem {
  id: string;
  tipo: ToastTipo;
  titulo: string;
  descripcion?: string;
  duracion?: number;
}

const ICONOS: Record<ToastTipo, React.ElementType> = {
  exito: CheckCircle,
  alerta: AlertCircle,
  info: Plus,
};

const COLORES: Record<ToastTipo, string> = {
  exito: "bg-emerald-500 text-white",
  alerta: "bg-rose-500 text-white",
  info: "bg-blue-500 text-white",
};

/**
 * Dispara un toast desde cualquier cliente. Se escucha en el componente Toast.
 */
export function mostrarToast(toast: Omit<ToastItem, "id">) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("mostrar-toast", {
      detail: { toast: { ...toast, id: crypto.randomUUID() } },
    })
  );
}

export function Toast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const manejarToast = (event: CustomEvent) => {
      const { toast } = event.detail;
      setToasts((prev) => [...prev, toast]);
      if (toast.duracion ?? 3000 > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== toast.id));
        }, toast.duracion ?? 3000);
      }
    };

    window.addEventListener("mostrar-toast", manejarToast as EventListener);
    return () =>
      window.removeEventListener(
        "mostrar-toast",
        manejarToast as EventListener
      );
  }, []);

  return (
    <>
      <div
        className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((t) => {
          const Icono = ICONOS[t.tipo];
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border border-white/20 backdrop-blur-sm animate-in fade-in slide-in-from-right-2 duration-300 ${
                COLORES[t.tipo]
              }`}
            >
              <Icono className="w-5 h-5" />
              <div className="text-sm font-medium">{t.titulo}</div>
              {t.descripcion && (
                <div className="text-xs opacity-90">{t.descripcion}</div>
              )}
              <button
                onClick={() =>
                  setToasts((prev) => prev.filter((x) => x.id !== t.id))
                }
                className="ml-auto opacity-70 hover:opacity-100 transition"
                aria-label="Cerrar notificación"
              >
                <span className="sr-only">Cerrar</span>
                <TimesIcon className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

function TimesIcon({ className }: { className: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

export function MovimientoForm({
  onGuardar,
  presupuestoConfigurado,
}: {
  onGuardar: (datos: {
    concepto: string;
    monto: number;
    tipo: "ingreso" | "gasto";
    categoria: string;
  }) => void;
  presupuestoConfigurado: boolean;
}) {
  const [concepto, setConcepto] = useState("");
  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState<"ingreso" | "gasto">("gasto");
  const [categoria, setCategoria] = useState("");

  const categoriasPorTipo: Record<string, string[]> = {
    ingreso: ["Sueldo", "Freelance", "Ventas", "Inversiones", "Otros"],
    gasto: [
      "Transporte",
      "Alimentos",
      "Copias",
      "Materiales escolares",
      "Servicios",
      "Otros",
    ],
  };

  const categoriasDisponibles = categoriasPorTipo[tipo];

  function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    const m = parseFloat(monto.replace(",", "."));
    if (!concepto.trim() || !monto || isNaN(m) || m <= 0 || !categoria) {
      mostrarToast({
        tipo: "alerta",
        titulo: "Datos incompletos",
        descripcion:
          "Revisa que el concepto, monto y categoría estén correctamente llenos.",
      });
      return;
    }
    onGuardar({ concepto: concepto.trim(), monto: m, tipo, categoria });
    setConcepto("");
    setMonto("");
    setCategoria("");
  }

  return (
    <form onSubmit={manejarSubmit} className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Concepto
          </label>
          <input
            className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
            placeholder="Ej. Compra de cuadernos"
            value={concepto}
            onChange={(e) => setConcepto(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Monto (MXN)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-white"
            placeholder="0.00"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Tipo
          </label>
          <select
            className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-white"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as "ingreso" | "gasto")}
          >
            <option value="ingreso">Ingreso</option>
            <option value="gasto">Gasto</option>
          </select>
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">
          Categoría
        </label>
        <select
          className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-white"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          <option value="">Selecciona una categoría</option>
          {categoriasDisponibles.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        disabled={!presupuestoConfigurado}
        className={`w-full py-3 rounded font-semibold transition ${
          presupuestoConfigurado
            ? "bg-emerald-600 text-white hover:bg-emerald-700"
            : "bg-slate-300 text-slate-500 cursor-not-allowed"
        }`}
      >
        {presupuestoConfigurado ? "Registrar movimiento" : "Configura primero tu presupuesto"}
      </button>
    </form>
  );
}

export function MovimientoList({
  movimientos,
  onEliminar,
}: {
  movimientos: Movimiento[];
  onEliminar: (id: string) => void;
}) {
  if (movimientos.length === 0) {
    return (
      <div className="text-center py-10 text-slate-400">
        <p>No hay movimientos registrados.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {movimientos
        .slice()
        .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
        .map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between px-4 py-3 rounded-lg border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-2 h-2 rounded-full ${
                  m.tipo === "ingreso"
                    ? "bg-emerald-500"
                    : "bg-rose-500"
                }`}
              />
              <div>
                <div className="text-sm font-semibold text-slate-800">
                  {m.concepto}
                </div>
                <div className="text-xs text-slate-500">
                  {m.categoria} • {new Date(m.fecha).toLocaleDateString(
                    "es-MX",
                    { day: "numeric", month: "short", year: "numeric" }
                  )}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div
                className={`font-semibold ${
                  m.tipo === "ingreso" ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {m.tipo === "ingreso" ? "+" : "-"} ${m.monto.toLocaleString(
                  "es-MX",
                  { minimumFractionDigits: 2 }
                )}
              </div>
              <button
                onClick={() => onEliminar(m.id)}
                className="mt-1 p-1.5 text-slate-400 hover:text-rose-600 transition rounded"
                title="Eliminar"
                aria-label="Eliminar movimiento"
              >
                <span className="sr-only">Eliminar</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>
          </div>
        ))}
    </div>
  );
}

type Movimiento = {
  id: string;
  concepto: string;
  monto: number;
  tipo: "ingreso" | "gasto";
  categoria: string;
  fecha: string;
};
