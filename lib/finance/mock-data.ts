import type {
  Brand,
  CostCenter,
  FinancialTransaction,
  Location,
  PaymentMethod,
  TransactionStatus,
} from "./types";

// ---------------------------------------------------------------------------
// Catálogos (marcas, locales, centros de costo, categorías)
// ---------------------------------------------------------------------------

export const brands: Brand[] = [
  {
    id: "b-children",
    name: "Psicología Infantil",
    segment: "children",
    description: "Terapia y evaluación para niños y adolescentes.",
    status: "active",
  },
  {
    id: "b-women",
    name: "Psicología Mujeres",
    segment: "women",
    description: "Acompañamiento terapéutico para mujeres.",
    status: "active",
  },
  {
    id: "b-men",
    name: "Psicología Hombres",
    segment: "men",
    description: "Acompañamiento terapéutico para hombres.",
    status: "active",
  },
  {
    id: "b-family",
    name: "Psicología Familiar",
    segment: "family",
    description: "Terapia de pareja y familiar.",
    status: "active",
  },
  {
    id: "b-corporate",
    name: "Convenios Empresariales",
    segment: "corporate",
    description: "Programas de bienestar para empresas.",
    status: "active",
  },
];

export const locations: Location[] = [
  { id: "l-quito-norte", name: "Quito Norte", type: "physical", city: "Quito", status: "active" },
  { id: "l-cumbaya", name: "Cumbayá", type: "physical", city: "Cumbayá", status: "active" },
  { id: "l-chillos", name: "Valle de los Chillos", type: "physical", city: "Sangolquí", status: "active" },
  { id: "l-online", name: "Online", type: "online", city: "Nacional", status: "active" },
];

export const costCenters: CostCenter[] = [
  { id: "cc-fees", name: "Honorarios profesionales", type: "clinical", status: "active" },
  { id: "cc-operations", name: "Operación clínica", type: "operations", status: "active" },
  { id: "cc-marketing", name: "Marketing", type: "marketing", status: "active" },
  { id: "cc-admin", name: "Administración", type: "admin", status: "active" },
  { id: "cc-technology", name: "Tecnología", type: "technology", status: "active" },
  { id: "cc-rent", name: "Arriendo", type: "facilities", status: "active" },
  { id: "cc-utilities", name: "Servicios básicos", type: "facilities", status: "active" },
  { id: "cc-maintenance", name: "Mantenimiento", type: "facilities", status: "active" },
];

export const incomeCategories = [
  "Terapia individual",
  "Terapia de pareja",
  "Terapia infantil",
  "Evaluación psicológica",
  "Taller grupal",
  "Consulta online",
  "Paquete mensual",
  "Convenio empresarial",
] as const;

export const expenseCategories = [
  "Arriendo",
  "Honorarios profesionales",
  "Marketing",
  "Servicios básicos",
  "Plataformas digitales",
  "Material terapéutico",
  "Administración",
  "Mantenimiento",
  "Comisiones",
  "Impuestos",
  "Otros",
] as const;

// Convenience lookup maps
export const brandById = new Map(brands.map((b) => [b.id, b]));
export const locationById = new Map(locations.map((l) => [l.id, l]));
export const costCenterById = new Map(costCenters.map((c) => [c.id, c]));

// ---------------------------------------------------------------------------
// Generador determinista de movimientos (cuenta una historia clara)
// ---------------------------------------------------------------------------

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type BrandProfile = {
  id: string;
  incomeBase: number; // baseline monthly income 5 months ago
  growth: number; // month-over-month growth
  entries: [number, number]; // income entries per month (min,max)
  ticket: [number, number]; // per-entry amount range
  feeRatio: number; // professional fees as % of income (margin driver)
  locationWeights: Record<string, number>;
  sporadic?: boolean; // corporate: not every month
  services: string[];
};

