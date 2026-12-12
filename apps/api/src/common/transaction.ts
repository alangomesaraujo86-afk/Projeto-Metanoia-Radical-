import type { ClientSession, Connection } from 'mongoose';

export async function inTransaction<T>(connection: Connection, work: (session: ClientSession) => Promise<T>): Promise<T> {
  const session = await connection.startSession();
  try {
    return (await session.withTransaction(() => work(session))) as T;
  } finally {
    await session.endSession();
  }
}
