import { VehicleFormData } from "@/app/(site)/sell-your-car/page";

// lib/vin.ts
export type NhtsaRow = { Variable: string; Value: string | null };

const pick = (rows: NhtsaRow[], name: string) =>
  rows.find((r) => r.Variable === name)?.Value ?? null;

export function mapNhtsaToForm(rows: NhtsaRow[]): Partial<VehicleFormData> {
  const make = pick(rows, "Make") || undefined;
  const model = pick(rows, "Model") || undefined;
  const year = pick(rows, "Model Year") || undefined;
  const trimRaw = pick(rows, "Trim") || undefined; // may be "Latitude, Longitude"
  const bodyClass = pick(rows, "Body Class") || undefined;
  const doors = pick(rows, "Doors") || undefined;

  const dispL = pick(rows, "Displacement (L)");
  const cyl = pick(rows, "Engine Number of Cylinders");
  const fuel = pick(rows, "Fuel Type - Primary");
  const turbo = pick(rows, "Turbo");
  const hp = pick(rows, "Engine Brake (hp) From");
  const engine =
    [
      dispL ? `${dispL}L` : null,
      cyl ? `${cyl}-Cylinder` : null,
      fuel || null,
      turbo === "Yes" ? "Turbo" : null,
      hp ? `${hp} hp` : null,
    ]
      .filter(Boolean)
      .join(", ") || undefined;

  const transStyle = pick(rows, "Transmission Style");
  const transSpeeds = pick(rows, "Transmission Speeds");
  const transmission =
    [transSpeeds ? `${transSpeeds}-Speed` : null, transStyle || null]
      .filter(Boolean)
      .join(" ") || undefined;

  const driveType = pick(rows, "Drive Type") || undefined;
  const plantCity = pick(rows, "Plant City") || undefined;
  const plantCountry = pick(rows, "Plant Country") || undefined;
  const steering = pick(rows, "Steering Location") || undefined;

  return {
    make,
    model,
    year,
    trim: trimRaw || undefined,
    style: bodyClass || undefined,
    engine,
    transmission,
    driveType,
    doors,
    plantCity,
    plantCountry,
    steering,
    vinDecodedRaw: rows,
  };
}

export async function decodeVin(vin: string): Promise<NhtsaRow[]> {
  const url = `https://vpic.nhtsa.dot.gov/api/vehicles/decodevinextended/${encodeURIComponent(
    vin
  )}?format=json`;

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`NHTSA decode failed: ${res.status}`);
  const json = await res.json();
  // Normalize into small shape
  return (json?.Results ?? []).map((r: any) => ({
    Variable: r.Variable,
    Value: r.Value ?? null,
  }));
}
