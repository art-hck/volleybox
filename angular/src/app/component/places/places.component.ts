import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { EntityService } from '../../common/service/entity.service';
import { MatModule } from '../../common/module/mat.module';

@Component({
  selector: 'app-places',
  standalone: true,
  imports: [MatModule, AsyncPipe],
  templateUrl: './places.component.html',
  styleUrl: './places.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PlacesComponent {
  readonly #entityService = inject(EntityService);
  readonly places$ = this.#entityService.places$;
}
