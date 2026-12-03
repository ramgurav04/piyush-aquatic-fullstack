import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StaffManagementPage } from './StaffManagementPage';
import { StaffTasksPage } from './StaffTasksPage';
import type { StaffMember, WorkAssignment } from '@/services/contracts/teamService';

const mocks = vi.hoisted(() => ({
  getStaff: vi.fn(),
  createStaff: vi.fn(),
  getAssignments: vi.fn(),
  createAssignment: vi.fn(),
  getMyAssignments: vi.fn(),
  updateMyAssignment: vi.fn(),
}));

vi.mock('@/services', () => ({
  teamService: mocks,
}));

vi.mock('@/services/apiConfig', () => ({
  apiConfig: { isMockMode: false },
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 'admin-1' } }),
}));

const staff: StaffMember = {
  id: 'staff-1',
  username: 'jane.farm',
  name: 'Jane Farm',
  active: true,
  createdAt: '2026-06-01T10:00:00Z',
};

const assignment: WorkAssignment = {
  id: 'task-1',
  title: 'Check water quality',
  description: 'Record pH and temperature.',
  area: 'Nursery',
  assignedToId: staff.id,
  assignedToName: staff.name,
  createdByName: 'Admin',
  dueDate: '2026-06-10',
  status: 'OPEN',
  createdAt: '2026-06-01T10:00:00Z',
  updatedAt: '2026-06-01T10:00:00Z',
};

const renderPage = (page: React.ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      {page}
    </QueryClientProvider>
  );
};

beforeEach(() => {
  mocks.getStaff.mockResolvedValue([]);
  mocks.createStaff.mockResolvedValue(staff);
  mocks.getAssignments.mockResolvedValue([]);
  mocks.createAssignment.mockResolvedValue(assignment);
  mocks.getMyAssignments.mockResolvedValue([assignment]);
  mocks.updateMyAssignment.mockResolvedValue({ ...assignment, status: 'IN_PROGRESS' });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('staff management and tasks', () => {
  it('creates a staff login account with the entered username and password', async () => {
    renderPage(<StaffManagementPage />);

    fireEvent.change(screen.getByLabelText('Staff name'), { target: { value: staff.name } });
    fireEvent.change(screen.getByLabelText(/Username/), { target: { value: staff.username } });
    fireEvent.change(screen.getByLabelText(/Initial password/), { target: { value: 'SecureStaffPass123!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create staff account' }));

    await waitFor(() => expect(mocks.createStaff).toHaveBeenCalled());
    expect(await screen.findByText(/Staff account "jane\.farm" created/)).toBeTruthy();
    expect(mocks.createStaff).toHaveBeenCalledWith({
      username: 'jane.farm',
      name: 'Jane Farm',
      password: 'SecureStaffPass123!',
    });
  });

  it('assigns work to an active staff member', async () => {
    mocks.getStaff.mockResolvedValue([staff]);
    renderPage(<StaffManagementPage />);

    fireEvent.change(await screen.findByLabelText('Task title'), { target: { value: assignment.title } });
    fireEvent.change(screen.getByLabelText('Area'), { target: { value: assignment.area } });
    fireEvent.change(screen.getByLabelText('Assign to'), { target: { value: staff.id } });
    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: assignment.dueDate } });
    fireEvent.change(screen.getByLabelText('Instructions'), { target: { value: assignment.description } });
    fireEvent.click(screen.getByRole('button', { name: 'Assign work' }));

    expect(await screen.findByText(/Work assigned to Jane Farm/)).toBeTruthy();
    expect(mocks.createAssignment).toHaveBeenCalledWith({
      title: assignment.title,
      description: assignment.description,
      area: assignment.area,
      assignedToId: staff.id,
      dueDate: assignment.dueDate,
    });
  });

  it('lets staff update the status of their own task', async () => {
    renderPage(<StaffTasksPage />);

    fireEvent.change(await screen.findByLabelText('Status for Check water quality'), {
      target: { value: 'IN_PROGRESS' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save/ }));

    expect(await screen.findByText(/Updated "Check water quality"/)).toBeTruthy();
    expect(mocks.updateMyAssignment).toHaveBeenCalledWith('task-1', 'IN_PROGRESS');
  });
});
