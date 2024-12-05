import { Pipe, PipeTransform } from '@angular/core';
import { User } from '@nest/src/user/model/user';

@Pipe({
  name: 'username',
  standalone: true
})
export class UserNamePipe implements PipeTransform {
  readonly #nickPresets: string[] = [
    'Скрытный бизон',
    'Скрытный дельфинчик',
    'Скрытный орёл',
    'Скрытный пони',
    'Скрытный кролик',
    'Скрытный волк',
    'Скрытный лев',
    'Скрытный медведь',
    'Скрытный лось',
    'Скрытный нарвал',
    'Скрытный удав',
    'Скрытный аксолотль',
    'Скрытный хамелеон',
    'Скрытный носорог',
    'Скрытный ленивец',
    'Скрытный слон',
    'Скрытный утконос',
    'Скрытный динозавр',
    'Скрытный леопард',
    'Скрытный зубр',
    'Скрытный котэ',
    'Скрытная землеройка',
    'Скрытная россомаха',
    'Скрытная шиншилла',
    'Скрытная белка',
    'Скрытная кошечка',
    'Скрытная чупакабра',
    'Скрытная акула',
    'Скрытная черепаха',
    'Скрытная уточка',
    'Скрытная тыква',
    'Скрытная лягушка',
    'Скрытная выдра',
    'Скрытная ифрита',
  ];

  transform(user: User): string {
    const generated = this.#nickPresets[user.id.split("").map(char => +char.charCodeAt(0)).reduce((a, b) => a + b, 0) % this.#nickPresets.length];
    return user.name ?? user.nickname ?? generated;
  }
}
