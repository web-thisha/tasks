// Test Full Section 8 Examples:
// 1. Create a task (POST /api/tasks) -> HTTP 201
// 2. Filter pending tasks (GET /api/tasks?status=pending) -> HTTP 200
// 3. Complete a task (PATCH /api/tasks/TSK-1001/status) -> HTTP 200
// 4. Invalid request (POST /api/tasks with title: "", priority: "urgent") -> HTTP 400 with clear message

async function runFullSection8Examples() {
  const BASE = 'http://localhost:5000/api';
  console.log('=== Verifying Complete Section 8: API and UI Examples ===\n');

  // Reset database to clean initial state
  await fetch(`${BASE}/seed`, { method: 'POST' });

  // -------------------------------------------------------------
  // Example 1: Create a task
  // -------------------------------------------------------------
  console.log('1. Create a task:');
  console.log('   POST /api/tasks');
  const payload1 = {
    title: 'Prepare weekly report',
    priority: 'high'
  };
  console.log('   Payload:', JSON.stringify(payload1));

  const res1 = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload1)
  });
  const data1 = await res1.json();
  console.log(`   Response: HTTP ${res1.status}`);
  console.log('   Body:', JSON.stringify(data1, null, 2));

  if (res1.status !== 201) throw new Error(`Expected HTTP 201, got ${res1.status}`);
  if (data1.task.status !== 'pending') throw new Error(`Expected status pending, got ${data1.task.status}`);
  console.log('   ✓ Expected: HTTP 201. The new task appears in the frontend list with status pending.\n');

  // -------------------------------------------------------------
  // Example 2: Filter pending tasks
  // -------------------------------------------------------------
  console.log('2. Filter pending tasks:');
  console.log('   GET /api/tasks?status=pending');

  const res2 = await fetch(`${BASE}/tasks?status=pending`);
  const data2 = await res2.json();
  console.log(`   Response: HTTP ${res2.status}`);
  console.log(`   Count of pending tasks: ${data2.count}`);
  console.log('   Sample items:', JSON.stringify(data2.tasks.slice(0, 2), null, 2));

  if (res2.status !== 200) throw new Error(`Expected HTTP 200, got ${res2.status}`);
  const allPending = data2.tasks.every(t => t.status === 'pending');
  if (!allPending) throw new Error('Non-pending tasks returned!');
  console.log('   ✓ Expected: HTTP 200 with only pending tasks. The frontend shows the matching items.\n');

  // -------------------------------------------------------------
  // Example 3: Complete a task
  // -------------------------------------------------------------
  console.log('3. Complete a task:');
  console.log('   PATCH /api/tasks/TSK-1001/status');
  const payload3 = {
    status: 'completed'
  };
  console.log('   Payload:', JSON.stringify(payload3));

  const res3 = await fetch(`${BASE}/tasks/TSK-1001/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload3)
  });
  const data3 = await res3.json();
  console.log(`   Response: HTTP ${res3.status}`);
  console.log('   Body:', JSON.stringify(data3, null, 2));

  if (res3.status !== 200) throw new Error(`Expected HTTP 200, got ${res3.status}`);
  if (data3.task.status !== 'completed') throw new Error(`Expected status completed, got ${data3.task.status}`);
  console.log('   ✓ Expected: HTTP 200. The task status updates in the user interface.\n');

  // -------------------------------------------------------------
  // Example 4: Invalid request
  // -------------------------------------------------------------
  console.log('4. Invalid request:');
  console.log('   POST /api/tasks');
  const payload4 = {
    title: '',
    priority: 'urgent'
  };
  console.log('   Payload:', JSON.stringify(payload4));

  const res4 = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload4)
  });
  const data4 = await res4.json();
  console.log(`   Response: HTTP ${res4.status}`);
  console.log('   Body:', JSON.stringify(data4, null, 2));

  if (res4.status !== 400) throw new Error(`Expected HTTP 400, got ${res4.status}`);
  if (!data4.error) throw new Error('Expected clear validation error message in response');
  console.log(`   Validation Message: "${data4.error}"`);
  console.log('   ✓ Expected: HTTP 400 with a clear validation message displayed in the frontend.\n');

  console.log('🎉 All 4 Section 8 examples verified with 100% full success!');
}

runFullSection8Examples().catch(err => {
  console.error('Section 8 full verification failed:', err);
  process.exit(1);
});
