import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, UserPlus } from 'lucide-react';
import { apiConfig } from '@/services/apiConfig';
import { teamService } from '@/services';
import type { StaffMember, WorkAssignment } from '@/services/contracts/teamService';
import { getServiceErrorMessage } from '@/services/http/errorMessage';
import { useAuth } from '@/hooks/useAuth';

export const StaffManagementPage: React.FC = () => {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [assignments, setAssignments] = useState<WorkAssignment[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [savingStaff, setSavingStaff] = useState(false);
  const [savingAssignment, setSavingAssignment] = useState(false);
  const [staffForm, setStaffForm] = useState({ username: '', name: '', password: '' });
  const [assignmentForm, setAssignmentForm] = useState({
    title: '',
    description: '',
    area: 'General',
    assignedToId: '',
    dueDate: '',
  });

  const queryClient = useQueryClient();
  const { user } = useAuth();
  const teamQueryKey = ['team-management', user?.id];
  const teamQuery = useQuery({
    queryKey: teamQueryKey,
    enabled: !apiConfig.isMockMode,
    queryFn: async () => {
    const [staffRecords, taskRecords] = await Promise.all([
      teamService.getStaff(),
      teamService.getAssignments(),
    ]);
      return { staff: staffRecords, assignments: taskRecords };
    },
  });
  const staffRecords = teamQuery.data?.staff ?? staff;
  const taskRecords = teamQuery.data?.assignments ?? assignments;
  const errorMessage = error || (teamQuery.error ? getServiceErrorMessage(teamQuery.error) : '');

  const createStaff = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingStaff(true);
    setError('');
    setNotice('');
    try {
      const created = await teamService.createStaff(staffForm);
      setStaff((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
      queryClient.setQueryData<{ staff: StaffMember[]; assignments: WorkAssignment[] }>(
        teamQueryKey,
        (current) => ({
          staff: [...(current?.staff ?? []), created].sort((a, b) => a.name.localeCompare(b.name)),
          assignments: current?.assignments ?? [],
        })
      );
      await queryClient.invalidateQueries({ queryKey: teamQueryKey });
      setAssignmentForm((current) => ({ ...current, assignedToId: current.assignedToId || created.id }));
      setStaffForm({ username: '', name: '', password: '' });
      setNotice(`Staff account "${created.username}" created. Share the initial password with them securely.`);
    } catch (saveError) {
      setError(getServiceErrorMessage(saveError));
    } finally {
      setSavingStaff(false);
    }
  };

  const createAssignment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingAssignment(true);
    setError('');
    setNotice('');
    try {
      const created = await teamService.createAssignment({
        ...assignmentForm,
        dueDate: assignmentForm.dueDate || null,
      });
      setAssignments((current) => [created, ...current]);
      queryClient.setQueryData<{ staff: StaffMember[]; assignments: WorkAssignment[] }>(
        teamQueryKey,
        (current) => ({
          staff: current?.staff ?? [],
          assignments: [created, ...(current?.assignments ?? [])],
        })
      );
      await queryClient.invalidateQueries({ queryKey: teamQueryKey });
      setAssignmentForm((current) => ({ ...current, title: '', description: '', dueDate: '' }));
      setNotice(`Work assigned to ${created.assignedToName}.`);
    } catch (saveError) {
      setError(getServiceErrorMessage(saveError));
    } finally {
      setSavingAssignment(false);
    }
  };

  if (apiConfig.isMockMode) {
    return (
      <div className="management-page">
        <div className="management-page-title">
          <div><span className="eyebrow">TEAM OPERATIONS</span><h1>Staff & work assignments</h1><p>Create staff login accounts and assign trackable work.</p></div>
          <span className="demo-pill">API REQUIRED</span>
        </div>
        <section className="management-panel">
          <div className="admin-empty-state">
            <ClipboardList size={24} />
            <b>Staff management needs the farm API</b>
            <p>Configure the backend and set <code>VITE_USE_MOCKS=false</code> to create staff accounts and assign work.</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="management-page">
      <div className="management-page-title">
        <div><span className="eyebrow">TEAM OPERATIONS</span><h1>Staff & work assignments</h1><p>Create staff login accounts and assign trackable work.</p></div>
      </div>
      {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
      {notice && <p className="form-success" role="status">{notice}</p>}

      <div className="admin-entry-grid">
        <section className="management-panel admin-entry-panel">
          <div className="management-panel-heading"><div><UserPlus size={18} /><b>Create staff account</b></div></div>
          <form className="admin-form" onSubmit={createStaff}>
            <label className="admin-field">Staff name<input required maxLength={120} value={staffForm.name} onChange={(event) => setStaffForm({ ...staffForm, name: event.target.value })} /></label>
            <label className="admin-field">Username<input required minLength={3} maxLength={80} pattern="[A-Za-z0-9._-]{3,80}" autoComplete="off" value={staffForm.username} onChange={(event) => setStaffForm({ ...staffForm, username: event.target.value })} /><small>3–80 letters, numbers, dots, underscores or hyphens.</small></label>
            <label className="admin-field">Initial password<input required type="password" minLength={12} maxLength={72} autoComplete="new-password" value={staffForm.password} onChange={(event) => setStaffForm({ ...staffForm, password: event.target.value })} /><small>Minimum 12 characters. Share it with the staff member securely.</small></label>
            <button className="admin-submit" type="submit" disabled={savingStaff}>{savingStaff ? 'Creating…' : 'Create staff account'}</button>
          </form>
        </section>

        <section className="management-panel admin-entry-panel">
          <div className="management-panel-heading"><div><ClipboardList size={18} /><b>Assign work</b></div></div>
          <form className="admin-form" onSubmit={createAssignment}>
            <label className="admin-field">Task title<input required maxLength={160} value={assignmentForm.title} onChange={(event) => setAssignmentForm({ ...assignmentForm, title: event.target.value })} /></label>
            <label className="admin-field">Area<input required maxLength={60} value={assignmentForm.area} onChange={(event) => setAssignmentForm({ ...assignmentForm, area: event.target.value })} /></label>
            <label className="admin-field">Assign to<select required value={assignmentForm.assignedToId} onChange={(event) => setAssignmentForm({ ...assignmentForm, assignedToId: event.target.value })}><option value="">Select staff member</option>{staffRecords.filter((member) => member.active).map((member) => <option key={member.id} value={member.id}>{member.name} (@{member.username})</option>)}</select></label>
            <label className="admin-field">Due date<input type="date" value={assignmentForm.dueDate} onChange={(event) => setAssignmentForm({ ...assignmentForm, dueDate: event.target.value })} /></label>
            <label className="admin-field admin-field-wide">Instructions<textarea maxLength={1200} rows={3} value={assignmentForm.description} onChange={(event) => setAssignmentForm({ ...assignmentForm, description: event.target.value })} /></label>
            <button className="admin-submit" type="submit" disabled={savingAssignment || staffRecords.length === 0}>{savingAssignment ? 'Assigning…' : 'Assign work'}</button>
            {staffRecords.length === 0 && <p className="admin-help">Create an active staff account before assigning work.</p>}
          </form>
        </section>
      </div>

      <section className="management-panel">
        <div className="management-panel-heading"><div><ClipboardList size={18} /><b>Assignments</b></div><span className="admin-record-count">{taskRecords.length} total</span></div>
        {teamQuery.isLoading ? <p className="admin-table-message" role="status">Loading team records…</p> : taskRecords.length === 0 ? <p className="admin-table-message">No work assigned yet.</p> : (
          <div className="management-table-wrap"><table className="management-table">
            <thead><tr><th>Task</th><th>Area</th><th>Assigned to</th><th>Due</th><th>Status</th></tr></thead>
            <tbody>{taskRecords.map((task) => <tr key={task.id}>
              <td><b>{task.title}</b>{task.description && <small className="team-task-description">{task.description}</small>}</td>
              <td>{task.area}</td><td>{task.assignedToName}</td><td>{task.dueDate || '—'}</td>
              <td><span className={`status-pill status-${task.status.toLowerCase()}`}>{task.status.replace('_', ' ')}</span></td>
            </tr>)}</tbody>
          </table></div>
        )}
      </section>
    </div>
  );
};
