# Email templates

Four emails the backend sends. Each has an HTML version and a plain-text version: send both as one multipart email,
so clients that don't show HTML still get a readable message.

They use Django template syntax (`{{ variable }}`, `{% if %}`). Every variable is a ready-to-show string: format
money, dates and percentages before rendering (e.g. `₦18,500,000`, `26 Nov 2026`, `3.50`).

Layout is tables with inline styles, which is what email clients render reliably. Don't move the styles into a
`<style>` block; Gmail and Outlook drop much of it.

## Logo

Every template loads the logo from Cloudinary:
https://res.cloudinary.com/iff0krbv/image/authenticated/s--3BoPhE8---/v1/uploads/2bb87c39-95c7-42e7-8a09-6e994d5c267c/document/logo_20261127_134650_328a037f.png

It opens without signing in, so email clients can show it. If the logo changes, replace that address in every
`.html` file.

## 1. Account created: `account-created.html` / `.txt`

Sent to a staff member when an administrator creates their account with a temporary password.

Suggested subject: **Your Mainstreet MFB Loan Approval Flow account**

| Variable                    | Example                        | Notes                                             |
| --------------------------- | ------------------------------ | ------------------------------------------------- |
| `first_name`                | Adaeze                         |                                                   |
| `email`                     | adaeze.nwosu@mainstreetmfb.com | Their sign-in email                               |
| `role`                      | Relationship officer           | The role's display name                           |
| `branch`                    | Ikorodu branch                 |                                                   |
| `temporary_password`        | Kp7-mWq2-Rt9x                  | Shown once; never store it in plain text          |
| `password_expires_in_hours` | 72                             | Optional; the line is left out when empty         |
| `sign_in_url`               | https://\<app domain\>/login   |                                                   |
| `support_email`             | itsupport@mainstreetmfb.com    | Who to tell if they weren't expecting the account |

## 2. Offer sent: `offer-sent.html` / `.txt`

Sent to the customer when the head of credit sends a counter offer. Its Accept and Decline buttons open
`<app_url>/counter-offer?loan_id=<loan_id>&status=accept` (or `decline`); that page asks for the PIN in a dialog
and sends the answer to `POST /api/v1/counter-offers/respond/`.

Suggested subject: **Your loan offer from Mainstreet MFB**

Every amount is formatted before rendering. The "our offer" values are the counter offer's (`amount`,
`tenor_months`, `interest_rate`, `monthly_repayment`, `comment`); the "you asked for" values are the application's.

| Variable                      | Example                              | Notes                                               |
| ----------------------------- | ------------------------------------ | --------------------------------------------------- |
| `customer_first_name`         | Ngozi                                |                                                     |
| `customer_email`              | ngozi.ibe@example.com                | Shown in the footer                                 |
| `amount`                      | ₦1,200,000                           | The counter offer's amount                          |
| `tenor_months`                | 6                                    | The counter offer's tenor                           |
| `interest_rate`               | 3.50                                 | The template adds "% flat a month"                  |
| `monthly_repayment`           | ₦242,000                             | The counter offer's monthly repayment               |
| `total_repayable`             | ₦1,452,000                           | Monthly repayment × tenor                           |
| `comment`                     | We can lend ₦1,200,000 over 6 months | Optional; the counter offer's note to the applicant |
| `requested_amount`            | ₦1,500,000                           | The application's amount                            |
| `requested_tenor_months`      | 12                                   | The application's tenor                             |
| `requested_interest_rate`     | 3.50                                 | The application's rate                              |
| `requested_monthly_repayment` | ₦177,500                             | Worked out the same way from the application        |
| `loan_reference`              | LA-20261113-0001                     |                                                     |
| `loan_product`                | Salary Advance                       | The loan product's name                             |
| `loan_id`                     | b45363ca-4532-4b00-bdac-39acc6488184 | The application's id; the buttons carry it          |
| `pin`                         | 482913                               | The one-time PIN the answer page asks for           |
| `app_url`                     | https://\<app domain\>               | No trailing slash; the buttons add the path         |
| `branch_name`                 | Ikorodu                              | The template adds "branch"                          |
| `branch_phone`                | 0803 123 4567                        | Optional                                            |
| `expires_at`                  | 7 Dec 2026                           | Optional; the deadline box is left out when empty   |

