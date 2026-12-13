import { useState } from 'react';
import { cn } from '@/shared/utils/cn';
import { nameInitial } from '@/shared/utils/name-initial';

/** Decorative profile photo; the adjacent name provides the accessible label. */
export function PersonAvatar({ avatarUrl, displayName, className }: {
  avatarUrl?: string | null; displayName: string | null; className?: string;
}) {
  const initial = nameInitial(displayName);
  return <span aria-hidden="true" className={cn('flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-semibold text-primary-foreground', className)}>
    {avatarUrl ? <AvatarPhoto key={avatarUrl} url={avatarUrl} initial={initial} /> : initial}
  </span>;
}

function AvatarPhoto({ url, initial }: { url: string; initial: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? initial : <img src={url} alt="" loading="lazy" className="block size-full object-cover" onError={() => setFailed(true)} />;
}
