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

import { ActivatedRoute, Params } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Identity } from '../profiles/profile.service';
import { DraftDeskComponent } from './draftdesk.component';
import { DraftDeskService, DraftFormModel } from './draftdesk.service';

describe('DraftDeskComponent', () => {
    let component: DraftDeskComponent;
    let queryParams: BehaviorSubject<Params>;
    let froms: BehaviorSubject<Identity[]>;
    let newDraft: jasmine.Spy;
    let sender: Identity;

    beforeEach(() => {
        queryParams = new BehaviorSubject<Params>({ to: 'patrick@post.no' });
        froms = new BehaviorSubject<Identity[]>([]);
        sender = { email: 'sender@runbox.com' } as Identity;
        newDraft = jasmine.createSpy('newDraft').and.resolveTo();
        const service = {
            draftModels: new BehaviorSubject<DraftFormModel[]>([]),
            fromsSubject: froms,
            newDraft,
        } as unknown as DraftDeskService;
        const route = { queryParams } as unknown as ActivatedRoute;
        component = new DraftDeskComponent(null, null, route, service);
        component.ngOnInit();
    });

    afterEach(() => component.ngOnDestroy());

    it('opens a contact draft once a sender identity is available', () => {
        expect(newDraft).not.toHaveBeenCalled();

        froms.next([sender]);
        froms.next([sender]);

        expect(newDraft).toHaveBeenCalledOnceWith(jasmine.objectContaining({
            from: sender.email,
            to: [jasmine.objectContaining({ address: 'patrick@post.no' })],
        }));
    });

    it('drops a pending contact draft when the requested route changes', () => {
        queryParams.next({});
        froms.next([sender]);

        expect(newDraft).not.toHaveBeenCalled();
    });
});
