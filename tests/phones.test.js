const request = require('supertest');
const app = require('../src/app');

describe('POST /api/phones/generate', () => {
  it('returns 200 with a single phone when count=1', async () => {
    const res = await request(app)
      .post('/api/phones/generate')
      .send({ count: 1 })
      .expect(200);

    expect(res.body.phones).toHaveLength(1);
    expect(res.body.count).toBe(1);
    expect(res.body.timestamp).toBeDefined();
    expect(res.body.phones[0]).toMatch(/^\d{11}$/);
  });

  it('returns 200 with N phones when count=N (2-10)', async () => {
    for (let n = 2; n <= 10; n++) {
      const res = await request(app)
        .post('/api/phones/generate')
        .send({ count: n })
        .expect(200);

      expect(res.body.phones).toHaveLength(n);
      expect(res.body.count).toBe(n);
      res.body.phones.forEach(phone => {
        expect(phone).toMatch(/^\d{11}$/);
      });
    }
  });

  it('returns 400 when count is missing', async () => {
    const res = await request(app)
      .post('/api/phones/generate')
      .send({})
      .expect(400);

    expect(res.body.error).toBe('BAD_REQUEST');
  });

  it('returns 400 when count is out of range (< 1)', async () => {
    const res = await request(app)
      .post('/api/phones/generate')
      .send({ count: 0 })
      .expect(400);

    expect(res.body.error).toBe('BAD_REQUEST');
  });

  it('returns 400 when count is out of range (> 10)', async () => {
    const res = await request(app)
      .post('/api/phones/generate')
      .send({ count: 11 })
      .expect(400);

    expect(res.body.error).toBe('BAD_REQUEST');
  });

  it('returns 400 when count is not an integer', async () => {
    const res = await request(app)
      .post('/api/phones/generate')
      .send({ count: 3.5 })
      .expect(400);

    expect(res.body.error).toBe('BAD_REQUEST');
  });

  it('returns 400 when body is not JSON', async () => {
    const res = await request(app)
      .post('/api/phones/generate')
      .set('Content-Type', 'text/plain')
      .send('not json')
      .expect(400);
  });

  it('includes CORS headers in response', async () => {
    const res = await request(app)
      .post('/api/phones/generate')
      .set('Origin', 'http://example.com')
      .send({ count: 1 })
      .expect(200);

    expect(res.headers['access-control-allow-origin']).toBe('*');
  });
});

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const res = await request(app)
      .get('/health')
      .expect(200);

    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});

describe('404 handler', () => {
  it('returns 404 for unknown routes', async () => {
    const res = await request(app)
      .get('/api/unknown')
      .expect(404);

    expect(res.body.error).toBe('NOT_FOUND');
  });
});
