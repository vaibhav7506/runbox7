/// <reference types="cypress" />

describe('Create calendar event', () => {
    it('Should create an event', () => {
        cy.request('/rest/e2e/resetCalendarEvents');
        cy.request('/rest/e2e/resetTimezone');
        cy.clock(new Date(2026, 5, 15, 12).getTime(), ['Date']);
        cy.intercept('GET', '/rest/v1/calendar/events_raw').as('calendarEvents');
        cy.intercept('PUT', '/rest/v1/calendar/events_raw').as('createEvent');
        cy.visit('/calendar');
        cy.wait('@calendarEvents');

        cy.get('.calendarListItem').should('have.length', 1).and('contain', 'Mock Calendar');

        cy.get('#addEventButton').should('contain', 'Add Event').click();
        cy.get('mat-dialog-container').should('be.visible').and('not.have.class', 'ng-animating');
        cy.get('input[data-placeholder=Title]').type('my test event');
        cy.contains('mat-dialog-container .mat-dialog-title', 'my test event').should('be.visible');
        cy.get('#eventSubmitButton').click();

        cy.wait('@createEvent').its('response.statusCode').should('eq', 200);
        cy.contains('.calendarMonthDayEvent', 'my test event').should('be.visible');
    });
});
