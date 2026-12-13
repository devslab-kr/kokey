# Browser extension releases

The extension and npm package have separate versions. Change `extension/manifest.json` and update `extension/RELEASE-NOTES.md` together in a PR. Keep the existing store IDs. Do not change the library version for an extension release.

After the manifest version increases on `main`, CI verifies the project, checks the ZIP and calls the **Browser extension release** workflow. It publishes the two ZIPs and `SHA256SUMS` under `extension-vX.Y.Z` on GitHub. The release does not replace the latest library release. Missing store credentials appear in the run summary. A published GitHub release alone says nothing about store availability.

## Reproducing the Firefox build

Use Linux x86-64, [Node.js 24 with npm 11](https://nodejs.org/en/download) and the checked-in lockfile. Extract the source archive, enter the directory containing `package.json` and run the following commands.

```sh
npm ci
npm run package:extension
```

The output is `extension/kokey-extension-v<manifest version>.zip`. The build uses tsup to bundle `src/browser.ts`. Compare the extracted files, since ZIP timestamps can differ. No publisher credentials or local configuration are required for this build.

## Initial publisher setup

- **Chrome** — Enable the [Chrome Web Store API](https://developer.chrome.com/docs/webstore/using-api), link a [publisher service account](https://developer.chrome.com/docs/webstore/service-accounts) and configure [GitHub OIDC federation](https://github.com/google-github-actions/auth#setup) for that service account. Restrict it to this repository and `refs/heads/main`. Set repository Actions variables `CWS_WORKLOAD_IDENTITY_PROVIDER` (full provider resource name), `CWS_SERVICE_ACCOUNT` (email) and `CWS_PUBLISHER_ID` (publisher ID, distinct from the extension ID). No private key is stored.
- **Firefox** — An owner of `kokey@devslab.kr` can obtain a [JWT issuer and secret](https://addons.mozilla.org/developers/addon/api/key/). Save them as the repository Actions secrets `AMO_API_KEY` and `AMO_API_SECRET`. The listed submission includes the matching [source archive](https://extensionworkshop.com/documentation/publish/source-code-submission/).
- **Whale** — Open the [developer dashboard](https://store.whale.naver.com/developers/dashboard), edit the existing listing `mgenmihaioegdmifaelfhhdgfonbnchm`, upload the extension ZIP, paste the Korean release notes and request review. See the [update guide](https://developers.whale.naver.com/distribution/update/).

## Checking Google federation

Run **Browser extension release** with `check-chrome` on `main`. This verifies the published archives and requests a short-lived token. It makes no store requests and cannot confirm publisher membership. See [the operational handoff](../docs/extension-operations.ko.md) for the configured project and release status.

## Retrying a submission

Inspect the store dashboard first. If a draft, warning, pending review or an uncertain upload exists, resolve it there before submitting again. A store can accept an upload before a client times out. Chrome stops on unconfirmed uploads. Firefox submits without waiting for editorial approval.

Use **Actions → Browser extension release → Run workflow** on `main` with `chrome` or `firefox` to submit one store from the existing release. Use `package` for archives only or `all` for configured stores. The workflow reuses an existing version and verifies its checksums. A changed build needs a new manifest version. Confirm public versions using the [store links](README.md).
