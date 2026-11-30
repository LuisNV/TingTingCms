export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Session {
  user: User;
  token: string;
}

export interface Credentials {
  email: string;
  password: string;
  remember: boolean;
}

/** "Minh An" → "MA" */
export const initialsOf = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || '?';
