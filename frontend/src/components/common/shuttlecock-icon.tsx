/** SmashPro mark: an upright shuttlecock with feather-tip scallops, a thread ring, the band and the cork (2026-11-29). */
export const ShuttlecockIcon = ({ size = 20, color = 'currentColor', className = '' }: { size?: number; color?: string; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M9.3 15.4 4.3 4.6Q6.2 2.5 8.15 4Q10.05 2.3 12 3.85Q13.95 2.3 15.85 4Q17.8 2.5 19.7 4.6L14.7 15.4Z" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/>
    <path d="M10.5 15.4 8.15 4.2M12 15.4V4M13.5 15.4 15.85 4.2M6.55 9.9Q12 8.55 17.45 9.9" stroke={color} strokeWidth="1.15" strokeLinecap="round"/>
    <rect x="8.5" y="15" width="7" height="2.1" rx="1" fill={color}/>
    <path d="M8.85 17.1h6.3a3.15 3.15 0 0 1-6.3 0Z" fill={color}/>
  </svg>
);
