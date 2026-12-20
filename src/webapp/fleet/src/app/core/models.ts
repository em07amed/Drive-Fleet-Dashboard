/** Shapes of the Drive Fleet API (see the Spring models in com.drivefleet.api.model). */

export type Lang = 'ar' | 'en';
export type RoleName = 'ADMIN' | 'MANAGER' | 'DRIVER';
export type FuelType = 'PETROL' | 'DIESEL';
export type DriverStatus = 'ACTIVE' | 'DISABLED';

export interface Named {
  arabicName?: string | null;
  englishName?: string | null;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}

export interface SessionUser {
  id: number;
  username: string;
  fullName: string;
  roles: RoleName[];
  companyId: number | null;
  companyName: string | null;
  mustChangePassword: boolean;
}

export interface SessionResponse {
  expiresAt: string;
  user: SessionUser;
}

export interface Company {
  id?: number;
  name: string;
  timezone: string;
  speedLimitCityKmh: number;
  speedLimitHighwayKmh: number;
  fuelGapPct: number;
  consentVersion?: string;
}

export interface WorkSchedule {
  /** ISO days: 1 = Monday .. 7 = Sunday. */
  days: number[];
  start: string;
  end: string;
}

export interface Vehicle {
  id: number;
  plate: string;
  make: string | null;
  model: string | null;
  year: number | null;
  fuelType: FuelType;
  engineLitres: number | null;
  odometerKm: number | null;
  adapterAddress: string | null;
  archived: boolean;
  currentDriver: { id: number; name: string } | null;
}

export type VehicleRequest = Omit<Vehicle, 'id' | 'archived' | 'currentDriver'>;

export interface Driver {
  id: number;
  name: string;
  phone: string | null;
  username: string;
  status: DriverStatus;
  vehicle: { id: number; plate: string } | null;
}

export interface DriverAssignment {
  id: number;
  vehicle: { id: number; plate: string };
  fromAt: string;
  toAt: string | null;
}
