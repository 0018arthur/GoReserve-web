import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { AppRoutingModule } from './app-routing-module';
import { FormsModule } from '@angular/forms';
import { authInterceptor } from './interceptors/auth-interceptor';
import { App } from './app';
import { Login } from './login/login';
import { Signup } from './signup/signup';
import { StickyDirective } from '../../public/assets/vendor/sticky-js/sticky.directive';
import { Error404 } from './error-404/error-404';

@NgModule({
  declarations: [
    App,
    Login,
    Signup,
    StickyDirective,
    Error404,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authInterceptor]))
  ],
  bootstrap: [App]
})
export class AppModule { }
