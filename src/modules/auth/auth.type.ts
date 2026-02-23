import type { User } from '@/generated';

export type AuthDTO = typeof import('./auth.dto').default;

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type AuthPayload = AuthTokens & {
  user: Omit<User, 'password'>;
};
