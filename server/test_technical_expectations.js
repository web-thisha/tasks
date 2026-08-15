// Verification Suite for 11. Technical Expectations
async function verifyTechnicalExpectations() {
  const BASE = 'http://localhost:5000/api';
  console.log('=== Verifying 11. Technical Expectations Compliance ===\n');

  // 1. JSON request & response headers
  console.log('1. Testing JSON request/response communication...');
  const healthRes = await fetch(`${BASE}/health`);
  const contentType = healthRes.headers.get('content-type');
  console.log(`- Health Content-Type: ${contentType}`);
  if (!contentType.includes('application/json')) throw new Error('Response is not application/json');
  console.log('✓ JSON communication verified.\n');

  // 2. HTTP methods and status codes
  console.log('2. Testing HTTP methods and status codes...');
  
  // POST -> 201
  const postRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Technical Spec Verification Task', priority: 'high' })
  });
  console.log(`- POST /api/tasks: HTTP ${postRes.status} (Expected 201)`);
  if (postRes.status !== 201) throw new Error(`Expected 201, got ${postRes.status}`);
  const createdTask = (await postRes.json()).data;

  // GET -> 200
  const getRes = await fetch(`${BASE}/tasks/${createdTask.id}`);
  console.log(`- GET /api/tasks/:id: HTTP ${getRes.status} (Expected 200)`);
  if (getRes.status !== 200) throw new Error(`Expected 200, got ${getRes.status}`);

  // PATCH -> 200
  const patchRes = await fetch(`${BASE}/tasks/${createdTask.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed' })
  });
  console.log(`- PATCH /api/tasks/:id/status: HTTP ${patchRes.status} (Expected 200)`);
  if (patchRes.status !== 200) throw new Error(`Expected 200, got ${patchRes.status}`);

  // DELETE -> 200
  const deleteRes = await fetch(`${BASE}/tasks/${createdTask.id}`, { method: 'DELETE' });
  console.log(`- DELETE /api/tasks/:id: HTTP ${deleteRes.status} (Expected 200)`);
  if (deleteRes.status !== 200) throw new Error(`Expected 200, got ${deleteRes.status}`);
  console.log('✓ Proper HTTP methods and status codes verified.\n');

  // 3. Error responses contain no stack traces or raw internal details
  console.log('3. Testing error safety (no stack trace exposure)...');
  const invalidReq = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '', priority: 'invalid_priority' })
  });
  const invalidJson = await invalidReq.json();
  console.log(`- Invalid request HTTP ${invalidReq.status}`);
  console.log('Response body:', JSON.stringify(invalidJson));

  if (JSON.stringify(invalidJson).includes('stack') || JSON.stringify(invalidJson).includes('at ')) {
    throw new Error('Stack trace leaked in error response!');
  }
  if (!invalidJson.error || !invalidJson.error.code || !invalidJson.error.message) {
    throw new Error('Expected clean { error: { code, message } } structure');
  }
  console.log('✓ Error safety verified: No stack traces or internals exposed.\n');

  // 4. Stability under non-existent task ID and malformed parameters
  console.log('4. Testing stability on unknown task IDs and malformed inputs...');
  const unknownIdGet = await fetch(`${BASE}/tasks/TSK-NONEXISTENT-9999`);
  console.log(`- Unknown task ID GET status: HTTP ${unknownIdGet.status} (Expected 404)`);
  if (unknownIdGet.status !== 404) throw new Error(`Expected 404, got ${unknownIdGet.status}`);

  const unknownIdPatch = await fetch(`${BASE}/tasks/TSK-NONEXISTENT-9999/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed' })
  });
  console.log(`- Unknown task ID PATCH status: HTTP ${unknownIdPatch.status} (Expected 404)`);
  if (unknownIdPatch.status !== 404) throw new Error(`Expected 404, got ${unknownIdPatch.status}`);

  console.log('✓ System stability verified: Application handles edge cases gracefully without failure.\n');

  console.log('🎉 All 11. Technical Expectations verified with 100% full compliance!');
}

verifyTechnicalExpectations().catch(err => {
  console.error('Technical verification error:', err);
  process.exit(1);
});
