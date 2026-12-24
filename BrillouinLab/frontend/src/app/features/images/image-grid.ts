import { Directive, ElementRef, ViewChild, input, output, signal } from '@angular/core';
import csv from '../../../../../dataset/BBBC021_v1_image.csv';
import { ImageRecord, Order, filterImages, parseImages, rowHeight, viewportRows } from './images';

const records = parseImages(csv);

@Directive()
export abstract class RowInputs {
  readonly record = input.required<ImageRecord>();
  readonly active = input.required<boolean>();
  readonly pick = output<ImageRecord>();
}

@Directive()
export abstract class ImageGrid {
  @ViewChild('viewport', { static: true }) viewport!: ElementRef<HTMLDivElement>;
  readonly height = rowHeight;
  readonly viewportHeight = (viewportRows + 1) * rowHeight;
  readonly size = records.length;
  readonly query = signal('');
  readonly replicate = signal(0);
  readonly order = signal<Order>('source');
  readonly selection = signal<ImageRecord | null>(null);
  protected readonly first = signal(0);

  protected matches() {
    return filterImages(records, this.query(), this.replicate(), this.order());
  }

  update(query: string, replicate: string, order: string) {
    this.query.set(query);
    this.replicate.set(Number(replicate));
    this.order.set(order === 'ascending' || order === 'descending' ? order : 'source');
    this.selection.set(null);
    this.first.set(0);
    this.viewport.nativeElement.scrollTop = 0;
  }
}
