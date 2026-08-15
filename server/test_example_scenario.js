// Test Exact Example Scenario:
// "A team member needs to prepare a weekly report. They enter the task title, 
// select a priority, and submit the form. The task appears in the list with status pending. 
// After the report is completed, the status is updated to completed. 
// The team can filter the page to view only pending or completed tasks."

async function runExampleSituationTest() {
  const BASE = 'http://localhost:5000/api';
  console.log('=== Testing Example Scenario: Weekly Report Workflow ===\n');

  // Step 1: Team member enters task title, selects priority, submits form
  console.log('Step 1: Creating task "Prepare weekly report" with Priority "high"...');
  const createRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Prepare weekly report',
      description: 'Compile sprint KPIs and project updates for leadership review.',
      priority: 'high',
      assignee_name: 'Sarah Chen',
      assignee_avatar: '#3B82F6',
      status: 'pending'
    })
  });
  const createData = await createRes.json();
  console.log('✓ Task created successfully!');
  console.log(`  - Task ID: #${createData.task.id}`);
  console.log(`  - Title: "${createData.task.title}"`);
  console.log(`  - Status: ${createData.task.status}`);
  console.log(`  - Priority: ${createData.task.priority}`);
  console.log(`  - Created At: ${createData.task.created_at}\n`);

  const taskId = createData.task.id;

  // Step 2: The task appears in the list with status "pending"
  console.log('Step 2: Verifying task appears when filtering by "pending"...');
  const pendingRes = await fetch(`${BASE}/tasks?status=pending`);
  const pendingData = await pendingRes.json();
  const foundInPending = pendingData.tasks.find(t => t.id === taskId);
  if (!foundInPending) {
    throw new Error('Task was not found in pending list!');
  }
  console.log(`✓ Confirmed: Task #${taskId} is visible in the Pending tasks list (${pendingData.count} pending tasks total).\n`);

  // Step 3: After the report is completed, the status is updated to "completed"
  console.log('Step 3: Updating task status from "pending" to "completed"...');
  const updateRes = await fetch(`${BASE}/tasks/${taskId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed' })
  });
  const updateData = await updateRes.json();
  console.log('✓ Status updated successfully!');
  console.log(`  - Task ID: #${updateData.task.id}`);
  console.log(`  - New Status: ${updateData.task.status}`);
  console.log(`  - Progress: ${updateData.task.progress}%\n`);

  // Step 4: The team can filter the page to view only completed tasks
  console.log('Step 4: Filtering by "completed" to verify the task is now listed as completed...');
  const completedRes = await fetch(`${BASE}/tasks?status=completed`);
  const completedData = await completedRes.json();
  const foundInCompleted = completedData.tasks.find(t => t.id === taskId);
  if (!foundInCompleted) {
    throw new Error('Task was not found in completed list!');
  }
  console.log(`✓ Confirmed: Task #${taskId} is in Completed list (${completedData.count} completed tasks total).\n`);

  // Step 5: Verify it is no longer in the pending list
  console.log('Step 5: Verifying the task is no longer in the "pending" list...');
  const verifyPendingRes = await fetch(`${BASE}/tasks?status=pending`);
  const verifyPendingData = await verifyPendingRes.json();
  const stillInPending = verifyPendingData.tasks.some(t => t.id === taskId);
  if (stillInPending) {
    throw new Error('Task is still erroneously showing in pending list!');
  }
  console.log(`✓ Confirmed: Task #${taskId} is removed from Pending list.\n`);

  console.log('🎉 Example situation workflow executed and verified with 100% success!');
}

runExampleSituationTest().catch(err => {
  console.error('Scenario test failed:', err);
  process.exit(1);
});
