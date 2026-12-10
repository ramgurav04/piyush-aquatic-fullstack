import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, ClipboardCheck } from 'lucide-react';
import { apiConfig } from '@/services/apiConfig';
import { teamService } from '@/services';
import type { AssignmentStatus, WorkAssignment } from '@/services/contracts/teamService';
import { getServiceErrorMessage } from '@/services/http/errorMessage';
import { useAuth } from '@/hooks/useAuth';

export const StaffTasksPage: React.FC = () => {
  const [statuses, setStatuses] = useState<Record<string, AssignmentStatus>>({});
  const [savingId, setSavingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const taskQueryKey = ['staff-assignments', user?.id];
  const taskQuery = useQuery({
    queryKey: taskQueryKey,
    enabled: !apiConfig.isMockMode && Boolean(user?.id),
    queryFn: () => teamService.getMyAssignments(),
  });
  const tasks: WorkAssignment[] = taskQuery.data ?? [];
  const errorMessage = error || (taskQuery.error ? getServiceErrorMessage(taskQuery.error) : '');

  const saveStatus = async (task: WorkAssignment) => {
    const status = statuses[task.id] ?? task.status;
    setSavingId(task.id);
    setError('');
    setNotice('');
    try {
      const updated = await teamService.updateMyAssignment(task.id, status);
      queryClient.setQueryData<WorkAssignment[]>(
        taskQueryKey,
        (current) => (current ?? []).map((item) => item.id === task.id ? updated : item)
      );
      setNotice(`Updated "${updated.title}".`);
    } catch (saveError) {
      setError(getServiceErrorMessage(saveError));
    } finally {
      setSavingId('');
    }
  };

  if (apiConfig.isMockMode) {
    return (
      <div className="management-page">
        <div className="management-page-title">
          <div><span className="eyebrow">MY WORK</span><h1>Assigned tasks</h1><p>Review your assignments and update their progress.</p></div>
          <span className="demo-pill">API REQUIRED</span>
        </div>
        <section className="management-panel">
          <div className="admin-empty-state">
            <ClipboardCheck size={24} />
            <b>Staff assignments need the farm API</b>
            <p>Your administrator-managed tasks appear here when the Spring Boot API is enabled. No sample assignments are shown as real work.</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="management-page">
      <div className="management-page-title"><div><span className="eyebrow">MY WORK</span><h1>Assigned tasks</h1><p>Review your assignments and update their progress.</p></div></div>
      {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
      {notice && <p className="form-success" role="status">{notice}</p>}
      <section className="management-panel">
        <div className="management-panel-heading"><div><ClipboardCheck size={18} /><b>My assignments</b></div><span className="admin-record-count">{tasks.length} total</span></div>
        {taskQuery.isLoading ? <p className="admin-table-message" role="status">Loading your assignments…</p> : tasks.length === 0 ? <p className="admin-table-message">No assignments yet. Check with your administrator.</p> : (
          <div className="management-table-wrap"><table className="management-table">
            <thead><tr><th>Task</th><th>Area</th><th>Due</th><th>Status</th><th>Update</th></tr></thead>
            <tbody>{tasks.map((task) => <tr key={task.id}>
              <td><b>{task.title}</b>{task.description && <small className="team-task-description">{task.description}</small>}</td>
              <td>{task.area}</td><td>{task.dueDate || '—'}</td>
              <td><select className="task-status-select" aria-label={`Status for ${task.title}`} value={statuses[task.id] ?? task.status} onChange={(event) => setStatuses((current) => ({ ...current, [task.id]: event.target.value as AssignmentStatus }))}>
                <option value="OPEN">Open</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option>
              </select></td>
              <td><button className="admin-submit small-button" type="button" disabled={savingId === task.id || (statuses[task.id] ?? task.status) === task.status} onClick={() => saveStatus(task)}>{savingId === task.id ? 'Saving…' : <><Check size={14} /> Save</>}</button></td>
            </tr>)}</tbody>
          </table></div>
        )}
      </section>
    </div>
  );
};
