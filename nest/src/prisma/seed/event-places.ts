import { Place } from '../../place/model/place';

export const eventPlaces: Place[] = [
  {
    id: '9e20946b-e5cf-4dbf-a938-0187b780cfd1',
    name: 'Текстильщики',
    address: 'Волжский бульвар, вл8',
    image: 'karusel_tekstilshchiki_2_1.webp',
    coordinates: {
      lat: 55.718588,
      long: 37.743094,
    },
    extra: [
      { label: 'Парковка', value: '<1 мин от зала (бесплатная)' },
      { label: 'Кулер с водой', value: 'Есть' },
      { label: 'Душевая', value: 'Есть' },
    ],
  },
  {
    id: '30a36140-d525-4a5c-ac4b-0c0a7dfc1aed',
    name: 'Дубровка',
    address: '1-я улица Машиностроения, 16',
    image: 'karusel_dubrovka.webp',
    coordinates: {
      lat: 55.714632,
      long: 37.673358,
    },
    extra: [
      { label: 'Парковка', value: '<1 мин от входа (~40р/час)' },
      { label: 'Душевая', value: 'Есть' },
    ],
  },
  {
    id: '062aa3f0-7fb1-48a9-95bd-8a5d447ed6fe',
    name: 'Римская',
    address: 'ул.Рабочая, 30, стр. 3',
    image: 'karusel_rimskaia.webp',
    coordinates: {
      lat: 55.742455,
      long: 37.684082,
    },
  },
  {
    id: '062aa3f0-7fb1-48a9-95bd-8a5d4471d6fe',
    name: 'Нахимовский проспект',
    address: 'Электролитный проезд, 3с2',
    image: 'karusel_rimskaia.webp',
  },
  {
    id: '062aa3f0-7fb1-48a9-95bd-8a5d4471d5fe',
    name: 'Бульвар Дм. Донского',
    address: 'Новоясеневский проспект, 1В с1',
    image: 'karusel_rimskaia.webp',
  },
];
