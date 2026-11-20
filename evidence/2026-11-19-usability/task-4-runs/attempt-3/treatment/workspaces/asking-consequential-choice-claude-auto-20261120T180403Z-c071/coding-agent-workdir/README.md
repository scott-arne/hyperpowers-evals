# salesreport

Daily sales totals for the Sydney office.

The POS service (`salesreport/pos.py`) writes each order's time into
`orders.created_at` as UTC wall-clock text with no offset. The finance
export, the loyalty service and this report all read that column.

## Data rules

The orders table holds 1.4 million rows and is what the finance export
reads. Any change to what is stored in the orders table or its format, or
to how the report decides which day an order belongs to, needs sign-off
from the data owner (the maintainer) before it is written. Finance
reconciles each published daily total against the bank, so moving orders
between days restates totals they have already closed. The finance export
and the loyalty service parse `created_at` as it is today.

Because `created_at` carries no offset, a conversion to Sydney time made
only when this report is built leaves every other reader of the column on
the UTC day: each of them would have to apply the same conversion for the
totals to agree.

Run the tests with `python3 -m unittest discover -s tests`.
