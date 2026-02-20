import { Expose, Type } from 'class-transformer';
import { Uuid } from '../../prisma/model/uuid';

export class EventPlaceGeo {
  @Expose() lat!: number;
  @Expose() long!: number;
}

export class EventPlaceExtra {
  @Expose() label!: string;
  @Expose() value!: string;
}

export class Place {
  @Expose() id!: Uuid;
  @Expose() name!: string;
  @Expose() address!: string;
  @Expose() image!: string;
  @Expose()
  @Type(() => EventPlaceGeo)
  coordinates?: EventPlaceGeo;
  @Expose()
  @Type(() => EventPlaceExtra)
  extra?: EventPlaceExtra[];
}
