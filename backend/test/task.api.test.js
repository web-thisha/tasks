import test from 'node:test';
import assert from 'node:assert/strict';

const BASE = 'http://localhost:5000/api';

test('Backend API - Health Check', async () => {
  const res = await fetch(`${BASE}/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
});

test('Backend API - Reset and Seed Database', async () => {
  const res = await fetch(`${BASE}/seed`, { method: 'POST' });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(data.data || data.success);
});

test('Backend API - Create Task (Extension: Returns 201 with ID and pending status)', async () => {
  const payload = { title: 'Automated Test Task', priority: 'high' };
  const res = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  assert.equal(res.status, 201);
  const json = await res.json();
  assert.ok(json.data.id.startsWith('TSK-'));
  assert.equal(json.data.title, 'Automated Test Task');
  assert.equal(json.data.status, 'pending');
  assert.equal(json.data.priority, 'high');
});

test('Backend API - Edit Task (Extension: PUT /api/tasks/:id)', async () => {
  // 1. Create a task
  const createRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Task Before Edit', priority: 'low' })
  });
  const created = (await createRes.json()).data;

  // 2. Edit the task
  const editRes = await fetch(`${BASE}/tasks/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Task After Edit',
      priority: 'high',
      status: 'pending',
      description: 'Updated via automated test'
    })
  });
  assert.equal(editRes.status, 200);
  const edited = (await editRes.json()).data;
  assert.equal(edited.title, 'Task After Edit');
  assert.equal(edited.priority, 'high');
  assert.equal(edited.description, 'Updated via automated test');
});

test('Backend API - Complete Task (PATCH /api/tasks/:id/status)', async () => {
  // 1. Create task
  const createRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Task to Complete', priority: 'medium' })
  });
  const created = (await createRes.json()).data;

  // 2. Mark complete
  const patchRes = await fetch(`${BASE}/tasks/${created.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'completed' })
  });
  assert.equal(patchRes.status, 200);
  const patched = (await patchRes.json()).data;
  assert.equal(patched.status, 'completed');
  assert.equal(patched.progress, 100);
});

test('Backend API - Delete Task (Extension: DELETE /api/tasks/:id)', async () => {
  // 1. Create task
  const createRes = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Task to Delete', priority: 'low' })
  });
  const created = (await createRes.json()).data;

  // 2. Delete task
  const deleteRes = await fetch(`${BASE}/tasks/${created.id}`, { method: 'DELETE' });
  assert.equal(deleteRes.status, 200);

  // 3. Verify 404 on subsequent get
  const getRes = await fetch(`${BASE}/tasks/${created.id}`);
  assert.equal(getRes.status, 404);
});

test('Backend API - Validation Error (POST missing title -> 400)', async () => {
  const res = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ priority: 'high' })
  });
  assert.equal(res.status, 400);
  const json = await res.json();
  assert.equal(json.error.code, 'VALIDATION_ERROR');
});
