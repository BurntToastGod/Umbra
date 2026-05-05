export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: number;
  lastLogin: number;
}

export interface JournalEntry {
  id?: string;
  userId: string;
  content: string;
  promptId?: string;
  mood?: string;
  tags?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ShadowPrompt {
  id: string;
  text: string;
  category: string;
  createdAt: number;
}
