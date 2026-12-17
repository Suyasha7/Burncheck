# Unit Economics — Burncheck & Meterline

## 1. Cost to Serve a Burncheck Visitor
Burncheck is designed to be near-zero marginal cost per user:
* **Deterministic Cost Engine:** Runs 100% client-side / in-memory TypeScript (`\$0.00` compute per calculation).
* **Plain-English AI Intake (`/api/intake`):** Uses `gpt-4o-mini` or `gemini-2.5-flash` (~400 input tokens + ~150 output tokens per request).
  * Cost per AI parse $\approx (400 \times \$0.15 + 150 \times \$0.60) / 1{,}000{,}000 = \$0.00015$ (0.015 cents).
  * Even if 10,000 visitors use AI intake in a month, total LLM cost is **\$1.50/month**.
* **Hosting & Email (Vercel + Resend):** Free/hobby tier covers up to 100k requests and 3,000 emails/month (`\$0–\$20/month`).

## 2. Customer Acquisition Cost (CAC) via Burncheck
Assuming 1,000 monthly visitors from organic/Product Hunt/shareable links:
* **Visitor → Lead Conversion:** 15% = **150 leads/month**.
* **Qualified Lead ($\ge \$1{,}000$/mo savings):** 20% of leads = **30 SQLs/month**.
* **SQL → Meterline Customer:** 15% close rate = **4.5 new customers/month**.
* **Blended CAC:** With \$200/month in content/hosting/tooling spend, $\text{CAC} = \$200 / 4.5 \approx \mathbf{\$44.44}$ per customer.

## 3. Lifetime Value (LTV) of a Meterline Customer
* **Average Customer LLM Spend:** \$3,000/month.
* **Meterline Take Rate / Margin:** Suppose Meterline's wholesale committed capacity yields a 25% margin while passing 20% savings to the customer, leaving a **5% net margin** on gross spend = **\$150/month** gross profit per customer.
* **Average Retention:** 12 months $\rightarrow \text{LTV} = \$150 \times 12 = \mathbf{\$1{,}800}$.
* **LTV : CAC Ratio:** $\$1{,}800 / \$44.44 \approx \mathbf{40.5 : 1}$ (well above the 3:1 SaaS benchmark), with a payback period under **1 month**.