// Story:
//  - Infantil = marca estrella (mayor ingreso y crecimiento)
//  - Familiar = margen bajo/observación (feeRatio alto)
//  - Convenios = poco frecuente pero tickets altos
//  - Online = mejor margen (menor overhead) ; Cumbayá = ingresos altos pero gastos altos
const BRAND_PROFILES: BrandProfile[] = [
  {
    id: "b-children",
    incomeBase: 7200,
    growth: 0.09,
    entries: [3, 3],
    ticket: [140, 360],
    feeRatio: 0.32,
    locationWeights: { "l-quito-norte": 0.34, "l-cumbaya": 0.36, "l-chillos": 0.1, "l-online": 0.2 },
    services: ["Terapia infantil", "Evaluación psicológica", "Taller grupal"],
  },
  {
    id: "b-women",
    incomeBase: 6000,
    growth: 0.035,
    entries: [3, 3],
    ticket: [120, 300],
    feeRatio: 0.38,
    locationWeights: { "l-quito-norte": 0.31, "l-cumbaya": 0.34, "l-chillos": 0.15, "l-online": 0.2 },
    services: ["Terapia individual", "Paquete mensual", "Consulta online"],
  },
  {
    id: "b-men",
    incomeBase: 4400,
    growth: 0.02,
    entries: [2, 2],
    ticket: [110, 280],
    feeRatio: 0.42,
    locationWeights: { "l-quito-norte": 0.4, "l-cumbaya": 0.25, "l-chillos": 0.15, "l-online": 0.2 },
    services: ["Terapia individual", "Consulta online"],
  },
  {
    id: "b-family",
    incomeBase: 3000,
    growth: -0.01,
    entries: [2, 2],
    ticket: [150, 320],
    feeRatio: 0.66, // margen delgado → marca a revisar
    locationWeights: { "l-quito-norte": 0.3, "l-cumbaya": 0.42, "l-chillos": 0.2, "l-online": 0.08 },
    services: ["Terapia de pareja", "Terapia individual"],
  },
  {
    id: "b-corporate",
    incomeBase: 4200,
    growth: 0.05,
    entries: [1, 2],
    ticket: [1600, 4200],
    feeRatio: 0.28,
    locationWeights: { "l-quito-norte": 0.3, "l-cumbaya": 0.2, "l-chillos": 0.1, "l-online": 0.4 },
    sporadic: true,
    services: ["Convenio empresarial", "Taller grupal"],
  },
];

// Coste relativo por local (Online más barato → mejor margen; Cumbayá más caro)
const LOCATION_COST_FACTOR: Record<string, number> = {
  "l-quito-norte": 1.0,
  "l-cumbaya": 1.22,
  "l-chillos": 1.05,
  "l-online": 0.76,
};

const PAYMENT_METHODS: PaymentMethod[] = ["cash", "transfer", "card", "other"];

