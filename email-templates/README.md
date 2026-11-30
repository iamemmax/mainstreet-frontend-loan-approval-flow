# Email templates

Two emails the backend sends. Each has an HTML version and a plain-text version: send both as one multipart email,
so clients that don't show HTML still get a readable message.

They use Django template syntax (`{{ variable }}`, `{% if %}`). Every variable is a ready-to-show string: format
money, dates and percentages before rendering (e.g. `₦18,500,000`, `26 Nov 2026`, `3.50`).

Layout is tables with inline styles, which is what email clients render reliably. Don't move the styles into a
`<style>` block; Gmail and Outlook drop much of it.

## Logo

Both templates load the logo from Cloudinary:
https://res.cloudinary.com/iff0krbv/image/authenticated/s--3BoPhE8---/v1/uploads/2bb87c39-95c7-42e7-8a09-6e994d5c267c/document/logo_20261127_134650_328a037f.png

It opens without signing in, so email clients can show it. If the logo changes, replace that address in both
`.html` files.

## 1. Account created: `account-created.html` / `.txt`

Sent to a staff member when an administrator creates their account with a temporary password.

Suggested subject: **Your Mainstreet MFB Loan Approval Flow account**

| Variable                    | Example                                  | Notes                                               |
| --------------------------- | ---------------------------------------- | --------------------------------------------------- |
| `first_name`                | Adaeze                                   |                                                     |
| `email`                     | adaeze.nwosu@mainstreetmfb.com           | Their sign-in email                                 |
| `role`                      | Relationship officer                     | The role's display name                             |
| `branch`                    | Ikorodu branch                           |                                                     |
| `temporary_password`        | Kp7-mWq2-Rt9x                            | Shown once; never store it in plain text            |
| `password_expires_in_hours` | 72                                       | Optional; the line is left out when empty           |
| `sign_in_url`               | https://\<app domain\>/login             |                                                     |
| `support_email`             | itsupport@mainstreetmfb.com              | Who to tell if they weren't expecting the account   |

## 2. Offer sent: `offer-sent.html` / `.txt`

Sent to the customer when the head of credit sends a counter offer. Its Accept and Decline buttons open
`<app_url>/counter-offer?loan_id=<loan_id>&status=accept` (or `decline`); that page asks for the PIN in a dialog
and sends the answer to `POST /api/v1/counter-offers/respond/`.

Suggested subject: **Your loan offer from Mainstreet MFB**

Every amount is formatted before rendering. The "our offer" values are the counter offer's (`amount`,
`tenor_months`, `interest_rate`, `monthly_repayment`, `comment`); the "you asked for" values are the application's.

| Variable                      | Example                              | Notes                                              |
| ----------------------------- | ------------------------------------ | -------------------------------------------------- |
| `customer_first_name`         | Ngozi                                |                                                    |
| `customer_email`              | ngozi.ibe@example.com                | Shown in the footer                                |
| `amount`                      | ₦1,200,000                           | The counter offer's amount                         |
| `tenor_months`                | 6                                    | The counter offer's tenor                          |
| `interest_rate`               | 3.50                                 | The template adds "% flat a month"                 |
| `monthly_repayment`           | ₦242,000                             | The counter offer's monthly repayment              |
| `total_repayable`             | ₦1,452,000                           | Monthly repayment × tenor                          |
| `comment`                     | We can lend ₦1,200,000 over 6 months | Optional; the counter offer's note to the applicant |
| `requested_amount`            | ₦1,500,000                           | The application's amount                          |
| `requested_tenor_months`      | 12                                   | The application's tenor                            |
| `requested_interest_rate`     | 3.50                                 | The application's rate                             |
| `requested_monthly_repayment` | ₦177,500                             | Worked out the same way from the application       |
| `loan_reference`              | LA-20261113-0001                     |                                                    |
| `loan_product`                | Salary Advance                       | The loan product's name                            |
| `loan_id`                     | b45363ca-4532-4b00-bdac-39acc6488184 | The application's id; the buttons carry it         |
| `pin`                         | 482913                               | The one-time PIN the answer page asks for          |
| `app_url`                     | https://\<app domain\>               | No trailing slash; the buttons add the path        |
| `branch_name`                 | Ikorodu                              | The template adds "branch"                         |
| `branch_phone`                | 0803 123 4567                        | Optional                                           |
| `expires_at`                  | 7 Dec 2026                           | Optional; the deadline box is left out when empty  |
