import { Component, input } from '@angular/core';

// Each unit is one square on the 12 × 12 icon grid.
const paths = {
  star: 'M5 0h2v2h1v2h4v2h-2v1H9v2h1v3H8v-1H7v-1H5v1H4v1H2V9h1V7H2V6H0V4h4V2h1Z',
  outline: 'M5 0h2v2h1v2h4v2h-2v1H9v2h1v3H8v-1H7v-1H5v1H4v1H2V9h1V7H2V6H0V4h4V2h1ZM5 4v1H2v1h2v4h1V9h2v1h1V6h2V5H7V4H6V3H5Z',
  nearby: 'M5 0h2v2h2v1h1v2h2v2h-2v2H9v1H7v2H5v-2H3V9H2V7H0V5h2V3h1V2h2ZM4 4v4h4V4ZM5 5h2v2H5Z',
  pin: 'M4 0h4v1h2v2h1v4h-1v1H9v1H8v1H7v2H5v-2H4V9H3V8H2V7H1V3h1V1h2ZM5 2v1H4v2h1v1h2V5h1V3H7V2Z',
  arrow: 'M0 5h7V1h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1H9v1H8v1H7V7H0Z',
  chevron: 'M3 1h2v1h1v1h1v1h1v1h1v2H8v1H7v1H6v1H5v1H3V9h1V8h1V7h1V5H5V4H4V3H3Z',
  search: 'M2 0h5v1h1v1h1v5H8v1h1v1h1v1h1v1h1v1h-2v-1H9v-1H8V9H7V8H6v1H2V8H1V7H0V2h1V1h1ZM2 2v5h5V2Z',
  clock: 'M3 0h6v1h2v2h1v6h-1v2H9v1H3v-1H1V9H0V3h1V1h2ZM3 1v1H2v1H1v6h1v1h1v1h6v-1h1V9h1V3h-1V2H9V1ZM5 3h1v3h3v1H5Z',
  close: 'M1 2h2v1h1v1h1v1h2V4h1V3h1V2h2v2h-1v1H9v1H8v1h1v1h1v1h1v2H9v-1H8V9H7V8H5v1H4v1H3v1H1V9h1V8h1V7h1V6H3V5H2V4H1Z',
  eye: 'M0 5h1V4h1V3h2V2h4v1h2v1h1v1h1v2h-1v1h-1v1H8v1H4V9H2V8H1V7H0ZM2 5v2h2v1h4V7h2V5H8V4H4v1ZM5 5h2v2H5Z'
};

@Component({
  selector: 'pixel-icon',
  template: '<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" [attr.d]="paths[name()]"/></svg>'
})
export class Pixel {
  readonly paths = paths;
  name = input.required<keyof typeof paths>();
}
