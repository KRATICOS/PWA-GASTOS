"use client";

import { useEffect, useState } from "react";
import { configurarPresupuesto, leerEstado } from "@/lib/storage";
import { mostrarToast } from "./Toast";

export function BudgetConfig({
  onConfigurado,
}: {
  onConfigurado?: () => void;
}) {
  const [limite, setLimite] = useState("");
  const [configurado, setConfigurado] = useState(false);
  const [limiteActual, setLimiteActual] = useState(0);

  // Leer el presupuesto guardado solo después de montar (evita desajuste
  // de hidratación entre servidor y cliente).
  useEffect(() => {
    const estado = leerEstado();
    if (estado.presupuestoConfigurado) {
      setConfigurado(true);
      setLimiteActual(estado.presupuestoLimite);
    }
  }, []);

  function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    const valor = parseFloat(limite.replace(",", "."));
    if (!limite || isNaN(valor) || valor <= 0) {
      mostrarToast({
        tipo: "alerta",
        titulo: "Límite inválido",
        descripcion: "Ingresa un monto válido para tu presupuesto.",
      });
      return;
    }
    configurarPresupuesto(valor);
    setConfigurado(true);
    setLimiteActual(valor);
    setLimite("");
    onConfigurado?.();
    mostrarToast({
      tipo: "exito",
      titulo: "Presupuesto configurado",
      descripcion: `Límite establecido en $${valor.toLocaleString("es-MX", { minimumFractionDigits: 2 })} MXN.`,
    });
  }

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      {!configurado ? (
        <>
          <h3 className="text-sm font-semibold text-slate-800 mb-3">
            Configura tu presupuesto límite
          </h3>
          <p className="text-xs text-slate-500 mb-3">
            Ejemplo: 2,000.00 MXN. Se usará para alertarte cuando tus gastos
            se acerquen o superen este monto.
          </p>
          <form onSubmit={manejarSubmit} className="flex gap-2">
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="2,000.00"
              value={limite}
              onChange={(e) => setLimite(e.target.value)}
              className="flex-1 px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 text-white rounded font-semibold hover:bg-emerald-700 transition"
            >
              Guardar
            </button>
          </form>
        </>
      ) : (
        <>
          <h3 className="text-sm font-semibold text-slate-800 mb-1">
            Presupuesto activo
          </h3>
          <p className="text-xs text-emerald-600 font-medium">
            Límite: {limiteActual.toLocaleString("es-MX", {
              style: "currency",
              currency: "MXN",
            })}
          </p>
        </>
      )}
    </div>
  );
}

export { mostrarToast };
