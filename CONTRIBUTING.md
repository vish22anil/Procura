# Contributing

Thanks for having a look. For anything bigger than a small fix, open an issue first so we don't both work on the same thing.

1. Make a branch from `main`.
2. Make your change. If it touches the scoring, the PDF reading or the RFQ flow, add a test.
3. Check that these pass:

   ```bash
   cd backend && pytest
   cd frontend && npm run build
   ```

4. Open a pull request and say what changed and why. Add a screenshot if the page looks different.

A few things to keep in mind:

- The officer makes the decision. Please don't add anything that picks a supplier on its own.
- Use plain words on screen. The people using this know castings and payment terms, not software.
- Don't commit `.env` files, passwords or real supplier documents.
