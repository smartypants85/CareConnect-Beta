export const LANGUAGES = ["en", "es", "fr", "ru", "ar", "zh"] as const;
export const NEEDS = ["primary", "children", "women", "dental", "mental", "vision", "pharmacy"] as const;
export const INSURANCES = ["medicaid", "medicare", "private", "uninsured", "unsure"] as const;

export type Language = (typeof LANGUAGES)[number];
export type Need = (typeof NEEDS)[number];
export type Insurance = (typeof INSURANCES)[number];

/**
 * How a clinic supports a language, as stated by the source listed with the clinic:
 * staff speak it, interpreters are offered, or only forms or web pages are translated.
 */
export type LanguageSupport = "staff" | "interpreter" | "written";

export type Clinic = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  lat: number;
  lng: number;
  phone: string;
  website: string;
  /** Page for booking or becoming a patient, when the clinic has one. */
  bookingUrl: string | null;
  /** Offered at this site. */
  services: Need[];
  /** Offered by the same organization, though not confirmed for this site. */
  orgServices: Need[];
  /** Keyed by language code; "*" means any language. */
  languages: Partial<Record<Language | "*", LanguageSupport>>;
  /** Only what the clinic states. A missing plan was not stated, not refused. */
  insurance: Exclude<Insurance, "unsure">[];
  /**
   * Member of the federal Health Center Program, which requires centers to take part in Medicaid and
   * Medicare, discount fees for uninsured patients, and provide interpretation.
   * https://bphc.hrsa.gov/compliance/compliance-manual
   */
  federallyFunded: boolean;
  source: string;
  checked: string;
};

/** ZIP code to [latitude, longitude]. */
export type ZipTable = Record<string, number[]>;

export type Answers = { need: Need; language: Language; insurance: Insurance; zip: string };

export type LanguageStatus = LanguageSupport | "ask" | "unknown";
export type NeedStatus = "site" | "organization" | "unknown";
export type Match = {
  clinic: Clinic;
  /** 0 to 100 */
  score: number;
  miles: number;
  language: LanguageStatus;
  insuranceListed: boolean;
  need: NeedStatus;
};

/** Most important first: language, insurance, need, distance. */
export const WEIGHTS = { language: 40, insurance: 30, need: 20, distance: 10 };

/** Clinics farther than this are only used when fewer than three are closer. */
export const NEARBY_MILES = 50;

const LANGUAGE_SCORE: Record<LanguageStatus, number> = {
  staff: 1,
  interpreter: 0.75,
  written: 0.5,
  ask: 0.4,
  unknown: 0,
};

/**
 * Sources list what a clinic takes, not what it refuses, so a missing plan means "ask", not "no".
 * Kept below 1/3 so that insurance (30) still outweighs need (20).
 */
const INSURANCE_NOT_STATED = 0.3;

const NEED_SCORE: Record<NeedStatus, number> = { site: 1, organization: 0.5, unknown: 0 };

function languageStatus(clinic: Clinic, language: Language): LanguageStatus {
  if (language === "en") return "staff";
  const fallback = clinic.federallyFunded ? "ask" : "unknown";
  const options: LanguageStatus[] = [clinic.languages[language] ?? "unknown", clinic.languages["*"] ?? "unknown", fallback];
  return options.reduce((best, s) => (LANGUAGE_SCORE[s] > LANGUAGE_SCORE[best] ? s : best));
}

function milesBetween([lat1, lon1]: number[], [lat2, lon2]: number[]): number {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Returns the best clinics, or undefined when the ZIP code is outside the covered area. */
export function matchClinics(answers: Answers, clinics: Clinic[], zips: ZipTable, count = 3): Match[] | undefined {
  const home = zips[answers.zip];
  if (!home) return undefined;
  // Someone unsure about coverage is safest at a clinic that also sees uninsured patients.
  const insurance = answers.insurance === "unsure" ? "uninsured" : answers.insurance;

  const all = clinics
    // A site that only does, say, dental work can't help with anything else.
    .filter((clinic) => clinic.services.includes("primary") || clinic.services.includes(answers.need))
    .map((clinic): Match => {
      const miles = milesBetween(home, [clinic.lat, clinic.lng]);
      const language = languageStatus(clinic, answers.language);
      const insuranceListed =
        clinic.insurance.includes(insurance) || (clinic.federallyFunded && insurance !== "private");
      const need: NeedStatus = clinic.services.includes(answers.need)
        ? "site"
        : clinic.orgServices.includes(answers.need)
          ? "organization"
          : "unknown";
      const score =
        WEIGHTS.language * LANGUAGE_SCORE[language] +
        WEIGHTS.insurance * (insuranceListed ? 1 : INSURANCE_NOT_STATED) +
        WEIGHTS.need * NEED_SCORE[need] +
        WEIGHTS.distance * Math.max(0, 1 - miles / NEARBY_MILES);
      return { clinic, score: Math.round(score * 10) / 10, miles, language, insuranceListed, need };
    });

  const byScore = (a: Match, b: Match) => b.score - a.score || a.miles - b.miles;
  const nearby = all.filter((m) => m.miles <= NEARBY_MILES).sort(byScore).slice(0, count);
  if (nearby.length === count) return nearby;
  const farther = all.filter((m) => m.miles > NEARBY_MILES).sort((a, b) => a.miles - b.miles);
  return [...nearby, ...farther.slice(0, count - nearby.length)];
}
