import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Skill } from '@nest/src/skill/model/skill';
import { map, OperatorFunction, pipe, shareReplay, withLatestFrom } from 'rxjs';
import { Place } from '@nest/src/place/model/place';
import { EventType } from '@nest/src/schedule/model/event-type';
import { User } from '@nest/src/user/model/user';
import { Event as EventNest } from '@nest/src/schedule/model/event';
import { Event } from '../model/event';
import { Team } from '@nest/src/team/model/team';

@Injectable({
  providedIn: 'root'
})
export class EntityService {
  readonly #http = inject(HttpClient);
  readonly skills$ = this.#http.get<Skill[]>('api/skills').pipe(shareReplay(1));
  readonly places$ = this.#http.get<Place[]>('api/places').pipe(shareReplay(1));
  readonly eventTypes$ = this.#http.get<EventType[]>('api/types').pipe(shareReplay(1));
  readonly coaches$ = this.#http.get<User[]>('api/user/coaches').pipe(shareReplay(1));
  readonly teams$ = this.#http.get<Team[]>('api/teams').pipe(shareReplay(1));

  readonly map: OperatorFunction<EventNest[], Event[]> = pipe(
    withLatestFrom(this.places$, this.skills$, this.eventTypes$, this.coaches$, this.teams$),
    map(([events, places, skills, types, coaches, teams]) => {
      return events.map(event => ({
        ...event,
        substitution: coaches.find(coach => coach.id === event.substitutionId),
        coach: coaches.find(coach => coach.id === event.coachId),
        type: types.find(type => type.id === event.typeId)!,
        skill: skills.find(skill => skill.id === event.skillId)!,
        place: places.find(place => place.id === event.placeId)!,
        team: teams.find(team => team.id === event.teamId)!
      }));
    }),
  );
}
