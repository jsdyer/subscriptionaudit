# Subscription Audit

[Subscription Audit on CoolCode](https://coolcode.ca/subscriptionaudit/) · [Worked examples](https://coolcode.ca/subscriptionaudit/examples/)

Add recurring bills to see what you spend per month, per year and each time you use a subscription.

<!-- coolcode:guide -->
Enter each bill's final charge in the same currency and choose its billing interval. Add typical uses per month to compare cost per use. Annual estimates use 52 weekly, 26 fortnightly, 13 four-weekly or 12 monthly payments. A calendar year's actual billing dates can vary. Select Compare fees beside a bill to compare automatic and manual payments. The calculator shows annual cash costs and how much the fee saving is worth per extra hour spent paying manually. Choose a monthly TV bill under Cable or streaming to see two years of budget totals, including one-time switching costs. In Money Playground, try trimming $24 from a fictional monthly subscription bill to cover a bike repair in May.
<!-- /coolcode:guide -->

[Compare an automatic card charge with a fee-free bank transfer](https://coolcode.ca/subscriptionaudit/examples/automatic-card-vs-manual-bank-payment/). The fee comparison uses the same billing frequencies as the budget. It rounds percentage fees to cents per invoice, adds each fixed fee, then annualizes. Use the invoice amount before method-specific fees. Rewards, late payments and taxes on processing fees are outside the estimate. Minutes describe additional manual-payment effort. These comparison inputs stay in the tab and are outside the saved subscription budget.

## Privacy and storage

Personal entries are processed in memory. “Save on this device” explicitly stores a copy in this browser. New edits need to be saved again. “Delete saved copy” removes that copy. The current tab remains editable until you close or reload it. Names, bills and balances never appear in share links or network requests. The optional example link identifies only a published, fictional example. The shared CoolCode counter receives a tool visit.

## Expand or customize

Add any number of entries through the form. For a public worked example, add a record to `web/examples.json` with a unique slug, title, description, explanation, example rows and editable state following the existing examples. Add a `payment` object with the invoice amount, interval, automatic/manual fee percentages, fixed fees and extra manual minutes for an editable payment comparison. Only publish fictional examples there. The build creates crawlable pages and a scoped sitemap from that file. Form arithmetic is in `web/model.mjs`; verify changes with the tests below. No external data feed or scheduled refresh is used.

## Develop and publish

Run `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests -v` and `python3 scripts/build.py`. Serve `dist/` with `python3 -m http.server --directory dist`. For browser tests install `tests/browser-requirements.txt` and Playwright Chromium, then run `python3 tests/browser_smoke.py`. Push to main to run the checks and deploy with the Pages workflow.

## Try a different budget

Uncheck any combination of bills to estimate a full year without those charges.
The preview shows the remaining annual cost, its monthly average and the annual
difference. Include all restores the full estimate. Editing a bill keeps its
inclusion state. The selection stays in memory only. Save still writes every
entry in the existing draft format, and reloading includes them all again.


## Cord Cut Bench

[Cord Cut Bench](https://coolcode.ca/subscriptionaudit/cordcutbench/) now builds from `merged/cordcutbench/`. Open Cable or streaming to compare two years against the included bills. Selecting a monthly bill removes that bill from the comparison baseline and pre-fills the bundle price. Uncheck overlapping streaming subscriptions in the main budget. Plan data stays in this tab. The preview changes no bills or saved drafts.

Run the Python and Node suites at both roots, then `python3 scripts/build.py` and `python3 tests/combined.py` here. The parent Pages workflow runs all three browser suites and publishes the combined site. Keep the original ID for saved links and visit counts. The [original history](https://github.com/jsdyer/cordcutbench/tree/5b98a30b7fb059c0bf55d9fccb9927396857775d) remains available.

## Money Playground

[Money Playground](https://coolcode.ca/subscriptionaudit/moneyplayground/) builds from [the section source](merged/moneyplayground/). Try the bike repair. A $100 subscription bill leaves the fictional budget $120 short in May. Reduce that bill to $76 and check how the year ends. Open the savings lab to see what monthly deposits of the difference could buy. The challenge opens in a new tab so the original budget stays available. No personal bills or saved drafts are passed to the simulation.

Adjust the sample challenges, limits and savings assumptions in `merged/moneyplayground/web/config.mjs`. Keep existing scene IDs, including `?scene=bike`, for earlier links. Review the challenge text and expected figures if the sample bills change.

Run `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests -v` and `python3 scripts/build.py` here and in `merged/moneyplayground/`. With Playwright and Chromium installed, run `python3 tests/browser_smoke.py` in both directories. The parent build includes `dist/moneyplayground/`. Push the reviewed changes to this repository’s main branch. Pages runs the section checks and publishes one site. Verify the parent link, the new section and an old `/moneyplayground/` bookmark. The CoolCode redirect retains paths and query strings. Browsers carry over fragments.

Keep the `moneyplayground` measurement ID for historical and section reporting under Subscription Audit. [Original history](https://github.com/jsdyer/moneyplayground/tree/7e839c952f6c78d021a8b353e7ccabe9bfbce370) stays available.
