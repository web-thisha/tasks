// Verification of 8. API and UI Examples
async function verifySection8Examples() {
  const BASE = 'http://localhost:5000/api';
  console.log('=== Verifying 8. API and UI Examples ===\n');

  // Reset database to initial seed
  await fetch(`${BASE}/seed`, { method: 'POST' });

  // Example 1: Create a task
  console.log('--- Example 1: Create a task ---');
  console.log('Request: POST /api/tasks');
  const postPayload = {
    title: 'Prepare weekly report',
    priority: 'high'
  };
  console.log('Payload:', JSON.stringify(postPayload, null, 2));

  const postRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(postPayload)
  });
  const postData = await postRes.json();
  console.log(`Response: HTTP ${postRes.status}`);
  console.log('Body:', JSON.stringify(postData, null, 2));

  if (postRes.status !== 201) throw new Error(`Expected HTTP 201, got ${postRes.status}`);
  if (postData.task.status !== 'pending') throw new Error(`Expected status "pending", got "${postData.task.status}"`);

  // Example 2: Filter pending tasks
  console.log('\n--- Example 2: Filter pending tasks ---');
  console.log('Request: GET /api/tasks?status=pending');

  const getPendingRes = await fetch(`${BASE}/tasks?status=pending`);
  const getPendingData = await getPendingRes.json();
  console.log(`Response: HTTP ${getPendingRes.status}`);
  console.log(`Matching pending tasks count: ${getPendingData.count}`);
  console.log('Sample matching items:', JSON.stringify(getPendingData.tasks.slice(0, 2), null, 2));

  if (getPendingRes.status !== 200) throw new Error(`Expected HTTP 200, got ${getPendingRes.status}`);
  const allPending = getPendingData.tasks.every(t => t.status === 'pending');
  if (!allPending) throw new Error('Returned tasks that are not pending!');

  // Example 3: Complete a task
  console.log('\n--- Example 3: Complete a task ---');
  console.log('Request: PATCH /api/tasks/TSK-1001/status');
  const patchPayload = {
    status: 'completed'
  };
  console.log('Payload:', JSON.stringify(patchPayload, null, 2));

  const patchRes = await fetch(`${BASE}/tasks/TSK-1001/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patchPayload)
  });
  const patchData = await patchRes.json();
  console.log(`Response: HTTP ${patchRes.status}`);
  console.log('Body:', JSON.stringify(patchData, null, 2));

  if (patchRes.status !== 200) throw new Error(`Expected HTTP 200, got ${patchRes.status}`);
  if (patchData.task.status !== 'completed') throw new Error(`Expected status "completed", got "${patchData.task.status}"`);

  console.log('\n🎉 All 8. API and UI Examples verified successfully!');
}

verifySection8Examples().catch(err => {
  console.error('Example verification failed:', err);
  process.exit(1);
});
