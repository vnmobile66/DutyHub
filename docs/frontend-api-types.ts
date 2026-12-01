export type Role = 'HR' | 'USER';
export type UserStatus = 'ACTIVE' | 'LOCKED' | 'INACTIVE';
export type DutyStatus = 'EMPTY' | 'SHORTAGE' | 'ENOUGH' | 'EXCESS';
export interface ApiResponse<T> { success: true; message: string; data: T; meta: PaginationMeta | null; }
export interface PaginationMeta { page: number; limit: number; total: number; totalPages: number; }
export interface User { _id: string; employeeCode: string; fullName: string; email: string | null; phone: string | null; address: string | null; department: string | null; role: Role; status: UserStatus; createdAt: string; updatedAt: string; }
export interface DutySchedule { _id: string; dutyDate: string; requiredCount: number; actualCount: number; status: DutyStatus; personnelIds: string[]; createdAt: string; updatedAt: string; }
