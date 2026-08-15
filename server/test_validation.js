async function runValidationTests() {
  const BASE = 'http://localhost:5000/api';
  console.log('--- Starting Input Validation & Error Handling Tests ---');

  // 1. Empty Title creation
  const emptyRes = await fetch(BASE + '/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '' })
  });
  const emptyData = await emptyRes.json();
  console.log('1. Empty title status:', emptyRes.status, 'Error:', emptyData.error);
  if (emptyRes.status !== 400 || emptyData.success !== false) throw new Error('Empty title test failed');

  // 2. Whitespace only title
  const spaceRes = await fetch(BASE + '/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '    ' })
  });
  const spaceData = await spaceRes.json();
  console.log('2. Whitespace title status:', spaceRes.status, 'Error:', spaceData.error);
  if (spaceRes.status !== 400 || spaceData.success !== false) throw new Error('Whitespace title test failed');

  // 3. Invalid Task ID string
  const invalidIdRes = await fetch(BASE + '/tasks/not-a-number');
  const invalidIdData = await invalidIdRes.json();
  console.log('3. Invalid ID string status:', invalidIdRes.status, 'Error:', invalidIdData.error);
  if (invalidIdRes.status !== 400 || invalidIdData.success !== false) throw new Error('Invalid ID test failed');

  // 4. Non-existent Task ID
  const notFoundRes = await fetch(BASE + '/tasks/999999');
  const notFoundData = await notFoundRes.json();
  console.log('4. Non-existent task status:', notFoundRes.status, 'Error:', notFoundData.error);
  if (notFoundRes.status !== 404 || notFoundData.success !== false) throw new Error('Not found test failed');

  // 5. Valid Task Creation with unique ID and creation date
  const validRes = await fetch(BASE + '/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Verify Unique ID & Created At',
      status: 'pending',
      priority: 'high',
      assignee_name: 'Sarah Chen'
    })
  });
  const validData = await validRes.json();
  console.log('5. Created task:', {
    id: validData.task?.id,
    created_at: validData.task?.created_at,
    status: validData.task?.status
  });
  if (!validData.task?.id || !validData.task?.created_at) throw new Error('Task creation metadata failed');

  // 6. Transition from pending to completed
  const patchRes = await fetch(BASE + `/tasks/${validData.task.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed' })
  });
  const patchData = await patchRes.json();
  console.log('6. Status transition (pending -> completed):', patchData.task?.status, 'Progress:', patchData.task?.progress);
  if (patchData.task?.status !== 'completed' || patchData.task?.progress !== 100) throw new Error('Status transition failed');

  // Cleanup
  await fetch(BASE + `/tasks/${validData.task.id}`, { method: 'DELETE' });

  console.log('=== All Input Validation & Error Handling tests passed! ===');
}

runValidationTests().catch(err => {
  console.error('Validation test error:', err);
  process.exit(1);
});
