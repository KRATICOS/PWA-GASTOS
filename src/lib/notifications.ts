export type NivelPermiso = "default" | "granted" | "denied";

export function solicitarPermisoNotificaciones(): Promise<NivelPermiso> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return Promise.resolve("denied");
  }
  return Notification.requestPermission().then((permiso) =>
    permiso === "granted" ? "granted" : "denied"
  );
}

export function obtenerEstadoPermiso(): NivelPermiso {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "denied";
  }
  return Notification.permission as NivelPermiso;
}

export function dispararNotificacionPresupuesto({
  titulo,
  cuerpo,
}: {
  titulo: string;
  cuerpo: string;
}): void {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  new Notification(titulo, {
    body: cuerpo,
    icon: "/icon-192.png",
    tag: "presupuesto-alerta",
  });
}
