# FlatLedger

A simple, real-time shared expense tracker designed for flatmates to record, monitor, and settle shared expenses without unnecessary complexity.

## Overview

FlatLedger helps a group of flatmates maintain a centralized record of their shared expenses.

Instead of maintaining a manual spreadsheet or repeatedly calculating who owes whom, users can:

* Record shared expenses
* Track who paid for an expense
* View the complete expense history
* Monitor individual contributions
* See activity performed by other members
* Calculate outstanding balances
* Settle expenses between members
* Keep data persistent across sessions

The application is designed around a small shared household where all members work with the same expense ledger.

## Core Features

### Shared Expense Tracking

Users can add expenses with information such as:

* Expense title
* Amount
* Category
* Person who paid
* Date
* Optional notes

All members can view the same expense data.

### Real-Time Shared Activity

Changes made by one member are reflected for the other members.

For example:

```text
Parth adds:
₹850 - Groceries

        ↓

FlatLedger updates

        ↓

Himanshu and Rudra can see the expense
```

### Expense History

All recorded expenses are displayed in a centralized history.

Users can review:

* Recent expenses
* Previous expenses
* Amounts
* Categories
* Contributors
* Dates
* Notes

### Settlement Tracking

FlatLedger calculates the financial position of each member based on the recorded expenses.

The application can determine:

* Who has paid more
* Who owes money
* How much each person owes
* Suggested settlement transactions

### Activity Log

Important actions are recorded so that members can understand what happened within the shared ledger.

Examples include:

* Expense added
* Expense edited
* Expense deleted
* Settlement recorded

### Persistent Data

Expense data should not disappear when the browser is closed or refreshed.

The application uses a backend database for persistent storage.

## Intended Users

FlatLedger is designed primarily for small groups of flatmates or roommates.

Example group:

* Parth
* Himanshu
* Rudra

The architecture can be extended to support larger groups in the future.

## Technology Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* React Router

### Backend / Cloud Services

* Firebase Authentication
* Cloud Firestore
* Firebase Security Rules

### Deployment

* GitHub - Source Code Management
* Vercel - Frontend Deployment

## Application Architecture

```text
                     FLATLEDGER
                         |
                         v
              +---------------------+
              |    React Frontend   |
              |      TypeScript     |
              |        Vite         |
              +----------+----------+
                         |
                         v
              +---------------------+
              |   Firebase Client   |
              +----------+----------+
                         |
              +----------+----------+
              |                     |
              v                     v
      +---------------+     +---------------+
      | Authentication|     |   Firestore   |
      |    Firebase   |     |   Database    |
      +---------------+     +---------------+
                                    |
                                    v
                         Shared Expense Data
                                    |
                    +---------------+---------------+
                    |               |               |
                    v               v               v
                  Parth          Himanshu         Rudra
```

## Project Structure

```text
flatledger/
│
├── public/
│
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

The exact directory structure may evolve as the application is developed.

## Local Development

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/flatledger.git
```

### 2. Enter the project directory

```bash
cd flatledger
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

The application will normally be available at:

```text
http://localhost:5173
```

## Production Build

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Environment Variables

Firebase configuration and other sensitive configuration values should be stored using environment variables rather than hard-coded credentials.

Example:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Do not commit private credentials, service-account keys, `.env` files, or other sensitive secrets to GitHub.

The required environment variables should also be configured in the deployment platform.

## Git Workflow

After making changes locally:

```bash
git add .
git commit -m "Describe your changes"
git push origin main
```

When the repository is connected to Vercel, pushing changes to the main branch can automatically trigger a new deployment.

## Deployment

FlatLedger can be deployed using Vercel.

The general deployment flow is:

```text
Local Development
        |
        v
      Git
        |
        v
     GitHub
        |
        v
      Vercel
        |
        v
 Production Website
```

Vercel should use the following typical Vite configuration:

```text
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
```

## Data Model

A typical expense can contain:

```text
Expense
├── id
├── title
├── amount
├── category
├── paidBy
├── date
├── notes
├── createdAt
└── updatedAt
```

A user can contain:

```text
User
├── id
├── name
├── email
└── createdAt
```

The exact schema may change as the application evolves.

## Security

FlatLedger should enforce database access through Firebase Security Rules.

The application should ensure that:

* Only authorized users can access the shared ledger
* Users cannot modify unrelated data
* Authentication is validated before protected operations
* Sensitive configuration is not committed to Git
* Database writes are validated
* Unauthorized users cannot access private expense data

Client-side restrictions alone should not be treated as sufficient security.

## Design Principles

FlatLedger follows a deliberately simple design philosophy.

### Simple

The application should remain easy to understand and operate.

### Flat

The interface should prioritize clean flat UI components rather than excessive visual effects.

### Functional

Every interface element should have a clear purpose.

### Shared

The core experience revolves around a common ledger visible to all members.

### Persistent

Important data should survive browser refreshes, restarts, and device changes.

### Transparent

Users should be able to understand where money is being spent and how balances are calculated.

## Current Scope

The initial version focuses on:

* Shared expense management
* Persistent data
* Member activity visibility
* Expense history
* Balance calculation
* Settlement tracking
* Clean responsive interface

The project intentionally avoids unnecessary complexity in the initial release.

## Future Improvements

Potential future additions include:

* Monthly expense summaries
* Advanced filtering
* Expense analytics
* Export to PDF
* Export to CSV
* Recurring expenses
* Notifications
* Multiple flats/groups
* Expense splitting customization
* Payment/settlement integrations
* Improved audit history

These features should only be introduced when they provide meaningful value to the core expense-tracking workflow.

## Development Philosophy

FlatLedger prioritizes reliability over feature quantity.

Before adding a new feature, the following should be considered:

1. Does it solve a real problem?
2. Does it simplify the user's workflow?
3. Does it introduce unnecessary complexity?
4. Does it affect existing data?
5. Does it require additional security considerations?
6. Can it be tested reliably?

The goal is to maintain a small, stable, understandable application rather than an unnecessarily complex system.

## License

This project is currently intended as a personal/academic project.

A formal open-source license can be added when the project is ready for public distribution.
