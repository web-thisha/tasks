// Test specifically the 4 Required Backend API Endpoints:
// 1. POST  /api/tasks          -> 201 or 400
// 2. GET   /api/tasks          -> 200 (supports ?status=pending)
// 3. GET   /api/tasks/:id      -> 200 or 404
// 4. PATCH /api/tasks/:id/status -> 200, 400, or 404

async function testRequiredBackendAPI() {
  const BASE = 'http://localhost:5000/api';
  console.log('=== Verifying 6. Required Backend API Specifications ===\n');

  // Reset database
  await fetch(`${BASE}/seed`, { method: 'POST' });

  // -----------------------------------------------------------
  // 1. POST /api/tasks (Expected result: 201 or 400)
  // -----------------------------------------------------------
  console.log('--- Endpoint 1: POST /api/tasks ---');
  
  // 1a. Test 201 Created
  const postValidRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Prepare weekly report',
      priority: 'high'
    })
  });
  const postValidData = await postValidRes.json();
  console.log(`[POST /api/tasks] Valid task -> HTTP ${postValidRes.status} (Expected 201)`);
  console.log('Response task:', postValidData.task || postValidData);
  if (postValidRes.status !== 201) throw new Error(`Expected HTTP 201, got ${postValidRes.status}`);

  const createdId = (postValidData.task || postValidData).id;

  // 1b. Test 400 Bad Request (Missing required fields)
  const postInvalidRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      priority: 'high' // Missing title
    })
  });
  const postInvalidData = await postInvalidRes.json();
  console.log(`[POST /api/tasks] Missing title -> HTTP ${postInvalidRes.status} (Expected 400)`);
  console.log('Response error:', postInvalidData.error);
  if (postInvalidRes.status !== 400) throw new Error(`Expected HTTP 400, got ${postInvalidRes.status}`);

  console.log('✓ POST /api/tasks passed: returns 201 on success, 400 on invalid input.\n');

  // -----------------------------------------------------------
  // 2. GET /api/tasks (Expected result: 200; support ?status=pending)
  // -----------------------------------------------------------
  console.log('--- Endpoint 2: GET /api/tasks ---');
  
  // 2a. All tasks
  const getAllRes = await fetch(`${BASE}/tasks`);
  const getAllData = await getAllRes.json();
  const allTasks = getAllData.tasks || getAllData;
  console.log(`[GET /api/tasks] All tasks -> HTTP ${getAllRes.status} (Expected 200)`);
  console.log(`Total tasks returned: ${allTasks.length}`);
  if (getAllRes.status !== 200) throw new Error(`Expected HTTP 200, got ${getAllRes.status}`);

  // 2b. With ?status=pending
  const getPendingRes = await fetch(`${BASE}/tasks?status=pending`);
  const getPendingData = await getPendingRes.json();
  const pendingTasks = getPendingData.tasks || getPendingData;
  console.log(`[GET /api/tasks?status=pending] -> HTTP ${getPendingRes.status} (Expected 200)`);
  console.log(`Pending tasks count: ${pendingTasks.length}`);
  const allArePending = pendingTasks.every(t => t.status === 'pending');
  if (!allArePending) throw new Error('Non-pending tasks returned with ?status=pending query');
  if (getPendingRes.status !== 200) throw new Error(`Expected HTTP 200, got ${getPendingRes.status}`);

  console.log('✓ GET /api/tasks passed: returns 200 and correctly filters by ?status=pending.\n');

  // -----------------------------------------------------------
  // 3. GET /api/tasks/:id (Expected result: 200 or 404)
  // -----------------------------------------------------------
  console.log('--- Endpoint 3: GET /api/tasks/:id ---');
  
  // 3a. Test 200 OK (Existing task)
  const getSingleRes = await fetch(`${BASE}/tasks/${createdId}`);
  const getSingleData = await getSingleRes.json();
  console.log(`[GET /api/tasks/${createdId}] Existing task -> HTTP ${getSingleRes.status} (Expected 200)`);
  console.log('Returned task:', getSingleData.task || getSingleData);
  if (getSingleRes.status !== 200) throw new Error(`Expected HTTP 200, got ${getSingleRes.status}`);

  // 3b. Test 404 Not Found (Non-existent task)
  const getMissingRes = await fetch(`${BASE}/tasks/TSK-99999`);
  const getMissingData = await getMissingRes.json();
  console.log(`[GET /api/tasks/TSK-99999] Missing task -> HTTP ${getMissingRes.status} (Expected 404)`);
  console.log('Error message:', getMissingData.error);
  if (getMissingRes.status !== 404) throw new Error(`Expected HTTP 404, got ${getMissingRes.status}`);

  console.log('✓ GET /api/tasks/:id passed: returns 200 for existing task, 404 for non-existent task.\n');

  // -----------------------------------------------------------
  // 4. PATCH /api/tasks/:id/status (Expected result: 200, 400, or 404)
  // -----------------------------------------------------------
  console.log('--- Endpoint 4: PATCH /api/tasks/:id/status ---');
  
  // 4a. Test 200 OK (Valid status update)
  const patchValidRes = await fetch(`${BASE}/tasks/${createdId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed' })
  });
  const patchValidData = await patchValidRes.json();
  console.log(`[PATCH /api/tasks/${createdId}/status] Update to "completed" -> HTTP ${patchValidRes.status} (Expected 200)`);
  console.log('Updated task status:', (patchValidData.task || patchValidData).status);
  if (patchValidRes.status !== 200 || (patchValidData.task || patchValidData).status !== 'completed') {
    throw new Error(`Expected HTTP 200 with completed status, got ${patchValidRes.status}`);
  }

  // 4b. Test 400 Bad Request (Invalid status value)
  const patchInvalidRes = await fetch(`${BASE}/tasks/${createdId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'invalid_status_val' })
  });
  const patchInvalidData = await patchInvalidRes.json();
  console.log(`[PATCH /api/tasks/${createdId}/status] Invalid status value -> HTTP ${patchInvalidRes.status} (Expected 400)`);
  console.log('Error message:', patchInvalidData.error);
  if (patchInvalidRes.status !== 400) throw new Error(`Expected HTTP 400, got ${patchInvalidRes.status}`);

  // 4c. Test 404 Not Found (Non-existent task ID)
  const patchMissingRes = await fetch(`${BASE}/tasks/TSK-99999/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed' })
  });
  const patchMissingData = await patchMissingRes.json();
  console.log(`[PATCH /api/tasks/TSK-99999/status] Missing task -> HTTP ${patchMissingRes.status} (Expected 404)`);
  console.log('Error message:', patchMissingData.error);
  if (patchMissingRes.status !== 404) throw new Error(`Expected HTTP 404, got ${patchMissingRes.status}`);

  console.log('✓ PATCH /api/tasks/:id/status passed: returns 200 on success, 400 on invalid status, 404 on missing task.\n');

  console.log('🎉 All 4 Required Backend API Endpoints verified with 100% compliance!');
}

testRequiredBackendAPI().catch(err => {
  console.error('API Verification error:', err);
  process.exit(1);
});
