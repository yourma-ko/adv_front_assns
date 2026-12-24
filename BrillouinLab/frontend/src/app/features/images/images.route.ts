import { Route } from '@angular/router';

export const imagesRoute: Route = {
  path: 'images',
  loadComponent: () => import('./images.page').then(m => m.ImagesPage)
};
