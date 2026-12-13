import userFixtures from './users.json';
import type { User } from '@/types/models';

/** Stable fictional profiles used only by local/demo surfaces and component tests. */
export const dummyUsers = userFixtures as User[];

const usersById = new Map(dummyUsers.map((user) => [user.id, user]));

export function getDummyUserById(userId: string): User | undefined {
  return usersById.get(userId);
}
