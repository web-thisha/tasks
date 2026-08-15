async function runTests() {
  const BASE = 'http://localhost:5000/api';
  console.log('--- Starting API Verification Suite ---');

  // 1. GET /api/tasks
  const getRes = await fetch(BASE + '/tasks').then(r => r.json());
  console.log('1. GET /tasks count:', getRes.count, 'Success:', getRes.success);
  if (!getRes.success || getRes.count === 0) throw new Error('GET /tasks failed');

  // 2. GET /api/stats
  const statsRes = await fetch(BASE + '/stats').then(r => r.json());
  console.log('2. GET /stats:', JSON.stringify(statsRes.stats));
  if (!statsRes.success || typeof statsRes.stats.total !== 'number') throw new Error('GET /stats failed');

  // 3. POST /api/tasks (Create)
  const newTask = {
    title: 'Automated Test Task',
    description: 'Created during verification script',
    status: 'pending',
    priority: 'high',
    assignee_name: 'Sarah Chen',
    assignee_avatar: '#3B82F6',
    due_date: '2026-08-20',
    progress: 0,
    tags: ['AutomatedTest', 'QA']
  };
  const createRes = await fetch(BASE + '/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newTask)
  }).then(r => r.json());
  console.log('3. POST /tasks created task id:', createRes.task?.id, 'Title:', createRes.task?.title);
  if (!createRes.success || !createRes.task?.id) throw new Error('POST /tasks failed');
  const taskId = createRes.task.id;

  // 4. GET /api/tasks/:id
  const singleRes = await fetch(BASE + '/tasks/' + taskId).then(r => r.json());
  console.log('4. GET /tasks/:id title:', singleRes.task?.title);
  if (!singleRes.success || singleRes.task?.title !== newTask.title) throw new Error('GET /tasks/:id failed');

  // 5. PATCH /api/tasks/:id/status
  const patchRes = await fetch(BASE + '/tasks/' + taskId + '/status', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'in_progress', progress: 50 })
  }).then(r => r.json());
  console.log('5. PATCH status:', patchRes.task?.status, 'Progress:', patchRes.task?.progress);
  if (!patchRes.success || patchRes.task?.status !== 'in_progress') throw new Error('PATCH status failed');

  // 6. PUT /api/tasks/:id (Full Update)
  const putRes = await fetch(BASE + '/tasks/' + taskId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Automated Test Task (Updated)',
      description: 'Updated desc',
      status: 'completed',
      priority: 'urgent',
      assignee_name: 'Alex Rivera',
      assignee_avatar: '#10B981',
      due_date: '2026-08-25',
      progress: 100,
      tags: ['UpdatedTag']
    })
  }).then(r => r.json());
  console.log('6. PUT /tasks/:id updated status:', putRes.task?.status, 'Priority:', putRes.task?.priority);
  if (!putRes.success || putRes.task?.status !== 'completed') throw new Error('PUT /tasks/:id failed');

  // 7. GET /api/tasks with Filter (status=completed)
  const filterRes = await fetch(BASE + '/tasks?status=completed').then(r => r.json());
  console.log('7. GET /tasks?status=completed matches:', filterRes.count);
  if (!filterRes.success || !filterRes.tasks.some(t => t.id === taskId)) throw new Error('Filter test failed');

  // 8. DELETE /api/tasks/:id
  const deleteRes = await fetch(BASE + '/tasks/' + taskId, { method: 'DELETE' }).then(r => r.json());
  console.log('8. DELETE /tasks/:id success:', deleteRes.success, 'Deleted ID:', deleteRes.deletedId);
  if (!deleteRes.success) throw new Error('DELETE /tasks/:id failed');

  // 9. GET /api/members
  const membersRes = await fetch(BASE + '/members').then(r => r.json());
  console.log('9. GET /members count:', membersRes.members?.length);
  if (!membersRes.success || membersRes.members?.length === 0) throw new Error('GET /members failed');

  // 10. POST /api/seed
  const seedRes = await fetch(BASE + '/seed', { method: 'POST' }).then(r => r.json());
  console.log('10. POST /seed success:', seedRes.success);
  if (!seedRes.success) throw new Error('POST /seed failed');

  console.log('=== All 10 API verification tests passed with 100% success! ===');
}

runTests().catch(err => {
  console.error('Verification error:', err);
  process.exit(1);
});
