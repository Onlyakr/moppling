/** Who sits in the notch at the top of the page. An empty name means nobody yet. */
class Chosen extends EventTarget {
  name: string | null = null;
  set(name: string) {
    this.name = name;
    this.dispatchEvent(new Event("change"));
  }
}
export const chosen = new Chosen();
