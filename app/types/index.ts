export interface User {
  id: number;
  username: string;
  encryptedPlatforms: string | null;
  createdAt: string;
}

export interface LoginResponse {
  success: boolean;
  user: User;
}

export interface InitResponse {
  success: boolean;
  user: {
    id: number;
    username: string;
    created_at: string;
  };
}

export interface UpdatePlatformsResponse {
  success: boolean;
  message: string;
}

export interface Platform {
  name: string;
  version?: string;
  length: number;
  excludeAmbiguous: boolean;
}