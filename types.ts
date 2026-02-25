import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Complaint {
  id: number;
  user_id: number | null;
  name: string;
  phone: string;
  city: string;
  area: string;
  address: string;
  issue: string;
  photo_url: string;
  gps_location: string;
  created_at: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
}

export interface Shutdown {
  id: number;
  area_name: string;
  shutdown_date: string;
  start_time: string;
  end_time: string;
  reason: string;
}

export interface WaterFlow {
  id: number;
  area_name: string;
  flow_status: string;
  date: string;
  time: string;
  remarks: string;
}
