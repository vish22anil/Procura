# Procura

**Buying parts for a factory without drowning in emails, PDFs and Excel sheets.**

Say you need 3,200 brake disc castings. You mail four suppliers. One replies in the email body, one sends a PDF, one sends an Excel sheet, and one forgets to mention that their IATF certificate has expired. Now somebody has to put all of that side by side and choose.

Procura does the putting side by side. The choosing stays with the procurement officer.

![Three quotations compared side by side, with one supplier's problems pointed out](docs/screenshots/compare-quotations.jpg)

In the picture above, Kaveri is the cheapest. It is also 11 days late, has no IATF 16949 and wants 30% in advance. That is easy to miss across three email threads and hard to miss here.

<!-- Demo video goes here -->

## How it works

1. **Create an enquiry.** Add the parts, quantities, dates, payment terms and certificates you need.
2. **Send each supplier their own link.** They don't need an account.
3. **The supplier fills in the form and signs on screen.** The RFQ, NDA and quotation formats are already there.
4. **Compare.** Anything that doesn't match your terms is listed under that supplier.
5. **Pick one and write down why.** Procura makes the purchase order.

This is what the supplier sees:

![The quotation form a supplier opens from their link](docs/screenshots/supplier-page.jpg)

### Already have PDF proposals?

Upload them. Procura reads out the price, delivery time, warranty, uptime and certificates, and shows you where on the page each value came from. You accept or reject each one.

![A value highlighted on the supplier's PDF, ready to accept or reject](docs/screenshots/pdf-check.jpg)

It then checks every proposal against your requirements and ranks the suppliers. If a supplier misses something you marked as mandatory, they are not ranked, however cheap they are.

![Suppliers ranked by score, with one disqualified](docs/screenshots/ranking.jpg)

The companies and prices in these pictures are made up.

## Try it on your computer

You need Python 3.11 and Node 18 or newer.

**Start the server**

```bash
git clone https://github.com/vish22anil/Procura.git
cd Procura/backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
python scripts/seed_demo_data.py # optional: adds a sample project
uvicorn app.main:app --reload
```

**Start the website** in a second terminal

```bash
cd Procura/frontend
npm install
npm run dev
```

Open http://localhost:5173 and create your officer account. The sample project is under **PDF Proposal Review**.

It uses a SQLite file by default, so there is no database to set up. To change settings, copy `.env.example` to `backend/.env`.

**Run the tests**

```bash
cd backend
pytest
```

## Put it online for free

The repo has a `render.yaml`, so Render can host the app and Neon can hold the database, both on free plans.

1. Create a Postgres project on [Neon](https://neon.tech) and copy the connection string.
2. On [Render](https://render.com), choose **New > Blueprint**, pick this repo and paste the string as `DATABASE_URL`.
3. When it is live, copy `SETUP_CODE` from Render's Environment tab. You need it to create the first account.

The free Render plan goes to sleep when nobody visits, so the first page can take about a minute to open.

## Good to know

- **The scores come from fixed rules, not an AI model.** The same proposal always gets the same score, and you can change the weights in Settings.
- **Price is only checked against your budget.** Two suppliers within budget get the same price score, even if one is cheaper.
- **The on-screen signature is not an Aadhaar eSign** or a certificate-based digital signature. It shows who signed and whether the document changed afterwards.
- **Procura doesn't send emails yet.** You copy each supplier's link and send it yourself.
- **Scanned PDFs need OCR.** It is included in the Docker image. On your own computer, install Tesseract and Ghostscript first.

## What it's built with

React, TypeScript and Tailwind on the front. FastAPI and SQLAlchemy at the back. SQLite on your computer, Postgres online.

```
backend/    server, scoring rules, PDF reading and tests
frontend/   the website
docs/       API and design notes
```

Found a bug or have an idea? [Open an issue](https://github.com/vish22anil/Procura/issues). If you want to send code, [CONTRIBUTING.md](CONTRIBUTING.md) is short.

[MIT License](LICENSE)
