// Verification for 9. Response Format Examples
async function verifyResponseFormats() {
  const BASE = 'http://localhost:5000/api';
  console.log('=== Verifying 9. Response Format Examples ===\n');

  // Reset database
  await fetch(`${BASE}/seed`, { method: 'POST' });

  // --------------------------------------------------------
  // 1. Successful response format verification
  // --------------------------------------------------------
  console.log('--- 1. Testing Successful Response Format ---');
  console.log('POST /api/tasks with valid input:');
  const postRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Prepare weekly report',
      priority: 'high'
    })
  });
  const postData = await postRes.json();
  console.log(`Response HTTP Status: ${postRes.status} (Expected 201)`);
  console.log('Response JSON:', JSON.stringify(postData, null, 2));

  // Verify structure: { "data": { "id": "...", "title": "...", "priority": "...", "status": "...", "createdAt": "..." } }
  if (!postData.data) throw new Error('Successful response missing "data" wrapper property');
  const task = postData.data;
  if (!task.id || typeof task.id !== 'string') throw new Error('data.id missing or invalid');
  if (!task.title || typeof task.title !== 'string') throw new Error('data.title missing or invalid');
  if (!task.priority || typeof task.priority !== 'string') throw new Error('data.priority missing or invalid');
  if (!task.status || typeof task.status !== 'string') throw new Error('data.status missing or invalid');
  if (!task.createdAt || typeof task.createdAt !== 'string') throw new Error('data.createdAt missing or invalid');

  console.log('✓ Successful response format strictly adheres to { "data": { ... } } structure!\n');

  // --------------------------------------------------------
  // 2. Error response format verification (VALIDATION_ERROR)
  // --------------------------------------------------------
  console.log('--- 2. Testing Error Response Format (VALIDATION_ERROR) ---');
  console.log('POST /api/tasks with invalid priority:');
  const errorRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Prepare weekly report',
      priority: 'invalid_priority'
    })
  });
  const errorData = await errorRes.json();
  console.log(`Response HTTP Status: ${errorRes.status} (Expected 400)`);
  console.log('Response JSON:', JSON.stringify(errorData, null, 2));

  // Verify structure: { "error": { "code": "VALIDATION_ERROR", "message": "..." } }
  if (!errorData.error) throw new Error('Error response missing "error" wrapper object');
  if (errorData.error.code !== 'VALIDATION_ERROR') throw new Error(`Expected error.code "VALIDATION_ERROR", got "${errorData.error.code}"`);
  if (!errorData.error.message || typeof errorData.error.message !== 'string') throw new Error('error.message missing or invalid string');

  console.log('✓ Validation error response strictly adheres to { "error": { "code": "...", "message": "..." } } structure!\n');

  // --------------------------------------------------------
  // 3. Error response format verification (NOT_FOUND)
  // --------------------------------------------------------
  console.log('--- 3. Testing Error Response Format (NOT_FOUND) ---');
  console.log('GET /api/tasks/TSK-99999 (Non-existent task):');
  const notFoundRes = await fetch(`${BASE}/tasks/TSK-99999`);
  const notFoundData = await notFoundRes.json();
  console.log(`Response HTTP Status: ${notFoundRes.status} (Expected 404)`);
  console.log('Response JSON:', JSON.stringify(notFoundData, null, 2));

  if (!notFoundData.error) throw new Error('Not found response missing "error" wrapper object');
  if (notFoundData.error.code !== 'NOT_FOUND') throw new Error(`Expected error.code "NOT_FOUND", got "${notFoundData.error.code}"`);
  if (!notFoundData.error.message) throw new Error('error.message missing');

  console.log('✓ Not found error response strictly adheres to { "error": { "code": "NOT_FOUND", "message": "..." } } structure!\n');

  console.log('🎉 All 9. Response Format Examples verified with 100% full success!');
}

verifyResponseFormats().catch(err => {
  console.error('Response format verification failed:', err);
  process.exit(1);
});
