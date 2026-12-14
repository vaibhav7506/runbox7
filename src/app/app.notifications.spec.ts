// --------- BEGIN RUNBOX LICENSE ---------
// Copyright (C) 2016-2022 Runbox Solutions AS (runbox.com).
//
// This file is part of Runbox 7.
//
// Runbox 7 is free software: You can redistribute it and/or modify it
// under the terms of the GNU General Public License as published by the
// Free Software Foundation, either version 3 of the License, or (at your
// option) any later version.
//
// Runbox 7 is distributed in the hope that it will be useful, but
// WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU
// General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Runbox 7. If not, see <https://www.gnu.org/licenses/>.
// ---------- END RUNBOX LICENSE ----------

import { of, ReplaySubject, throwError } from 'rxjs';
import { AppComponent } from './app.component';
import { environment } from '../environments/environment';

describe('AppComponent Web Push registration', () => {
  let component: AppComponent;
  let post: jasmine.Spy;
  let requestPermission: jasmine.Spy;
  let requestSubscription: jasmine.Spy;
  let production: boolean;

  beforeEach(() => {
    production = environment.production;
    environment.production = true;

    const permission = spyOnProperty(Notification, 'permission').and.returnValue('default');
    requestPermission = spyOn(Notification, 'requestPermission').and.callFake(async () => {
      permission.and.returnValue('granted');
      return 'granted';
    });
    requestSubscription = jasmine.createSpy('requestSubscription').and.resolveTo({});
    post = jasmine.createSpy('post').and.returnValue(of(null));
    const coordinate = 'A'.repeat(43);

    component = Object.assign(Object.create(AppComponent.prototype), {
      swPush: { isEnabled: true, requestSubscription },
      http: { get: () => of({ x: coordinate, y: coordinate }), post }
    });
  });

  afterEach(() => {
    environment.production = production;
  });

  it('keeps registration retryable when the server rejects the subscription', async () => {
    spyOn(console, 'error');
    post.and.returnValues(throwError(() => new Error('Registration failed')), of(null));

    await component.enableNotification();
    expect(component.showNotificationButton).toBeTrue();

    await component.enableNotification();
    expect(post).toHaveBeenCalledTimes(2);
    expect(requestPermission).toHaveBeenCalledTimes(1);
    expect(component.showNotificationButton).toBeFalse();
  });

  it('waits for the server before treating notifications as enabled', async () => {
    const registration = new ReplaySubject<void>(1);
    post.and.returnValue(registration);
    const firstAttempt = component.enableNotification();

    await component.enableNotification();
    registration.next();
    registration.complete();
    await firstAttempt;
    expect(requestSubscription).toHaveBeenCalledTimes(1);
    expect(component.showNotificationButton).toBeFalse();
  });
});
