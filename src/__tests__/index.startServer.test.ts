/**
 * Regression coverage for the "connection refused on login" bug.
 *
 * Root cause: server bootstrap previously called app.listen() only after
 * mongoose.connect() resolved, inside a single try/catch. If MongoDB was
 * unreachable (bad DB_URL, Mongo not running, network issue), the HTTP
 * server never bound to its port at all, so every request — including
 * POST /auth/login — failed with ECONNREFUSED ("connection refused") even
 * though the Express app itself was healthy. startServer() must now bind
 * the HTTP server unconditionally, regardless of the MongoDB connection
 * outcome.
 */
jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  return {
    ...actualMongoose,
    // `connection` is a lazy getter on the real module and isn't copied by
    // object spread, so it has to be re-attached explicitly.
    connection: actualMongoose.connection,
    connect: jest.fn(),
  };
});

import mongoose from 'mongoose';
import app from '../app';
import { startServer } from '../index';

describe('startServer', () => {
  let listenSpy: jest.SpyInstance;
  const fakeServer = { close: jest.fn() };

  beforeEach(() => {
    (mongoose.connect as jest.Mock).mockReset();
    listenSpy = jest
      .spyOn(app, 'listen')
      .mockImplementation((() => fakeServer) as unknown as typeof app.listen);
  });

  afterEach(() => {
    listenSpy.mockRestore();
  });

  it('binds the HTTP server even when the MongoDB connection fails', async () => {
    (mongoose.connect as jest.Mock).mockRejectedValue(new Error('ECONNREFUSED'));

    await startServer();

    expect(listenSpy).toHaveBeenCalled();
  });

  it('does not throw or reject when the MongoDB connection fails', async () => {
    (mongoose.connect as jest.Mock).mockRejectedValue(new Error('ECONNREFUSED'));

    await expect(startServer()).resolves.not.toThrow();
  });

  it('still binds the HTTP server when the MongoDB connection succeeds', async () => {
    (mongoose.connect as jest.Mock).mockResolvedValue(undefined);

    await startServer();

    expect(listenSpy).toHaveBeenCalled();
  });
});
