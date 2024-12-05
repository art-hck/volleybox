import { Injectable } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';

@Injectable({
  providedIn: 'root'
})
export class OutletsService {
  readonly sidenavs: Record<string, MatSidenav> = {};

  registerSidenav(name: string, sidenav: MatSidenav): void {
    this.sidenavs[name] = sidenav;
  }

  getSidenav(name: string): MatSidenav {
    return this.sidenavs[name];
  }
}
