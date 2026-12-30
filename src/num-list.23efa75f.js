// A list of numbers that grows in place and gives its old space back at once. An ordinary list leaves a smaller copy of itself
// behind every time it grows; building the city left gigabytes of those, and Safari kept the holes between them.
const free = (a) => { try { a.buffer.transfer?.(0); } catch { /* the browser will clean it up later */ } };
export class Nums {
  constructor(Kind = Float32Array, room = 384) { this.Kind = Kind; this.a = new Kind(room); this.n = 0; }
  need(k) { if (this.n + k <= this.a.length) return; const was = this.a; this.a = new this.Kind(Math.max(was.length * 2, this.n + k)); this.a.set(was); free(was); }
  add(x) { this.need(1); this.a[this.n++] = x; }
  add2(x, y) { this.need(2); const a = this.a; a[this.n++] = x; a[this.n++] = y; }
  add3(x, y, z) { this.need(3); const a = this.a; a[this.n++] = x; a[this.n++] = y; a[this.n++] = z; }
  take() { const r = this.a.slice(0, this.n); free(this.a); this.a = new this.Kind(0); this.n = 0; return r; }   // the finished list; this one is empty afterwards
}
