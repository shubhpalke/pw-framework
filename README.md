# Playwright + TypeScript mini framework

## Setup
    npm install
    npx playwright install chromium

## Run
    npm test              # everything
    npm run test:ui       # Sauce Demo (Shopify) UI tests
    npm run test:api      # Restful-Booker API tests
    npm run report        # open HTML report

## Layout
    pages/      Page Objects (one class per page, extend BasePage)
    fixtures/   Injects page objects into tests: test('x', async ({ home, cart }) => ...)
    api/        BookingClient - thin wrapper over APIRequestContext
    tests/ui    UI specs   |   tests/api  API specs
