import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

interface Props {
  title: string;
  /** The label of the button that closes it. */
  action: string;
  close: () => void;
  children: ComponentChildren;
}

/** A card in the middle of the screen that keeps focus until it is closed. */
export function Modal({ title, action, close, children }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus(), []);
  return (
    <div class="backdrop" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <section class="card modal" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        {children}
        <button ref={button} class="primary" onClick={close}>
          {action}
        </button>
      </section>
    </div>
  );
}
