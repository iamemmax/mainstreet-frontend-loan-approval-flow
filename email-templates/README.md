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

Sent to the customer when the officer sends an approved loan's offer.

Suggested subject: **Your loan offer from Mainstreet MFB**

| Variable               | Example                                 | Notes                                          |
| ---------------------- | --------------------------------------- | ---------------------------------------------- |
| `customer_first_name`  | Ngozi                                   |                                                |
| `customer_email`       | ngozi.ibe@example.com                   | Shown in the footer                            |
| `amount`               | ₦18,500,000                             |                                                |
| `tenor_months`         | 12                                      |                                                |
| `offer_reference`      | OFR-2611-00071                          |                                                |
| `monthly_repayment`    | ₦1,642,000                              |                                                |
| `interest_rate`        | 3.50                                    | The template adds "% flat a month"             |
| `first_repayment_date` | 26 Dec 2026                             | Optional; the row is left out when empty       |
| `total_repayable`      | ₦19,705,000                             |                                                |
| `expires_at`           | 26 Nov 2026                             | When the offer link stops working              |
| `offer_url`            | https://\<app domain\>/offer/\<token\>  | The customer's secure link                     |
| `branch_name`          | Ikorodu                                 | The template adds "branch"                     |
| `branch_phone`         | 0803 123 4567                           | Optional                                       |
