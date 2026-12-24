import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, NgZone, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrandComponent } from '../../shared/brand.component';
import { ImageGrid, RowInputs } from './image-grid';
import { rowHeight, visibleRows } from './images';

@Component({
  standalone: true, selector: 'tr[labImage]', templateUrl: './image-row.html', styleUrl: './image-row.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ImageRow extends RowInputs {}

@Component({
  standalone: true, imports: [BrandComponent, RouterLink, ImageRow],
  templateUrl: './image-grid.html', styleUrl: './image-grid.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ImagesPage extends ImageGrid implements AfterViewInit {
  private readonly zone = inject(NgZone);
  private readonly destroy = inject(DestroyRef);
  private readonly filtered = computed(() => this.matches());
  readonly view = computed(() => visibleRows(this.filtered(), this.first()));

  ngAfterViewInit() {
    const viewport = this.viewport.nativeElement;
    // Ignore pixel movements within a row. Re-enter Angular only when the window moves.
    const onScroll = () => {
      const first = Math.floor(viewport.scrollTop / rowHeight);
      if (first !== this.first()) this.zone.run(() => this.first.set(first));
    };
    this.zone.runOutsideAngular(() => viewport.addEventListener('scroll', onScroll, { passive: true }));
    this.destroy.onDestroy(() => viewport.removeEventListener('scroll', onScroll));
  }
}
