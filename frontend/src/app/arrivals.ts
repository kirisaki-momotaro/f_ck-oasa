import { Component, ElementRef, OnDestroy, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { Api, Board, Route } from './api';

// OASA sometimes omits the English name, including for Greek line letters.
const greek = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
const letters = 'A V G D E Z I TH I K L M N X O P R S T Y F CH PS O'.split(' ');
export function latin(name: string) {
  return name.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()
    .replaceAll('ΟΥ', 'OU').replace(/[Α-Ω]/g, c => letters[greek.indexOf(c)] ?? c);
}

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit'
});

@Component({
  selector: 'app-arrivals',
  templateUrl: './arrivals.html'
})
export class Arrivals implements OnInit, OnDestroy {
  private api = inject(Api);
  private element = inject(ElementRef);
  code = input.required<number>();
  detail = input(false);
  favourite = input(false);
  firstDue = output<number>();
  routes = signal<Route[]>([]);
  board = signal<Board | null>(null);
  routeError = signal(false);
  failed = signal(false);
  updating = signal(false);
  now = signal(Date.now());
  private timer?: number;
  private observer?: IntersectionObserver;
  private visible = false;
  private pending = false;
  private lastFetch = 0;
  readonly latin = latin;
  readonly age = computed(() => Math.max(0, Math.floor((this.now() - Date.parse(this.board()!.checked)) / 1000)));
  readonly rows = computed(() => {
    const arrivals = this.board()?.arrivals ?? [];
    return arrivals.slice(0, this.detail() ? arrivals.length : 3).map(a => {
      const route = this.routes().find(r => r.RouteCode === a.vehicle.route);
      const full = latin(route?.RouteDescrEng || route?.RouteDescr || 'Route ' + a.vehicle.route);
      const due = Date.parse(a.due);
      return {
        key: a.vehicle.route + '-' + a.vehicle.bus,
        // Preserve the printed route letters, e.g. Greek Χ95 reads as X95.
        line: (route?.LineID || '#' + a.vehicle.route).replace(/[ΑΒΕΖΗΙΚΜΝΟΡΤΥΧ]/g,
          c => 'ABEZHIKMNOPTYX'['ΑΒΕΖΗΙΚΜΝΟΡΤΥΧ'.indexOf(c)]),
        destination: full.split(/\s+[-–]\s+/).at(-1)?.replace(/\s+\[EXPRESS\]$/, ''),
        full, estimated: a.estimated,
        minutes: Math.max(0, Math.ceil((due - this.now()) / 60000)),
        time: clock.format(due),
        lost: Math.max(0, Math.floor((this.now() - Date.parse(a.seen)) / 60000))
      };
    });
  });

  ngOnInit() {
    // Don't query the entire list of nearby stops below the fold.
    this.observer = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting || this.favourite();
      this.tick();
    });
    this.observer.observe(this.element.nativeElement);
    this.timer = window.setInterval(this.tick, 1000);
    document.addEventListener('visibilitychange', this.tick);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
    this.observer?.disconnect();
    document.removeEventListener('visibilitychange', this.tick);
  }

  private tick = () => {
    if (document.hidden || !this.visible) return;
    this.now.set(Date.now());
    if (Date.now() - this.lastFetch >= 25000) this.refresh();
  };

  async refresh(manual = false) {
    if (this.pending || !this.visible) return;
    this.pending = true;
    this.lastFetch = Date.now();
    this.updating.set(manual);
    const path = '/stops/' + this.code();
    if (!this.routes().length) {
      this.api.request<Route[]>(path + '/routes').then(routes => {
        this.routes.set(routes || []);
        this.routeError.set(false);
      }).catch(() => this.routeError.set(true));
    }
    try {
      const board = await this.api.request<Board>(path + '/arrivals');
      this.board.set(board);
      this.now.set(Date.now());
      this.firstDue.emit(board.arrivals.length ? Date.parse(board.arrivals[0].due) : Infinity);
      this.failed.set(false);
    } catch {
      this.failed.set(true);
      this.board.set(null);
      this.firstDue.emit(Infinity);
    } finally {
      this.updating.set(false);
      this.pending = false;
    }
  }
}
