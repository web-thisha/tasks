async function verifyTaskSchema() {
  const BASE = 'http://localhost:5000/api';
  console.log('=== Verifying Exact Task Data Structure Schema ===\n');

  // Seed / reset to clean state
  await fetch(`${BASE}/seed`, { method: 'POST' });

  // 1. Fetch task TSK-1001
  const getRes = await fetch(`${BASE}/tasks/TSK-1001`);
  const getData = await getRes.json();
  console.log('Fetched TSK-1001:', getData.task);

  const t = getData.task;
  if (!t) throw new Error('Task TSK-1001 not found');
  if (typeof t.id !== 'string' || !t.id.startsWith('TSK-')) throw new Error(`Invalid id format: ${t.id}`);
  if (typeof t.title !== 'string') throw new Error(`Invalid title: ${t.title}`);
  if (typeof t.priority !== 'string') throw new Error(`Invalid priority: ${t.priority}`);
  if (typeof t.status !== 'string') throw new Error(`Invalid status: ${t.status}`);
  if (typeof t.createdAt !== 'string' || isNaN(Date.parse(t.createdAt))) throw new Error(`Invalid createdAt ISO string: ${t.createdAt}`);

  // 2. Create new task and verify generated schema
  const createRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Prepare weekly report',
      priority: 'high',
      status: 'pending'
    })
  });
  const createData = await createRes.json();
  console.log('\nCreated new task with exact schema:', {
    id: createData.task.id,
    title: createData.task.title,
    priority: createData.task.priority,
    status: createData.task.status,
    createdAt: createData.task.createdAt
  });

  const created = createData.task;
  if (!created.id || !created.id.startsWith('TSK-')) throw new Error(`Generated id does not follow TSK-xxxx pattern: ${created.id}`);
  if (created.title !== 'Prepare weekly report') throw new Error(`Title mismatch: ${created.title}`);
  if (created.priority !== 'high') throw new Error(`Priority mismatch: ${created.priority}`);
  if (created.status !== 'pending') throw new Error(`Status mismatch: ${created.status}`);
  if (!created.createdAt || isNaN(Date.parse(created.createdAt))) throw new Error(`CreatedAt missing or not ISO: ${created.createdAt}`);

  console.log('\n✓ Exact Task Data Structure verified with 100% compliance!');
}

verifyTaskSchema().catch(err => {
  console.error('Schema verification error:', err);
  process.exit(1);
});
