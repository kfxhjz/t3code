// Collection is disabled in this fork: connection traces are always off.
export const connectionTracesEnabled = () => false;
export function setConnectionTracesEnabled(_enabled: boolean): void {
  void _enabled;
}
