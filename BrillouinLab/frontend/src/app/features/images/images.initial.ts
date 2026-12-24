import { Component } from '@angular/core';
import { Route, RouterLink } from '@angular/router';
import { BrandComponent } from '../../shared/brand.component';
import { ImageGrid, RowInputs } from './image-grid';

@Component({
  standalone: true, selector: 'tr[labImage]', templateUrl: './image-row.html', styleUrl: './image-row.css'
})
export class InitialImageRow extends RowInputs {}

@Component({
  standalone: true, imports: [BrandComponent, RouterLink, InitialImageRow],
  templateUrl: './image-grid.html', styleUrl: './image-grid.css'
})
export class InitialImagesPage extends ImageGrid {
  // Baseline: every change detection pass filters the dataset and checks the entire table.
  view() {
    const rows = this.matches();
    return { total: rows.length, rows, above: 0, below: 0 };
  }
}

export const imagesRoute: Route = { path: 'images', component: InitialImagesPage };
