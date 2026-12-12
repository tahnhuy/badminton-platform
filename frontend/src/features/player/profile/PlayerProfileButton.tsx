import { useState } from 'react';
import { PlayerProfileModal } from './PlayerProfileModal';
import { Button } from '@/components/ui/button';
import { PersonAvatar } from '@/components/common/person-avatar';

interface PlayerProfileButtonProps { playerId: number | null; displayName: string | null; avatarUrl?: string | null; showAvatar?: boolean }
export function PlayerProfileButton({ playerId, displayName, avatarUrl, showAvatar }: PlayerProfileButtonProps) {
  const [open, setOpen] = useState(false);
  const name = displayName ?? (playerId ? `Người chơi #${playerId}` : 'Người chơi');
  if (playerId === null) return <span>{name}</span>;
  return <><Button type="button" variant="ghost" className="h-auto min-h-11 min-w-0 justify-start whitespace-normal px-0 text-left font-semibold text-foreground hover:bg-transparent hover:text-primary" onClick={() => setOpen(true)} aria-label={`Xem hồ sơ ${name}`}>
    {showAvatar && <PersonAvatar avatarUrl={avatarUrl} displayName={name} />}
    <span>{name}</span>
  </Button>{open && <PlayerProfileModal playerId={playerId} onClose={() => setOpen(false)} />}</>;
}
