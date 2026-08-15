// Comprehensive Verification Suite for 5. Business Rules
async function verifyBusinessRules() {
  const BASE = 'http://localhost:5000/api';
  console.log('=== Verifying 5. Business Rules Compliance ===\n');

  // Reset to clean seed state
  await fetch(`${BASE}/seed`, { method: 'POST' });

  // ----------------------------------------------------
  // Rule 1: title and priority are required when creating a task (HTTP 400)
  // ----------------------------------------------------
  console.log('Testing Rule 1: title and priority are required...');
  
  // 1a. Missing title
  const missingTitleRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ priority: 'high' })
  });
  console.log(`- Missing title response: HTTP ${missingTitleRes.status}`);
  if (missingTitleRes.status !== 400) throw new Error(`Expected HTTP 400 for missing title, got ${missingTitleRes.status}`);

  // 1b. Missing priority
  const missingPriorityRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Task without priority' })
  });
  console.log(`- Missing priority response: HTTP ${missingPriorityRes.status}`);
  if (missingPriorityRes.status !== 400) throw new Error(`Expected HTTP 400 for missing priority, got ${missingPriorityRes.status}`);

  console.log('✓ Rule 1 Passed: Both title and priority are strictly required (HTTP 400).\n');

  // ----------------------------------------------------
  // Rule 2: Allowed priority values: low, medium, high (HTTP 400 on others)
  // ----------------------------------------------------
  console.log('Testing Rule 2: Allowed priority values: low, medium, high...');
  
  const invalidPriorityRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Invalid priority task', priority: 'urgent' })
  });
  console.log(`- Invalid priority ("urgent") response: HTTP ${invalidPriorityRes.status}`);
  if (invalidPriorityRes.status !== 400) throw new Error(`Expected HTTP 400 for invalid priority, got ${invalidPriorityRes.status}`);

  // Valid priorities: low, medium, high
  for (const pri of ['low', 'medium', 'high']) {
    const validPriRes = await fetch(`${BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: `Task with ${pri} priority`, priority: pri })
    });
    if (validPriRes.status !== 201) throw new Error(`Expected HTTP 201 for valid priority "${pri}", got ${validPriRes.status}`);
  }
  console.log('✓ Rule 2 Passed: Allowed priority values (low, medium, high) accepted, others return HTTP 400.\n');

  // ----------------------------------------------------
  // Rule 3: Every new task must start with status pending
  // ----------------------------------------------------
  console.log('Testing Rule 3: Every new task must start with status pending...');
  const newCreatedTaskRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'New Pending Task Test',
      priority: 'medium',
      status: 'completed' // Attempt to create directly as completed should still enforce pending
    })
  });
  const newCreatedTaskData = await newCreatedTaskRes.json();
  console.log(`- New task status: "${newCreatedTaskData.task.status}"`);
  if (newCreatedTaskData.task.status !== 'pending') {
    throw new Error(`Expected new task to start with status "pending", got "${newCreatedTaskData.task.status}"`);
  }
  console.log('✓ Rule 3 Passed: Every new task starts with status "pending".\n');

  const testTaskId = newCreatedTaskData.task.id;

  // ----------------------------------------------------
  // Rule 4: Allowed status values: pending and completed
  // ----------------------------------------------------
  console.log('Testing Rule 4: Allowed status values: pending and completed...');
  
  // 4a. Invalid status update
  const invalidStatusRes = await fetch(`${BASE}/tasks/${testTaskId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'in_progress' })
  });
  console.log(`- Invalid status ("in_progress") response: HTTP ${invalidStatusRes.status}`);
  if (invalidStatusRes.status !== 400) throw new Error(`Expected HTTP 400 for invalid status, got ${invalidStatusRes.status}`);

  // 4b. Valid update to completed
  const completedStatusRes = await fetch(`${BASE}/tasks/${testTaskId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed' })
  });
  const completedStatusData = await completedStatusRes.json();
  console.log(`- Status updated to: "${completedStatusData.task.status}" (HTTP ${completedStatusRes.status})`);
  if (completedStatusRes.status !== 200 || completedStatusData.task.status !== 'completed') {
    throw new Error('Failed to update status to completed');
  }

  // 4c. Valid update back to pending
  const pendingStatusRes = await fetch(`${BASE}/tasks/${testTaskId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'pending' })
  });
  const pendingStatusData = await pendingStatusRes.json();
  console.log(`- Status updated back to: "${pendingStatusData.task.status}" (HTTP ${pendingStatusRes.status})`);
  if (pendingStatusRes.status !== 200 || pendingStatusData.task.status !== 'pending') {
    throw new Error('Failed to update status to pending');
  }
  console.log('✓ Rule 4 Passed: Only "pending" and "completed" allowed for status.\n');

  // ----------------------------------------------------
  // Rule 5: The server must generate id and createdAt
  // ----------------------------------------------------
  console.log('Testing Rule 5: Server must generate id and createdAt...');
  const serverGenRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Server Generated Fields Test',
      priority: 'high'
    })
  });
  const serverGenData = await serverGenRes.json();
  console.log(`- Generated ID: "${serverGenData.task.id}"`);
  console.log(`- Generated CreatedAt: "${serverGenData.task.createdAt}"`);
  if (!serverGenData.task.id || !serverGenData.task.id.startsWith('TSK-')) throw new Error('Server did not generate valid ID');
  if (!serverGenData.task.createdAt || isNaN(Date.parse(serverGenData.task.createdAt))) throw new Error('Server did not generate valid createdAt ISO');
  console.log('✓ Rule 5 Passed: Server generates unique ID (TSK-xxxx) and ISO createdAt.\n');

  // ----------------------------------------------------
  // Rule 6: Missing or invalid input must return HTTP 400
  // ----------------------------------------------------
  console.log('Testing Rule 6: Missing or invalid input must return HTTP 400...');
  const emptyBodyRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  if (emptyBodyRes.status !== 400) throw new Error(`Expected HTTP 400 for empty body, got ${emptyBodyRes.status}`);
  console.log('✓ Rule 6 Passed: Missing/invalid input returns HTTP 400.\n');

  // ----------------------------------------------------
  // Rule 7: A task ID that does not exist must return HTTP 404
  // ----------------------------------------------------
  console.log('Testing Rule 7: Non-existent task ID must return HTTP 404...');
  const nonExistentGet = await fetch(`${BASE}/tasks/TSK-99999`);
  console.log(`- GET non-existent task HTTP status: ${nonExistentGet.status}`);
  if (nonExistentGet.status !== 404) throw new Error(`Expected HTTP 404, got ${nonExistentGet.status}`);

  const nonExistentPatch = await fetch(`${BASE}/tasks/TSK-99999/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed' })
  });
  console.log(`- PATCH non-existent task HTTP status: ${nonExistentPatch.status}`);
  if (nonExistentPatch.status !== 404) throw new Error(`Expected HTTP 404, got ${nonExistentPatch.status}`);

  const nonExistentDelete = await fetch(`${BASE}/tasks/TSK-99999`, { method: 'DELETE' });
  console.log(`- DELETE non-existent task HTTP status: ${nonExistentDelete.status}`);
  if (nonExistentDelete.status !== 404) throw new Error(`Expected HTTP 404, got ${nonExistentDelete.status}`);
  console.log('✓ Rule 7 Passed: Non-existent task ID returns HTTP 404 for all operations.\n');

  // ----------------------------------------------------
  // Rule 8: Successful task creation must return HTTP 201
  // ----------------------------------------------------
  console.log('Testing Rule 8: Successful task creation must return HTTP 201...');
  const successCreateRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Prepare weekly report',
      priority: 'high'
    })
  });
  console.log(`- Successful creation HTTP status: ${successCreateRes.status}`);
  if (successCreateRes.status !== 201) throw new Error(`Expected HTTP 201, got ${successCreateRes.status}`);
  console.log('✓ Rule 8 Passed: Successful task creation returns HTTP 201.\n');

  console.log('🎉 All 8 Business Rules verified with 100% full compliance!');
}

verifyBusinessRules().catch(err => {
  console.error('Business Rules test failed:', err);
  process.exit(1);
});
