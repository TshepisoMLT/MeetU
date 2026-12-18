import userFixtures from './demo-users.json';
import type { User } from '@/types/models';

/** Stable fictional profiles used only by local/demo surfaces and component tests. */
export const dummyUsers = userFixtures as User[];

const usersById = new Map(dummyUsers.map((user) => [user.id, user]));

export function getDummyUserById(userId: string): User | undefined {
  return usersById.get(userId);
}


/** Current local demo account shared by feature demo surfaces. */
export const currentUser: User = {
  id: 'current-user',
  username: 'meetu_user',
  displayName: 'MeetU User',
  avatarUrl: null,
};

/** Shared demo profile list used by feature-local demo datasets. */
export const demoUsers = dummyUsers;
