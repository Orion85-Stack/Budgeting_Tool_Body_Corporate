# Body Corporate Budgeting App — Product Discovery

## Confirmed so far

- **Primary users:** body corporate trustees and the managing agent.
- **Scheme register:** include a Units workspace sheet with unit/section details, occupancy type (owner-occupied or tenant-occupied), registered owner details, separate tenant details where applicable, administrative and reserve monthly levy components, combined monthly levy, each unit's percentage share of the scheme-wide monthly levy, and the ability to edit those details.
- **Data entry:** users need to upload data from Excel and CSV files.
- **Account setup:** import account codes and balances from the trial balance. General ledger detail can also be uploaded where available.
- **Budgeting:** prepare budgets in the app and export them.
- **Actuals:** record actual transactions in the app.
- **Initial deployment scope:** one scheme, with room to expand to multiple schemes later.
- **Build sequence:** draft and review the web app pages first; implement the backend after the front end is acceptable.

## Initial product direction

The first version should help trustees and managing agents prepare and monitor one body's corporate budget. It should support importing trial balance account codes and balances, optionally importing detailed general ledger records, preparing separate administrative and reserve fund budgets, recording actual transactions, and comparing actuals with budget. Budget schedules should be exportable.

The initial front-end draft uses sample data and demonstrates the proposed screens and navigation, including a Units register and edit-unit form with owner/tenant occupancy fields. It includes draft entry forms and an upload selection flow for review. File processing, persistence, authentication and reporting calculations will be connected during the backend phase after the pages are reviewed.

## Regulatory requirements to reflect in the product

- Keep administrative and reserve fund budgeting and records distinct.
- Support itemised estimates for the next financial year.
- Support a 10-year maintenance, repair and replacement plan and its reserve funding calculations.
- Support levy allocation using participation quotas and scheme-specific registered rules.
- Retain accounting records and provide exports suitable for AGM and annual financial reporting workflows.
- Protect personal information with appropriate access control and security safeguards.

These requirements come from the South African Sectional Titles Schemes Management Act and prescribed management rules. Scheme-specific rules and accounting practice need to be confirmed during discovery.

## Open discovery items

1. Obtain an anonymized sample trial balance and, if available, a general ledger export.
2. Confirm the scheme's financial year and current chart of accounts.
3. Review the front-end pages and agree the page flow before backend implementation.
