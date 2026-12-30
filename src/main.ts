import { registerLocaleData } from '@angular/common';
import localeIn from '@angular/common/locales/en-IN';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

registerLocaleData(localeIn);
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