## Sending an application on or back: who gets which email

The advance and return endpoints email the staff concerned once the move is saved (production only):

- **Advance** (`loan-advanced`): the users of the new stage. That's the holder at an assigned stage, otherwise that
  role's users whose scope includes the application (e.g. the branch's branch manager, or every MCC member).
- **Return** (`loan-returned`): the users of the stage it went back to, with `is_with_recipient` set, and the
  application's relationship officer, with `is_with_recipient` unset unless it went back to them. Send the relationship
  officer one email even when they're both.

Both buttons open `<app_url>/applications/<loan_id>`. Stage names are the app's display names: Relationship officer,
Branch manager, Branch supervisor, Team lead, Head SME, Credit analyst, MCC.

## 3. Sent on: `loan-advanced.html` / `.txt`

Sent to the next stage's users when an application is sent on to them.

Suggested subject: **{{ applicant_name }}'s application is waiting for you ({{ loan_reference }})**

| Variable               | Example                                             | Notes                                         |
| ---------------------- | --------------------------------------------------- | --------------------------------------------- |
| `recipient_first_name` | Adaeze                                              |                                               |
| `recipient_email`      | adaeze.nwosu@mainstreetmfb.com                      | Shown in the footer                           |
| `applicant_name`       | Victoria Joel                                       | Title case, not as the BVN record holds it    |
| `loan_reference`       | LA-20261117-0001                                    |                                               |
| `loan_product`         | Health Loan                                         | The loan product's name                       |
| `amount`               | ₦5,000,000                                          | The amount requested                          |
| `tenor_months`         | 12                                                  |                                               |
| `branch_name`          | Ikorodu                                             |                                               |
| `from_stage`           | Credit analyst                                      | The stage it left                             |
| `to_stage`             | MCC                                                 | The stage it's at now, the recipient's        |
| `sent_by_name`         | Emmanuel Stephen                                    | Who sent it on                                |
| `sent_by_role`         | Credit analyst                                      | Their role's display name                     |
| `sent_at`              | 2 Dec 2026, 10:14                                   |                                               |
| `reason`               | The agreement has been reached between both parties | Optional; the note box is left out when empty |
| `application_url`      | https://\<app domain\>/applications/\<loan_id\>     |                                               |

## 4. Returned: `loan-returned.html` / `.txt`

Sent when an application is returned to an earlier stage. The reason is required on a return, so it's always shown.

Suggested subject: **Returned: {{ applicant_name }}'s application ({{ loan_reference }})**

| Variable               | Example                                            | Notes                                                                                                                   |
| ---------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `recipient_first_name` | Tunde                                              |                                                                                                                         |
| `recipient_email`      | tunde.bakare@mainstreetmfb.com                     | Shown in the footer                                                                                                     |
| `is_with_recipient`    | true                                               | True when it went back to the recipient's stage, so they act on it; false for the relationship officer's copy otherwise |
| `applicant_name`       | Victoria Joel                                      |                                                                                                                         |
| `loan_reference`       | LA-20261117-0001                                   |                                                                                                                         |
| `loan_product`         | Health Loan                                        |                                                                                                                         |
| `amount`               | ₦5,000,000                                         | The amount requested                                                                                                    |
| `tenor_months`         | 12                                                 |                                                                                                                         |
| `branch_name`          | Ikorodu                                            |                                                                                                                         |
| `from_stage`           | Credit analyst                                     | The stage it was returned from                                                                                          |
| `to_stage`             | Branch manager                                     | The stage it went back to                                                                                               |
| `returned_by_name`     | Musa Danjuma                                       | Who returned it                                                                                                         |
| `returned_by_role`     | Credit analyst                                     | Their role's display name                                                                                               |
| `returned_at`          | 2 Dec 2026, 10:14                                  |                                                                                                                         |
| `reason`               | The bank statement covers only 3 months; upload 6. | Required on a return                                                                                                    |
| `application_url`      | https://\<app domain\>/applications/\<loan_id\>    |                                                                                                                         |
