export type Origin = { x: number; y: number };

export class ModalState {
  open = $state(false);
  origin = $state<Origin>({ x: 0, y: 0 });

  show = (event: MouseEvent) => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    this.open = true;
  };

  hide = () => {
    this.open = false;
  };
}
