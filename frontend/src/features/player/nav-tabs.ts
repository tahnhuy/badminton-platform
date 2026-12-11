import { CalendarCheck, MessageCircle, Star, Swords, Trophy, UsersRound, type LucideIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import type { PostCard } from '@/features/social/types';

export interface PlayerPostNavigation { pathname: string; type: PostCard['type'] | null }
export interface PlayerOutletContext { setPostNavigation: Dispatch<SetStateAction<PlayerPostNavigation | null>> }

export interface PlayerNavTab {
  key: string;
  label: string;
  /** Label of the mobile bottom tab. */
  shortLabel: string;
  path: string;
  icon: LucideIcon;
}

export function isPlayerTabActive(pathname: string, tab: PlayerNavTab) {
  if (tab.key === 'courts' && pathname.startsWith('/facilities/')) return true;
  return pathname === tab.path || pathname.startsWith(`${tab.path}/`);
}

/** The canonical post route belongs to the loaded post's area, independent of its entry link. */
export function resolvePlayerActiveTab(pathname: string, postType?: PostCard['type'] | null) {
  if (pathname.startsWith('/posts/')) return postType ? postType === 'MATCH_FINDING' ? 'matchmaking' : 'social' : undefined;
  return PLAYER_NAV_TABS.find(tab => isPlayerTabActive(pathname, tab))?.key;
}

/** Primary player areas, shared by desktop, mobile and footer navigation. */
export const PLAYER_NAV_TABS: PlayerNavTab[] = [
  { key: 'social', label: 'Cộng đồng', shortLabel: 'Cộng đồng', path: '/feed', icon: UsersRound },
  { key: 'matchmaking', label: 'Tìm đối thủ', shortLabel: 'Đối thủ', path: '/matchmaking', icon: Swords },
  { key: 'courts', label: 'Sân cầu lông', shortLabel: 'Sân', path: '/courts', icon: CalendarCheck },
  { key: 'messages', label: 'Tin nhắn', shortLabel: 'Tin nhắn', path: '/messages', icon: MessageCircle },
  { key: 'tournaments', label: 'Giải đấu', shortLabel: 'Giải đấu', path: '/tournaments', icon: Trophy },
  { key: 'ratings', label: 'Đánh giá', shortLabel: 'Đánh giá', path: '/ratings/given', icon: Star },
];
