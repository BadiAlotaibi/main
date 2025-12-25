
export enum LockerStatus {
  OPEN = 'OPEN',
  LOCKED = 'LOCKED',
  NA = 'N/A'
}

export interface Locker {
  id: string;
  number: string;
  status: LockerStatus;
  userName: string;
  lastStatusChange: number; // Timestamp
  createdAt: number;
}

export interface LockerFormData {
  number: string;
  userName: string;
  status: LockerStatus;
}

export interface AppNotification {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  timestamp: number;
}
