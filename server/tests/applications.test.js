/**
 * API tests. They run against an in-memory MongoDB, so they never touch
 * the database in your .env and they need no network once the binary is cached.
 *
 * Run with: npm test
 */
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { buildApp } from '../src/app.js';
import { Application } from '../src/models/Application.js';

let mongo;
let app;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri(), { dbName: 'job-tracker-test' });
  app = buildApp();
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Application.deleteMany({});
});

const validApplication = {
  company: 'Northwind Labs',
  role: 'Frontend Engineer',
  status: 'applied',
  workMode: 'remote',
  appliedOn: '2026-12-01',
};

describe('health', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health').expect(200);
    assert.equal(res.body.status, 'ok');
  });
});

describe('creating applications', () => {
  test('POST stores an application and returns 201 with an id', async () => {
    const res = await request(app).post('/api/applications').send(validApplication).expect(201);

    assert.ok(res.body.application.id, 'response should include an id');
    assert.equal(res.body.application.company, 'Northwind Labs');
    assert.equal(res.body.application.status, 'applied');
    assert.equal(await Application.countDocuments(), 1);
  });

  test('POST trims whitespace and defaults the status to applied', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ company: '  Cobalt Systems  ', role: '  Backend Engineer  ' })
      .expect(201);

    assert.equal(res.body.application.company, 'Cobalt Systems');
    assert.equal(res.body.application.status, 'applied');
  });

  test('POST without a company returns 400 with a field message', async () => {
    const res = await request(app).post('/api/applications').send({ role: 'Frontend Engineer' }).expect(400);

    assert.equal(res.body.error, 'Validation failed');
    assert.match(res.body.errors.company, /required/i);
    assert.equal(await Application.countDocuments(), 0);
  });

  test('POST with an unknown status returns 400', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...validApplication, status: 'hired' })
      .expect(400);

    assert.match(res.body.errors.status, /must be one of/i);
  });

  test('POST with a relative job link returns 400', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...validApplication, jobUrl: 'not-a-url' })
      .expect(400);

    assert.match(res.body.errors.jobUrl, /http/i);
  });

  test('POST with a malformed contact email returns 400', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...validApplication, contactEmail: 'nope@' })
      .expect(400);

    assert.match(res.body.errors.contactEmail, /valid email/i);
  });

  test('POST over the maximum length returns 400', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...validApplication, company: 'x'.repeat(81) })
      .expect(400);

    assert.match(res.body.errors.company, /80 characters/i);
  });
});

describe('reading applications', () => {
  beforeEach(async () => {
    await Application.insertMany([
      { company: 'Northwind Labs', role: 'Frontend Engineer', status: 'interview', appliedOn: '2026-12-02' },
      { company: 'Cobalt Systems', role: 'Backend Engineer', status: 'applied', appliedOn: '2026-12-01' },
      { company: 'Fernway Health', role: 'Full Stack Developer', status: 'rejected', appliedOn: '2026-11-20' },
    ]);
  });

  test('GET /api/applications lists every record newest first', async () => {
    const res = await request(app).get('/api/applications').expect(200);

    assert.equal(res.body.count, 3);
    assert.equal(res.body.applications[0].company, 'Northwind Labs');
  });

  test('GET /api/applications?status= filters by status', async () => {
    const res = await request(app).get('/api/applications?status=interview').expect(200);

    assert.equal(res.body.count, 1);
    assert.equal(res.body.applications[0].company, 'Northwind Labs');
  });

  test('GET /api/applications?q= searches company and role', async () => {
    const backend = await request(app).get('/api/applications?q=backend').expect(200);
    const health = await request(app).get('/api/applications?q=Fernway').expect(200);

    assert.equal(backend.body.count, 1);
    assert.equal(backend.body.applications[0].company, 'Cobalt Systems');
    assert.equal(health.body.count, 1);
  });

  test('GET with an unknown status filter returns 400', async () => {
    const res = await request(app).get('/api/applications?status=ghosted').expect(400);
    assert.match(res.body.error, /unknown status/i);
  });

  test('GET one application by id', async () => {
    const created = await Application.create({ company: 'Orbital Freight', role: 'SWE I' });
    const res = await request(app).get(`/api/applications/${created._id}`).expect(200);

    assert.equal(res.body.application.company, 'Orbital Freight');
  });

  test('GET a missing id returns 404', async () => {
    const res = await request(app).get(`/api/applications/${new mongoose.Types.ObjectId()}`).expect(404);
    assert.match(res.body.error, /not found/i);
  });

  test('GET a malformed id returns 400, not a crash', async () => {
    const res = await request(app).get('/api/applications/not-an-id').expect(400);
    assert.match(res.body.error, /invalid application id/i);
  });

  test('GET /api/applications/stats counts each status and the response rate', async () => {
    const res = await request(app).get('/api/applications/stats').expect(200);

    assert.equal(res.body.total, 3);
    assert.equal(res.body.byStatus.interview, 1);
    assert.equal(res.body.byStatus.applied, 1);
    assert.equal(res.body.byStatus.rejected, 1);
    assert.equal(res.body.byStatus.offer, 0);
    // 2 of 3 got a reply (interview + rejected).
    assert.equal(res.body.responseRate, 67);
  });
});

describe('updating and deleting', () => {
  test('PATCH updates one field and leaves the rest alone', async () => {
    const created = await Application.create({ company: 'Kestrel Analytics', role: 'Data Engineer', status: 'applied' });
    const res = await request(app)
      .patch(`/api/applications/${created._id}`)
      .send({ status: 'interview', nextStep: 'System design round' })
      .expect(200);

    assert.equal(res.body.application.status, 'interview');
    assert.equal(res.body.application.nextStep, 'System design round');
    assert.equal(res.body.application.company, 'Kestrel Analytics');
  });

  test('PATCH with an invalid status returns 400 and changes nothing', async () => {
    const created = await Application.create({ company: 'Quartz Interactive', role: 'React Developer' });
    await request(app).patch(`/api/applications/${created._id}`).send({ status: 'hired' }).expect(400);

    const reloaded = await Application.findById(created._id);
    assert.equal(reloaded.status, 'applied');
  });

  test('DELETE removes the record and returns 204', async () => {
    const created = await Application.create({ company: 'Saffron Cloud', role: 'Platform Engineer' });

    await request(app).delete(`/api/applications/${created._id}`).expect(204);
    assert.equal(await Application.countDocuments(), 0);
    await request(app).get(`/api/applications/${created._id}`).expect(404);
  });

  test('DELETE a missing record returns 404', async () => {
    const res = await request(app).delete(`/api/applications/${new mongoose.Types.ObjectId()}`).expect(404);
    assert.match(res.body.error, /not found/i);
  });
});

describe('unknown routes', () => {
  test('an unknown API route returns JSON 404', async () => {
    const res = await request(app).get('/api/nothing-here').expect(404);
    assert.match(res.body.error, /route not found/i);
  });
});
