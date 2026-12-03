export interface StaffMember {
  id: string;
  username: string;
  name: string;
  active: boolean;
  createdAt: string;
}

export interface CreateStaffInput {
  username: string;
  name: string;
  password: string;
}

export type AssignmentStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';

export interface WorkAssignment {
  id: string;
  title: string;
  description: string | null;
  area: string;
  assignedToId: string;
  assignedToName: string;
  createdByName: string;
  dueDate: string | null;
  status: AssignmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssignmentInput {
  title: string;
  description: string;
  area: string;
  assignedToId: string;
  dueDate: string | null;
}

export interface ITeamService {
  getStaff(): Promise<StaffMember[]>;
  createStaff(input: CreateStaffInput): Promise<StaffMember>;
  getAssignments(): Promise<WorkAssignment[]>;
  createAssignment(input: CreateAssignmentInput): Promise<WorkAssignment>;
  getMyAssignments(): Promise<WorkAssignment[]>;
  updateMyAssignment(id: string, status: AssignmentStatus): Promise<WorkAssignment>;
}
