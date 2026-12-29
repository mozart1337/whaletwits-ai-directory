import { logoFor } from '../data/logos';

/** Provider mark from a local file, or initials on a neutral tile. Decorative: names are always printed next to it. */
export function Logo({ logoKey, provider, size = 30 }: { logoKey: string; provider: string; size?: number }) {
  const info = logoFor(logoKey, provider);
  if (info.kind === 'file') {
    return <img className="logo" src={info.src} width={size} height={size} alt="" loading="lazy" decoding="async" />;
  }
  return <span className="logo-initials" aria-hidden="true">{info.initials}</span>;
}

export function LogoTile({ logoKey, provider, className = 'logo-tile' }: { logoKey: string; provider: string; className?: string }) {
  return <span className={className}><Logo logoKey={logoKey} provider={provider} /></span>;
}
