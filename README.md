# Poridhi web

Frontend for Poridhi, built 1:1 from the Paper file "Poridhi Website 2.0".

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm run start -- -p 3100
```

- Every screen state from the design: add `?state=<name>`. Add `?states=1` to show the floating **States** switcher (hidden by default).
- Themes: dark (default) and light, WCAG AA. Toggle in the top bar; saved per browser.
- Rules for contributors: see `BUILD_GUIDE.md`.

Main routes: `/`, `/pricing`, `/sign-in`, `/app`, `/app/lab-groups`, `/lab/users-and-groups`, `/exam/users-and-groups`, `/interview/url-shortener`, `/quiz/processes`, `/app/profile`, `/app/help`.
