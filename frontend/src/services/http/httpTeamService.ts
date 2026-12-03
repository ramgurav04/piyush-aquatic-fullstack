import type {
  CreateAssignmentInput,
  CreateStaffInput,
  ITeamService,
  StaffMember,
  WorkAssignment,
  AssignmentStatus,
} from '../contracts/teamService';
import { apiClient } from './apiClient';

export class HttpTeamService implements ITeamService {
  public async getStaff(): Promise<StaffMember[]> {
    const response = await apiClient.get<StaffMember[]>('/admin/staff');
    return response.data;
  }

  public async createStaff(input: CreateStaffInput): Promise<StaffMember> {
    const response = await apiClient.post<StaffMember>('/admin/staff', input);
    return response.data;
  }

  public async getAssignments(): Promise<WorkAssignment[]> {
    const response = await apiClient.get<WorkAssignment[]>('/admin/assignments');
    return response.data;
  }

  public async createAssignment(input: CreateAssignmentInput): Promise<WorkAssignment> {
    const response = await apiClient.post<WorkAssignment>('/admin/assignments', input);
    return response.data;
  }

  public async getMyAssignments(): Promise<WorkAssignment[]> {
    const response = await apiClient.get<WorkAssignment[]>('/staff/assignments');
    return response.data;
  }

  public async updateMyAssignment(id: string, status: AssignmentStatus): Promise<WorkAssignment> {
    const response = await apiClient.patch<WorkAssignment>(
      `/staff/assignments/${encodeURIComponent(id)}`,
      { status }
    );
    return response.data;
  }
}

export const httpTeamService = new HttpTeamService();
