import { Component, HostListener, OnDestroy, computed, inject, signal, viewChildren } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Api, Stop } from './api';
import { Arrivals, latin } from './arrivals';
import { Pixel } from './pixel';

@Component({
  selector: 'app-stops',
  imports: [Pixel, Arrivals, NgTemplateOutlet],
  templateUrl: './stops.html'
})
export class Stops implements OnDestroy {
  private api = inject(Api);
  private boards = viewChildren(Arrivals);
  nearby = signal<Stop[]>([]);
  saved = signal<Stop[]>([]);
  favourites = signal(false);
  selected = signal<Stop | null>(null);
  searching = signal(false);
  query = signal('');
  results = signal<Stop[]>([]);
  recent: Stop[] = [];
  locating = signal(false);
  fallback = signal(false);
  error = signal('');
  busy = signal(false);
  loaded = signal(false);
  finding = signal(false);
  searchError = signal(false);
  popping = false;
  popped = signal<number | null>(null);
  private searchTimer?: number;
  private touchY?: number;
  private previousScroll = 0;
  private next = signal<Record<number, number>>({});
  private origin = signal({lat: 37.975, lon: 23.735}); // Syntagma
  list = computed(() => this.favourites() ?
    [...this.saved()].sort((a,b) => (this.next()[a.code] ?? Infinity) - (this.next()[b.code] ?? Infinity)) :
    [...this.nearby()].sort((a,b) => this.distance(a) - this.distance(b)));
  within = computed(() => this.nearby().filter(s => this.distance(s) <= 150).length);

  constructor() {
    this.loadSaved();
    this.locate();
  }

  ngOnDestroy() {
    clearTimeout(this.searchTimer);
  }

  title(stop: Stop) {
    return latin(stop.english || stop.name);
  }

  walk(stop: Stop) {
    return Math.max(1, Math.round(this.distance(stop) / 80));
  }

  map(stop: Stop) {
    return 'https://www.google.com/maps/search/?api=1&query=' + stop.lat + ',' + stop.lon;
  }

  setDue(code: number, due: number) {
    if (this.next()[code] !== due) this.next.update(times => ({...times, [code]: due}));
  }

  tab(saved: boolean) {
    this.favourites.set(saved);
    this.searching.set(false);
    this.selected.set(null);
    this.popping = false;
    window.scrollTo(0, 0);
  }

  openSearch() {
    this.popping = false;
    this.searching.set(true);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.getElementById('search')?.focus());
  }

  search(value: string) {
    clearTimeout(this.searchTimer);
    this.query.set(value);
    this.results.set([]);
    this.searchError.set(false);
    this.finding.set(!!value.trim());
    if (!value.trim()) return;
    this.searchTimer = window.setTimeout(async () => {
      try {
        const stops = await this.api.request<Stop[]>('/stops/search?q=' + encodeURIComponent(value.trim()));
        if (value === this.query()) this.results.set(stops);
      } catch {
        if (value === this.query()) this.searchError.set(true);
      } finally {
        if (value === this.query()) this.finding.set(false);
      }
    }, 250);
  }

  open(stop: Stop) {
    this.recent = [stop, ...this.recent.filter(s => s.code !== stop.code)].slice(0, 4);
    this.previousScroll = window.scrollY;
    this.popping = false;
    this.selected.set(stop);
    window.scrollTo(0, 0);
  }

  back() {
    this.popping = true;
    if (this.selected()) {
      this.selected.set(null);
      requestAnimationFrame(() => window.scrollTo(0, this.previousScroll));
    } else {
      this.searching.set(false);
      window.scrollTo(0, 0);
    }
  }

  @HostListener('document:touchstart', ['$event'])
  start(event: TouchEvent) {
    this.touchY = window.scrollY <= 0 ? event.touches[0].clientY : undefined;
  }

  @HostListener('document:touchend', ['$event'])
  pull(event: TouchEvent) {
    if (this.touchY === undefined || event.changedTouches[0].clientY - this.touchY < 70) return;
    for (const board of this.boards()) board.refresh(true);
  }

  async loadSaved() {
    try {
      this.saved.set(await this.api.request<Stop[]>('/favourites'));
      this.loaded.set(true);
    } catch {
      this.error.set('Could not load favourites. Reload to try again.');
    }
  }

  async locate() {
    this.locating.set(true);
    this.error.set('');

    try {
      const {coords} = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {timeout: 7000, maximumAge: 30000}));
      this.origin.set({lat: coords.latitude, lon: coords.longitude});
      this.fallback.set(false);
    } catch {
      this.origin.set({lat: 37.975, lon: 23.735});
      this.fallback.set(true);
    }
    const {lat, lon} = this.origin();
    try {
      this.nearby.set(await this.api.request<Stop[]>(`/stops?lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}`));
    } catch {
      this.nearby.set([]);
      this.error.set('Cannot reach OASA. Try locating stops again.');
    } finally {
      this.locating.set(false);
    }
  }

  // Approximate straight-line metres for short distances in Athens.
  distance(stop: Stop) {
    const {lat, lon} = this.origin();
    return Math.round(111195 * Math.hypot(stop.lat - lat, (stop.lon - lon) * Math.cos(lat * Math.PI / 180)));
  }

  has(stop: Stop) {
    return this.saved().some(s => s.code === stop.code);
  }

  async toggle(stop: Stop) {
    this.busy.set(true);
    this.popped.set(null);
    this.error.set('');
    try {
      if (this.has(stop)) {
        await this.api.request('/favourites/' + stop.code, 'DELETE');
        this.saved.update(stops => stops.filter(s => s.code !== stop.code));
      } else {
        await this.api.request('/favourites', 'PUT', stop);
        this.saved.update(stops => [...stops, stop]);
      }
    } catch {
      this.error.set('Could not update favourites. Try again.');
    } finally {
      if (!this.error()) this.popped.set(stop.code);
      this.busy.set(false);
    }
  }

  async logout() {
    try {
      await this.api.request('/logout', 'POST');
      location.reload();
    } catch {
      this.error.set('Could not sign out. Try again.');
    }
  }
}
