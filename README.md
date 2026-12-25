# Split Receipt

Split an itemized receipt across people. Photograph the check or paste the lines, switch between a list and a drag-and-drop board, and see each person's items, tax, and tip.

Tax and tip follow each person's share of the item prices. A shared line is divided evenly, and leftover cents are assigned so the parts still add up to the receipt.

Nothing is uploaded. The check stays in this browser. Reading a photo uses [Tesseract.js](https://github.com/naptha/tesseract.js) and needs a network connection the first time it downloads the English recognition data. Before that reading, the photo is cropped to the receipt paper so the table and other background are left out. Pasting the receipt text works without that.

## Version

**v0.9** is the tagged release of the web app with the centered max width, before the store wrapper. To roll back to it:

```bash
git checkout v0.9
```

Return to the latest work with `git checkout main`.

## One app for the browser and the stores

The screens are still this React app. [Capacitor](https://capacitorjs.com/) puts that same build in an Android project and an iPhone project. There is no second app to keep in sync.

```bash
npm run build
npx cap sync
```

`npm run build` uses `/` so the phone shells can open the files. `npm run build:pages` is only for GitHub Pages.

Android Studio opens the Android project with `npx cap open android`. Xcode opens the iPhone project on a Mac with `npx cap open ios`. The iPhone project has to be added on a Mac if this checkout does not already contain `ios/`. The app id is `llc.chio.splitreceipt`.

## Link to share

https://chio-llc.github.io/split-receipt-app/

Send that URL. People open it and use the tool. The **Donate** button is in the header.

On a phone, save that page to the home screen. Safari: Share, then Add to Home Screen. Chrome: menu, then Install app or Add to Home screen. The icon label is **Split Bill**. The full name inside the app stays **Split Receipt**. It opens without the browser toolbar.

## Deploy to GitHub Pages for free

GitHub's free plan serves Pages sites from **public** repositories. This project publishes the built site on a `gh-pages` branch.

1. Push this project to a public GitHub repository.
2. Build with the repository name as the base path. For this repo the name is `split-receipt-app`:

   ```bash
   npm install
   BASE_PATH=/split-receipt-app/ npm run build
   ```

   If your repository name is different, change that path to `/your-repository-name/`.

3. From the `dist` folder, publish that build to the `gh-pages` branch:

   ```bash
   cd dist
   git init -b gh-pages
   git add -A
   git commit -m "Publish site"
   git remote add origin https://github.com/OWNER/REPO.git
   git push -u origin gh-pages --force
   ```

   Replace `OWNER/REPO` with your repository. `--force` replaces the previous Pages build.

4. Open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Set the branch to **gh-pages** and the folder to **/ (root)**, then save.
7. Wait until the Pages deployment at the top of that settings page turns green.
8. Share `https://<username>.github.io/<repository>/`.

For this repository that link is https://chio-llc.github.io/split-receipt-app/.

## Donations

The header **Donate** button reads `src/config.ts`. Card numbers, Apple Pay, and Google Pay are handled on PayPal’s or Stripe’s site. This app only stores the link.

Until `paypalUrl` and `cardUrl` are filled in, the button opens GitHub Sponsors. After you paste a second https link, the button opens a menu with each choice.

### PayPal (free to create)

PayPal charges a fee on each gift and no monthly fee. Check the current rate in your PayPal account.

1. Open [PayPal Donate buttons](https://www.paypal.com/donate/buttons) or [PayPal.Me](https://www.paypal.com/paypalme).
2. Create a Donate button, or claim a `paypal.me` name.
3. Copy the `https://` link.
4. Paste it into `paypalUrl` in `src/config.ts`.
5. Push to `main` and publish the Pages build again.

### Card, Apple Pay, and Google Pay (Stripe Payment Link)

One Stripe link covers credit and debit cards, Apple Pay, and Google Pay. Stripe is free to open, has no monthly fee, and charges a fee on each successful gift (about 2.9% + 30¢ for US cards). Apple Pay and Google Pay use that same card rate. Google Pay is the phone wallet, not a Google Play app.

1. Create an account at [Stripe](https://dashboard.stripe.com/register).
2. In **Settings → Payment methods**, turn on Cards, Apple Pay, and Google Pay.
3. Create a **Payment Link**. Choose **Customers choose what to pay** so people can pick the amount.
4. Copy the `https://buy.stripe.com/...` link into `cardUrl`.
5. Push to `main` and publish the Pages build again.

Stripe hosts the checkout, so Apple Pay works on that page without a domain file in this repository.

### GitHub Sponsors

`githubUrl` can stay as a free extra. GitHub does not take a percentage. Turn it on at [GitHub Sponsors](https://github.com/sponsors) if the account does not have it yet. Set the string to `""` to hide it.

## Run it locally

```bash
npm install
npm test
npm run dev
```

The dev server uses `/` as the base path. The Pages build sets the base path to the repository name.
