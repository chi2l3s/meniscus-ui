# Meniscus Motion Lab

Start the site with `npm run dev` and open [Motion Lab](http://127.0.0.1:4173/motion/index.html).
The lab uses native ES modules. Vite copies the entire public/motion directory to dist.
Copy that directory together when using the elements in another project. Import only
the element modules you need, or load the entry point once.

```html
<script type="module" src="/motion/index.js"></script>
<mn-button>Continue</mn-button>
<mn-switch checked label="Notifications"></mn-switch>
<mn-alert>
  <span slot="trigger">Show alert</span>
  <span slot="title">Save changes?</span>
  You can edit the draft later.
  <span slot="confirm">Save</span>
</mn-alert>
<mn-sheet><span slot="title">Details</span>Sheet content</mn-sheet>
<mn-menu items="Copy,Share,Save">Actions</mn-menu>
<mn-slider value="35" label="Volume"></mn-slider>
<mn-segments items="Day,Week,Month" selected="1" label="Period"></mn-segments>
```

- Button emits native click. Set disabled, prominent or size="small" or "medium".
- Switch exposes checked. Slider takes value from 0 to 100 and emits input while tracking. Segments uses a zero-based selected index. Each emits change with the committed value in event.detail.
- Menu emits select with the label. Provide comma-separated labels at mount for Menu and Segments.
- Alert and Sheet emit result with cancel, confirm or done. Call open() or close() to retarget an overlay. Alert accepts text slots for cancel and confirm. Keep interactive content out of the alert body.
- Style exposed parts such as ::part(button), ::part(panel), ::part(thumb) and ::part(track). Set --glass-clarity on a parent and override --spring-release-duration (seconds) or --spring-release-bounce as unitless numbers.
- The React registry and mn-* demos use the same TypeScript engine and tokens in src/lib. Run `npm run registry:build` after editing motion-spring.ts or motion-tokens.ts to regenerate the lab modules and shadcn JSON. Existing consumers must update their local copies.

## Verification

Run `node --test tests/spring.test.js`. For end-to-end testing, install playwright-core and its matching Chromium, Firefox and WebKit browsers in a test workspace. Set PLAYWRIGHT_MODULE to the file URL of playwright-core/index.mjs when installed externally. With the dev site running, use `node tests/motion.browser.mjs`. Set CHROME_CHANNEL to chrome to test installed Chrome.

Run `node tests/react.browser.mjs` to check catalog previews and React interactions. BROWSERS accepts a space-separated engine list. The local shadcn registry uses /r/{name}.json.

Regenerate [model curves](../public/motion/curves.svg) with `node tests/motion-report.mjs`.
The unit step starts at zero velocity. Real releases inherit velocity and can differ.
The live chart normalizes each target change to the distance remaining at that instant.
T90 uses the first sample at 90%. Overshoot is measured relative to travel.
Oscillations count excursions above the target with a 0.001 dead band.
Settling uses the last exit from the 2% band. Compare a complete movement at rest.

Load one UTF-8 CSV per gesture in the corresponding lab view. Use increasing milliseconds
and a measured coordinate, scale or opacity in the second column. The first and last
values must differ. The browser normalizes both directions and checks T90, overshoot
and oscillations independently against 15% relative tolerance. A zero reference
requires zero. The automated test feeds synthetic data only.

Pending verification requires iOS 27 recordings plus real iPhone Safari and midrange
Android frame profiles. Record first-use and warmed interactions separately, with the
demo trace disabled for performance measurement. A Windows WebKit run does not
establish Safari device performance. SVG displacement is enabled on Chromium.
Other engines use blur and saturation.
