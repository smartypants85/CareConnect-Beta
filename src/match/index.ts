import clinics from "../data/clinics.json";
import ncZips from "../data/ncZips.json";
import { Answers, Clinic, matchClinics, ZipTable } from "./match";

export * from "./match";

// The clinic list ships with the app, so matching needs no connection.
export const findClinics = (answers: Answers) => matchClinics(answers, clinics as Clinic[], ncZips as ZipTable);

export const isCoveredZip = (zip: string) => zip in ncZips;
