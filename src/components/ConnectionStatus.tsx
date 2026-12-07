"use client";

import { useEffect, useState } from "react";
import { Wifi, WifiOff, Cloud } from "lucide-react";

export function ConnectionStatus() {
  // Inicia en "en línea" para que servidor y cliente coincidan en la
  // hidratación; el estado real se lee después de montar.
  const [enLinea, setEnLinea] = useState(true);

  useEffect(() => {
    setEnLinea(navigator.onLine);
    const enLineaHandler = () => setEnLinea(true);
    const fueraDeLineaHandler = () => setEnLinea(false);

    window.addEventListener("online", enLineaHandler);
    window.addEventListener("offline", fueraDeLineaHandler);
    return () => {
      window.removeEventListener("online", enLineaHandler);
      window.removeEventListener("offline", fueraDeLineaHandler);
    };
  }, []);

  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
        enLinea
          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
          : "bg-rose-50 border-rose-200 text-rose-700"
      }`}
    >
      {enLinea ? (
        <>
          <Wifi className="w-3 h-3" />
          <span>En línea</span>
        </>
      ) : (
        <>
          <WifiOff className="w-3 h-3" />
          <span>Modo offline</span>
        </>
      )}
    </div>
  );
}

export function InstallButton({
  onInstall,
  disponible,
}: {
  onInstall: () => void;
  disponible: boolean;
}) {
  return (
    <button
      onClick={onInstall}
      disabled={!disponible}
      className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-semibold border transition ${
        disponible
          ? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
          : "bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed"
      }`}
    >
      <Cloud className="w-3 h-3" />
      {disponible ? "Instalar app" : "Instalación no disponible"}
    </button>
  );
}
