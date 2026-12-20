import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Pixel } from './pixel';
import { Api } from './api';
import { Stops } from './stops';

@Component({
  selector: 'app-root',
  imports: [FormsModule, Pixel, Stops],
  templateUrl: './app.html'
})
export class App {
  private api = inject(Api);
  nickname = '';
  agreed = false;
  user = signal<string | null>(null);
  busy = signal(false);
  error = signal('');
  signup = false;
  show = false;
  email = '';
  password = '';

  constructor() {
    this.api.session().then(user => this.user.set(user))
      .catch(() => this.error.set('Cannot connect. Check your connection and try again.'));
  }

  switchForm() {
    this.signup = !this.signup;
    this.password = "";
    this.show = this.agreed = false;
    this.error.set("");
    window.scrollTo(0, 0);
  }

  async submit() {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    const email = this.email.trim();
    const password = this.password;
    try {
      await this.api.session();
      if (this.signup) {
        await this.api.request('/signup', 'POST', {email, password, nickname: this.nickname.trim()});
        this.signup = false;
      }
      await this.api.request('/login', 'POST', new URLSearchParams({username: email, password}));
      this.password = '';
      this.user.set(await this.api.session());
    } catch (status) {
      this.error.set(status === 409 ? 'That email is registered. Try signing in.' :
        status === 401 ? 'Incorrect email or password.' :
        status === 400 ? 'Check your email or try a shorter password (at least 8 characters).' :
        'Could not connect. Please try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
