# \<doka-baseline>

This webcomponent follows the [open-wc](https://github.com/open-wc/open-wc) recommendation.

## Usage

```js
// doka-baseline.js:

import { DokaBaseline } from './src/DokaBaseline.js';

window.customElements.define('doka-baseline', DokaBaseline);
```

```html
<script type="module">
    import './doka-baseline.js';
</script>
```

There are two ways to provide the feature data.

1. Fetch data by feature id

Set the group-id attribute to a feature id from the [web-features](https://github.com/web-platform-dx/web-features) dataset.
The component fetches the actual support data from the [webstatus.dev API](https://api.webstatus.dev/) and displays it, including a loading state while the request is in flight and a "no data" state if the request fails.

```html
<doka-baseline groupId="text-wrap"></doka-baseline>
```

Optional display flags:

- showName — render the feature name;
- showFeatLink — add a link to the feature page in the web-features explorer;
- showSpecLinks — add links to the specification (only with the API mode).

```html
<doka-baseline
    groupId="text-wrap"
    showName="true"
    showFeatLink="true"
    showSpecLinks="true"
></doka-baseline>
```

2. Pass the data via attributes

If you do not want the component to make network requests (for example, on a statically generated page), pass the data yourself:

- `statusInfo` — the baseline status: `limited`, `newly` or `widely`;
- `dateInfo` — the date the feature reached that status (ISO format, YYYY-MM-DD);
- `versionsInfo` — a JSON object mapping browser names (chrome, edge, firefox, safari) to the versions that first supported the feature.

```html
<doka-baseline
    statusInfo="widely"
    dateInfo="2023-06-01"
    versionsInfo='{"chrome":"114","edge":"114","firefox":"115","safari":"16"}'
>
</doka-baseline>
```

## Local Demo with `web-dev-server`

```bash
npm start
```

To run a local development server that serves the basic demo located in `demo/index.html` and `demo/tests.html`

## Linting and formatting

To scan the project for linting and formatting errors, run

```bash
npm run lint
```

To automatically fix linting and formatting errors, run

```bash
npm run format
```

## Testing with Web Test Runner

To execute a single test run:

```bash
npm run test
```

To run the tests in interactive watch mode run:

```bash
npm run test:watch
```

## Building

To execute building:

```bash
npm run build
```

## License

This project is licensed under the MIT License.
See [LICENSE](./LICENSE) for details.

Some portions of the code are derived from
[baseline-status](https://github.com/web-platform-dx/baseline-status).
Copyright [baseline-status contributors](https://github.com/web-platform-dx/baseline-status/graphs/contributors).
Licensed under the [Apache License 2.0](./LICENSE-APACHE).
See the [NOTICE](./NOTICE) file for attribution.
