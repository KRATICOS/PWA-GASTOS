export type Movimiento = {
  id: string;
  concepto: string;
  monto: number;
  tipo: "ingreso" | "gasto";
  categoria: string;
  fecha: string; // ISO string
};

export type EstadoStorage = {
  movimientos: Movimiento[];
  presupuestoLimite: number;
  presupuestoConfigurado: boolean;
};

const STORAGE_KEY = "pwa_gastos_estado_v1";

export const estadoInicial: EstadoStorage = {
  movimientos: [],
  presupuestoLimite: 2000,
  presupuestoConfigurado: false,
};

export function leerEstado(): EstadoStorage {
  if (typeof window === "undefined") return estadoInicial;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return estadoInicial;
    const parseado = JSON.parse(raw) as EstadoStorage;
    return {
      movimientos: parseado.movimientos ?? [],
      presupuestoLimite: parseado.presupuestoLimite ?? 2000,
      presupuestoConfigurado: parseado.presupuestoConfigurado ?? false,
    };
  } catch {
    return estadoInicial;
  }
}

export function guardarEstado(estado: EstadoStorage): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
}

export function agregarMovimiento(mov: Omit<Movimiento, "id">): Movimiento {
  const estado = leerEstado();
  const nuevo: Movimiento = {
    ...mov,
    id: crypto.randomUUID(),
  };
  estado.movimientos.push(nuevo);
  guardarEstado(estado);
  return nuevo;
}

export function eliminarMovimiento(id: string): void {
  const estado = leerEstado();
  estado.movimientos = estado.movimientos.filter((m) => m.id !== id);
  guardarEstado(estado);
}

export function actualizarMovimiento(id: string, cambios: Partial<Movimiento>): void {
  const estado = leerEstado();
  estado.movimientos = estado.movimientos.map((m) =>
    m.id === id ? { ...m, ...cambios } : m
  );
  guardarEstado(estado);
}

export function configurarPresupuesto(limite: number): void {
  const estado = leerEstado();
  estado.presupuestoLimite = limite;
  estado.presupuestoConfigurado = true;
  guardarEstado(estado);
}

export function calcularResumen(estado: EstadoStorage) {
  const totalIngresos = estado.movimientos
    .filter((m) => m.tipo === "ingreso")
    .reduce((acc, m) => acc + m.monto, 0);
  const totalEgresos = estado.movimientos
    .filter((m) => m.tipo === "gasto")
    .reduce((acc, m) => acc + m.monto, 0);
  const saldoDisponible = totalIngresos - totalEgresos;
  const porcentajeConsumido =
    estado.presupuestoLimite > 0
      ? Math.min((totalEgresos / estado.presupuestoLimite) * 100, 100)
      : 0;
  const superaLimite = totalEgresos >= estado.presupuestoLimite;
  const alcanzaOchenta = totalEgresos >= estado.presupuestoLimite * 0.8;

  return {
    totalIngresos,
    totalEgresos,
    saldoDisponible,
    porcentajeConsumido,
    superaLimite,
    alcanzaOchenta,
    presupuestoLimite: estado.presupuestoLimite,
  };
}
