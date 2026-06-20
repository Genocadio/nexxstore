import { User, AuthResponse } from '@/lib/types';
import { mockUsers } from '@/lib/mock-data';

// Simulate JWT token generation
const generateToken = (user: User): string => {
  const payload = {
    sub: user.id,
    username: user.username,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60, // 24 hours
  };
  return Buffer.from(JSON.stringify(payload)).toString('base64');
};

// Simulate token decoding
const decodeToken = (token: string): any => {
  try {
    return JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));
  } catch {
    return null;
  }
};

export const authService = {
  login: async (username: string, password: string): Promise<AuthResponse> => {
    // Mock authentication: users can login with username=username, password=anything
    const user = mockUsers.find((u) => u.username === username);

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // For demo: all passwords are "password"
    if (password !== 'password') {
      throw new Error('Invalid credentials');
    }

    const token = generateToken(user);

    return {
      token,
      user,
      expiresIn: 24 * 60 * 60,
    };
  },

  logout: (): void => {
    // Clear localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    }
  },

  saveToken: (token: string, user: User): void => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
    }
  },

  getToken: (): string | null => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('authToken');
    }
    return null;
  },

  getUser: (): User | null => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    }
    return null;
  },

  isAuthenticated: (): boolean => {
    const token = authService.getToken();
    if (!token) return false;

    const decoded = decodeToken(token);
    if (!decoded) return false;

    // Check if token is expired
    const now = Math.floor(Date.now() / 1000);
    return decoded.exp > now;
  },

  validateToken: (token: string): boolean => {
    const decoded = decodeToken(token);
    if (!decoded) return false;

    const now = Math.floor(Date.now() / 1000);
    return decoded.exp > now;
  },
};
