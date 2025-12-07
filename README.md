# Payment Transfer Service

Angular banking application for transferring funds between accounts.

## Features

- Account overview with balance display
- Transfer funds between accounts
- Transaction history
- Form validation and error handling
- Responsive design

## Project Structure

```
src/app/
├── models/
│   ├── account.model.ts
│   ├── transaction.model.ts
│   └── transfer-request.model.ts
├── services/
│   ├── account.service.ts
│   └── payment.service.ts
├── components/
│   ├── dashboard/
│   ├── transfer-form/
│   └── transaction-history/
└── pages/
    └── dashboard-page/
```

## Requirements

- Transfer funds between accounts
- Validate source and destination accounts
- Check sufficient balance before transfer
- Handle errors and display user feedback
- Record all transactions

## Installation

```bash
npm install
npm start
```

Navigate to `http://localhost:4200/`

## Technologies

- Angular 20
- Angular Material
- TypeScript
- RxJS

## Development

```bash
npm start    # Development server
npm run build  # Production build
npm test     # Run tests
```
