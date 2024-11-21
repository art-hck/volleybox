import { HttpContextToken } from '@angular/common/http';

export const SHOW_LOADING_BAR = new HttpContextToken<boolean>(() => true);
