import { User } from '@nest/src/user/model/user';

export const gameRoles: Record<NonNullable<User['gameRoles']>[number], string> = {
  setter: 'Связующий',
  hitter: 'Доигровщик',
  blocker: 'Центральный блокирующий',
  diagonal: 'Диагональный',
  libero: 'Либеро',
};
