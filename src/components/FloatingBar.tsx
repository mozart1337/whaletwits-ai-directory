import { CloseIcon } from './icons';

export function FloatingBar({ count, mode, onOpen, onDismiss }: { count: number; mode: 'direct' | 'community'; onOpen: () => void; onDismiss: () => void }) {
  return (
    <aside className="fbar" aria-label="Directory shortcuts">
      <img src="brand/whaletwits-mark-88.webp" width={44} height={30} alt="" />
      <div className="txt">
        <strong>{count === 0 ? 'Explore the directory' : `Explore all ${count}`}</strong>
        <span>{mode === 'direct' ? 'Direct access: offers open on the provider’s site' : 'Optional community steps, deals always open'}</span>
      </div>
      <button type="button" className="open" onClick={onOpen} aria-haspopup="dialog">Open</button>
      <button type="button" className="x" onClick={onDismiss} aria-label="Hide this bar for this visit"><CloseIcon /></button>
    </aside>
  );
}
