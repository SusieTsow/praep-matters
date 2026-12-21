import type { ReactNode } from 'react';

interface TopBarProps {
  title: string;
  onExit: () => void;
  children?: ReactNode;
}

export function TopBar({ title, onExit, children }: TopBarProps) {
  return (
    <header className="topbar">
      <button type="button" className="btn btn--ghost" onClick={onExit}>
        ← Menu
      </button>
      <h1 className="topbar__title">{title}</h1>
      <div className="topbar__extra">{children}</div>
    </header>
  );
}

export function TimerBar({
  seconds,
  running,
  onExpire,
}: {
  seconds: number;
  running: boolean;
  onExpire: () => void;
}) {
  return (
    <div className="timer" aria-hidden="true">
      <div
        className={`timer__fill${running ? '' : ' is-paused'}`}
        style={{ animationDuration: `${seconds}s` }}
        onAnimationEnd={onExpire}
      />
    </div>
  );
}
