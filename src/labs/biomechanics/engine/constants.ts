/** Physical constants used by the laboratory's models. These are constants of nature or of convention, not hockey measurements. */

/** Standard acceleration of gravity, m/s² (conventional value, CGPM 1901). */
export const G = 9.80665;

/** Density of air in the International Standard Atmosphere at sea level, 15 °C: kg/m³. Adjustable in the models. */
export const RHO_AIR_STD = 1.225;

export const DEG = Math.PI / 180;
export const toRad = (deg: number) => deg * DEG;
export const toDeg = (rad: number) => rad / DEG;
export const KMH = 3.6; // 1 m/s = 3.6 km/h
