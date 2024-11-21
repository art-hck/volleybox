import { HttpContextToken } from '@angular/common/http';

export const USE_GLOBAL_HTTP_RETRY = new HttpContextToken<boolean>(() => true);
