import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

describe('Backend Auth & Middleware Utilities', () => {
  const JWT_SECRET = process.env.JWT_SECRET || 'estate_sphere_jwt_secret_key_2026';

  it('JWT token generation and verification succeeds with valid payload', () => {
    const payload = { id: '60d0fe4f5311236168a109ca', role: 'Owner' };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });
    assert.ok(token);

    const decoded = jwt.verify(token, JWT_SECRET);
    assert.equal(decoded.id, payload.id);
    assert.equal(decoded.role, payload.role);
  });

  it('JWT rejects invalid token', () => {
    assert.throws(() => {
      jwt.verify('invalid-token', JWT_SECRET);
    });
  });

  it('Auth middleware handles missing authorization headers gracefully', async () => {
    const { protect } = await import('../middleware/authMiddleware.js');
    let statusCode = null;
    let jsonResponse = null;

    const req = { headers: {} };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(data) {
        jsonResponse = data;
        return this;
      },
    };
    const next = () => {};

    await protect(req, res, next);
    assert.equal(statusCode, 401);
    assert.ok(jsonResponse.message.includes('Not authorized'));
  });

  it('Authorize middleware blocks unauthorized roles', async () => {
    const { authorize } = await import('../middleware/authMiddleware.js');
    let statusCode = null;
    let jsonResponse = null;

    const req = { user: { role: 'Buyer' } };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(data) {
        jsonResponse = data;
        return this;
      },
    };
    let nextCalled = false;
    const next = () => { nextCalled = true; };

    const roleCheck = authorize('Admin', 'Owner');
    roleCheck(req, res, next);

    assert.equal(statusCode, 403);
    assert.equal(nextCalled, false);
    assert.ok(jsonResponse.message.includes('not authorized'));
  });
});