function monthsBack(reference: Date, count: number): string[] {
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(reference.getFullYear(), reference.getMonth() - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

/**
 * Deterministic mock transactions across the last 6 months.
 * Pass a fixed `reference` in tests for stable output.
 */
export function generateMockTransactions(
  reference: Date = new Date(),
): FinancialTransaction[] {
  const rng = mulberry32(20260101);
  const rand = (min: number, max: number) => min + rng() * (max - min);
  const randInt = (min: number, max: number) => Math.floor(rand(min, max + 1));
  const chance = (p: number) => rng() < p;
  const round2 = (n: number) => Math.round(n * 100) / 100;

  const months = monthsBack(reference, 6);
  const txns: FinancialTransaction[] = [];
  let seq = 0;

  const pushId = () => `demo-${String(++seq).padStart(4, "0")}`;

  const pickLocation = (weights: Record<string, number>): string => {
    const roll = rng();
    let acc = 0;
    for (const [id, w] of Object.entries(weights)) {
      acc += w;
      if (roll <= acc) return id;
    }
    return Object.keys(weights)[0];
  };

  const refMonthKey = `${reference.getFullYear()}-${String(
    reference.getMonth() + 1,
  ).padStart(2, "0")}`;
  const refDay = reference.getDate();

  const dayInMonth = (month: string): string => {
    const [y, m] = month.split("-").map(Number);
    // Current month: don't generate future-dated movements.
    const maxDay = month === refMonthKey ? Math.max(1, Math.min(27, refDay)) : 27;
    const day = randInt(1, maxDay);
    return `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  };

  const stamp = (date: string) => `${date}T09:00:00.000Z`;

  const isCurrentMonth = (month: string, idx: number) => idx === months.length - 1;
  const marketingSpikeMonth = months[months.length - 3]; // campaña fuerte hace ~2 meses

  // Shared overhead (arriendo, servicios, admin…) is allocated across brands
  // proportionally to their size, so no single brand's margin is distorted.
  const brandWeights: [string, number][] = BRAND_PROFILES.map((p) => [
    p.id,
    p.incomeBase,
  ]);
  const brandWeightSum = brandWeights.reduce((a, [, w]) => a + w, 0);
  const pickBrand = (): string => {
    const roll = rng() * brandWeightSum;
    let acc = 0;
    for (const [id, w] of brandWeights) {
      acc += w;
      if (roll <= acc) return id;
    }
    return brandWeights[0][0];
  };

  months.forEach((month, monthIdx) => {
    // ---- Ingresos (+ honorarios ligados por local) ----
    for (const profile of BRAND_PROFILES) {
      // Convenios: no todos los meses, pero siempre en el mes en curso (para
      // que el mes más reciente refleje bien el crecimiento del negocio).
      if (
        profile.sporadic &&
        !isCurrentMonth(month, monthIdx) &&
        chance(0.4)
      )
        continue;

      const growthFactor = Math.pow(1 + profile.growth, monthIdx);
      const monthlyTarget = profile.incomeBase * growthFactor;
      const nEntries = randInt(profile.entries[0], profile.entries[1]);
      if (nEntries === 0) continue;

      // Distribute the monthly target across entries with jitter (each entry
      // bundles several sessions/services). Corporate uses lump-sum tickets.
      const weights = Array.from({ length: nEntries }, () => rand(0.7, 1.3));
      const weightSum = weights.reduce((a, w) => a + w, 0);

      for (let i = 0; i < nEntries; i++) {
        const amount = profile.sporadic
          ? round2(rand(profile.ticket[0], profile.ticket[1]))
          : round2((monthlyTarget * weights[i]) / weightSum);

        const locationId = pickLocation(profile.locationWeights);
        const service = profile.services[randInt(0, profile.services.length - 1)];
        const date = dayInMonth(month);

        // Estados: mayormente pagado; mes actual con algunos pendientes; pocos cancelados
        // Uniform low rates so the current month isn't systematically
        // depressed vs the previous one (pending would otherwise only hit it).
        let status: TransactionStatus = "paid";
        if (chance(0.07)) status = "pending";
        else if (chance(0.04)) status = "cancelled";

        const external = chance(0.18)
          ? ("accounting_system" as const)
          : ("manual" as const);

        txns.push({
          id: pushId(),
          date,
          type: "income",
          brandId: profile.id,
          locationId,
          category: service,
          description: `${service} · ${brandById.get(profile.id)?.name ?? ""}`,
          amount,
          paymentMethod: PAYMENT_METHODS[randInt(0, PAYMENT_METHODS.length - 1)],
          status,
          reference: profile.sporadic ? `CONV-${randInt(1000, 9999)}` : `ING-${randInt(1000, 9999)}`,
          notes:
            profile.id === "b-corporate"
              ? "Convenio empresarial · referencia interna"
              : undefined,
          createdAt: stamp(date),
          updatedAt: stamp(date),
          externalSystem: external,
          documentType: profile.sporadic ? "invoice" : "receipt",
          documentNumber: `001-001-${randInt(100000, 999999)}`,
          accountingStatus:
            external === "accounting_system" ? "synced" : "not_synced",
        });

        // Honorarios profesionales ligados a ese ingreso/local (motor del margen)
        if (status !== "cancelled") {
          const feeFactor = LOCATION_COST_FACTOR[locationId] ?? 1;
          const feeAmount = round2(amount * profile.feeRatio * feeFactor);
          const feeStatus: TransactionStatus =
            status === "pending" && chance(0.5) ? "pending" : "paid";
          txns.push({
            id: pushId(),
            date,
            type: "expense",
            brandId: profile.id,
            locationId,
            costCenterId: "cc-fees",
            category: "Honorarios profesionales",
            description: `Honorarios · ${service}`,
            amount: feeAmount,
            status: feeStatus,
            provider: "Equipo terapéutico",
            createdAt: stamp(date),
            updatedAt: stamp(date),
            externalSystem: "manual",
            accountingStatus: chance(0.1) ? "needs_review" : "not_synced",
          });
        }
      }
    }

    // ---- Gastos fijos por local (arriendo, servicios) ----
    for (const location of locations) {
      if (location.type === "online") continue; // Online no paga arriendo → mejor margen
      const rentBase =
        location.id === "l-cumbaya" ? 1450 : location.id === "l-quito-norte" ? 1250 : 720;
      const rentDate = `${month}-05`;
      txns.push({
        id: pushId(),
        date: rentDate,
        type: "expense",
        brandId: pickBrand(), // gasto compartido, prorrateado por tamaño de marca
        locationId: location.id,
        costCenterId: "cc-rent",
        category: "Arriendo",
        description: `Arriendo sede ${location.name}`,
        amount: rentBase,
        status: "paid",
        provider: `Inmobiliaria ${location.city}`,
        createdAt: stamp(rentDate),
        updatedAt: stamp(rentDate),
        externalSystem: "manual",
        documentType: "invoice",
        accountingStatus: "not_synced",
      });

      const utilDate = `${month}-08`;
      txns.push({
        id: pushId(),
        date: utilDate,
        type: "expense",
        brandId: pickBrand(),
        locationId: location.id,
        costCenterId: "cc-utilities",
        category: "Servicios básicos",
        description: `Servicios básicos ${location.name}`,
        amount: round2(location.id === "l-cumbaya" ? rand(220, 290) : rand(120, 200)),
        status: isCurrentMonth(month, monthIdx) && chance(0.4) ? "pending" : "paid",
        provider: "Servicios públicos",
        createdAt: stamp(utilDate),
        updatedAt: stamp(utilDate),
        externalSystem: "manual",
        accountingStatus: "not_synced",
      });
    }

    // ---- Marketing (recurrente + una campaña fuerte) ----
    const isSpike = month === marketingSpikeMonth;
    const mktDate = `${month}-12`;
    txns.push({
      id: pushId(),
      date: mktDate,
      type: "expense",
      brandId: isSpike ? "b-children" : pickBrand(),
      locationId: "l-online",
      costCenterId: "cc-marketing",
      category: "Marketing",
      description: isSpike
        ? "Campaña de captación (inversión extraordinaria)"
        : "Pauta digital y contenidos",
      amount: round2(isSpike ? rand(3200, 3900) : rand(520, 780)),
      status: "paid",
      provider: "Agencia digital",
      createdAt: stamp(mktDate),
      updatedAt: stamp(mktDate),
      externalSystem: "manual",
      documentType: "invoice",
      accountingStatus: "not_synced",
    });

    // ---- Administración ----
    const admDate = `${month}-10`;
    txns.push({
      id: pushId(),
      date: admDate,
      type: "expense",
      brandId: pickBrand(),
      locationId: "l-quito-norte",
      costCenterId: "cc-admin",
      category: "Administración",
      description: "Gastos administrativos y contables",
      amount: round2(rand(780, 1020)),
      status: "paid",
      provider: "Servicios administrativos",
      createdAt: stamp(admDate),
      updatedAt: stamp(admDate),
      externalSystem: "manual",
      accountingStatus: "not_synced",
    });

    // ---- Plataformas digitales / tecnología ----
    const techDate = `${month}-06`;
    txns.push({
      id: pushId(),
      date: techDate,
      type: "expense",
      brandId: pickBrand(),
      locationId: "l-online",
      costCenterId: "cc-technology",
      category: "Plataformas digitales",
      description: "Agenda, videollamadas y suscripciones",
      amount: round2(rand(240, 360)),
      status: "paid",
      provider: "Proveedores SaaS",
      createdAt: stamp(techDate),
      updatedAt: stamp(techDate),
      externalSystem: "csv_import",
      accountingStatus: "synced",
    });
  });

  // ---- Gastos extraordinarios (mantenimiento) ----
  const maint1 = `${months[1]}-18`;
  txns.push({
    id: pushId(),
    date: maint1,
    type: "expense",
    brandId: "b-family",
    locationId: "l-cumbaya",
    costCenterId: "cc-maintenance",
    category: "Mantenimiento",
    description: "Reparación de instalaciones (extraordinario)",
    amount: 1480,
    status: "paid",
    provider: "Contratista local",
    createdAt: stamp(maint1),
    updatedAt: stamp(maint1),
    externalSystem: "manual",
    documentType: "invoice",
    accountingStatus: "needs_review",
  });
  const maint2 = `${months[4]}-22`;
  txns.push({
    id: pushId(),
    date: maint2,
    type: "expense",
    brandId: "b-women",
    locationId: "l-quito-norte",
    costCenterId: "cc-maintenance",
    category: "Mantenimiento",
    description: "Adecuación de consultorios",
    amount: 860,
    status: "paid",
    provider: "Contratista local",
    createdAt: stamp(maint2),
    updatedAt: stamp(maint2),
    externalSystem: "manual",
    accountingStatus: "not_synced",
  });

  return txns.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
