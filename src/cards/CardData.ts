import type Profile from '../core/Profile.js';
import type { Streak } from '../core/Streak.js';

interface CardData {
  profile: Profile;
  streak: Streak;
  createdAt: string;
}

export type { CardData };
