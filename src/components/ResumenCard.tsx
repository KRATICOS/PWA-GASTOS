"use client";

import { TrendingUp, TrendingDown, Wallet, Percent } from "lucide-react";

export interface ResumenProps {
  totalIngresos: number;
  totalEgresos: number;
  saldoDisponible: number;
  porcentajeConsumido: number;
  presupuestoLimite: number;
  superaLimite: boolean;
  alcanzaOchenta: boolean;
}

export function ResumenCard({
  totalIngresos,
  totalEgresos,
  saldoDisponible,
  porcentajeConsumido,
  presupuestoLimite,
  superaLimite,
  alcanzaOchenta,
}: ResumenProps) {
  const formatoMXN = (n: number) =>
    n.toLocaleString("es-MX", { style: "currency", currency: "MXN" });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="text-slate-500 text-xs uppercase font-semibold tracking-wider">
            Saldo disponible
          </div>
          <Wallet className="w-5 h-5 text-emerald-500" />
        </div>
        <div className="text-2xl font-bold text-slate-800">
          {formatoMXN(saldoDisponible)}
        </div>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="text-slate-500 text-xs uppercase font-semibold tracking-wider">
            Total ingresos
          </div>
          <TrendingUp className="w-5 h-5 text-emerald-500" />
        </div>
        <div className="text-2xl font-bold text-emerald-600">
          {formatoMXN(totalIngresos)}
        </div>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="text-slate-500 text-xs uppercase font-semibold tracking-wider">
            Total egresos
          </div>
          <TrendingDown className="w-5 h-5 text-rose-500" />
        </div>
        <div className="text-2xl font-bold text-rose-600">
          {formatoMXN(totalEgresos)}
        </div>
      </div>

      <div className="md:col-span-3 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="text-slate-500 text-xs uppercase font-semibold tracking-wider">
            Presupuesto consumido
          </div>
          <Percent className="w-5 h-5 text-slate-500" />
        </div>
        <div className="w-full bg-slate-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${
              superaLimite
                ? "bg-rose-500"
                : alcanzaOchenta
                ? "bg-amber-500"
                : "bg-emerald-500"
            }`}
            style={{ width: `${Math.min(porcentajeConsumido, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-600 mt-1">
          <span>
            {formatoMXN(totalEgresos)} de {formatoMXN(presupuestoLimite)}
          </span>
          <span className={`font-semibold ${superaLimite ? "text-rose-600" : "text-slate-700"}`}>
            {porcentajeConsumido.toFixed(0)}%
          </span>
        </div>
        {superaLimite && (
          <div className="mt-2 p-3 rounded bg-rose-50 border border-rose-100">
            <div className="text-xs font-semibold text-rose-700 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
              Has alcanzado o superado tu presupuesto límite.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
