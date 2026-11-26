export const publicSections = [
  { path: "/contratos", title: "Contratos", description: "Consulta por entidad, proveedor, objeto contractual y territorio.", empty: "Todavía no hay contratos publicados en el portal." },
  { path: "/entidades", title: "Entidades", description: "Consulta la contratación registrada por cada entidad pública.", empty: "Todavía no hay entidades en el directorio." },
  { path: "/proveedores", title: "Proveedores", description: "Explora los contratos vinculados a cada proveedor.", empty: "Todavía no hay proveedores en el directorio." },
  { path: "/estadisticas", title: "Estadísticas", description: "Consulta el volumen y la distribución de la contratación por periodo y territorio.", empty: "Las estadísticas estarán disponibles después de la primera importación." },
  { path: "/riesgos", title: "Señales de riesgo", description: "Explora patrones que requieren revisión y la evidencia que los respalda.", empty: "Todavía no se han evaluado contratos." },
] as const;
