import { Modal } from './Modal';

/** Three short lines on the first visit (SPEC section 17). */
export function Intro({ name, close }: { name: string; close: () => void }) {
  return (
    <Modal title={`Welcome to ${name}`} action="Begin" close={close}>
      <p>A small island floats in the sky, and it is yours.</p>
      <p>Tap the land to gather and to build. Your helpers keep working while you are away.</p>
      <p>Explore the faint tiles at the edge, and see what your people learn.</p>
    </Modal>
  );
}
