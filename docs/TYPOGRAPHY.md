# NagrikSetu typography

## Source of truth

Use the responsive roles in [typography.css](../frontend/src/styles/typography.css), imported after Tailwind in [index.css](../frontend/src/styles/index.css). React uses Tailwind's CSS-first theme through the Vite plugin. The project has no shadcn component registry or separate shadcn font defaults. Plain headings, labels and native controls inherit the base rules. Tailwind's `text-action` is for button-like links. Use `text-sm` for secondary information.

The previous six stylesheets declared 20 numeric weights and 51 distinct explicit font-size values. An early Noto/system stack was superseded by DM Sans on the body and by component font shorthands. At 1440 CSS pixels, DevTools measured the home title at 70.56 px, weight 790 and −3.88 px tracking. The sign-in title was 67.2 px at weight 400. Both used tight spacing. These local overrides, hard heading breaks, tiny labels, unnecessary title case and forced uppercase have been removed. Official names, abbreviations and status codes retain their spelling.

| Role | Desktop size | Up to 640 px | Weight |
| --- | ---: | ---: | ---: |
| Wordmark | 26 | 20, then 18 or 16 on small phones | 700 |
| Homepage title | 36 | 30 | 600 |
| Page title | 30 | 28 | 600 |
| Section heading | 24 | 22 | 600 |
| Subheading | 20 | 18 | 600 |
| Body and inputs | 16 | 16 | 400 |
| Field labels | 16 | 16 | 500 |
| Navigation | 15 | 14–15 | 500 |
| Buttons | 15 | 15 | 600 |
| Table cells and supporting text | 14–15 | 14–15 | 400 |

Sizes are specified in rem. At the default browser setting, 1 rem is 16 CSS pixels. Body leading is 1.6 in English and 1.7 in Hindi and Marathi. The Devanagari face covers the Indic ranges and the rupee sign. Latin characters in mixed-script names use Open Sans in the web interface. On narrow phones the wordmark remains visible and the decorative logo image is hidden to keep the language selector clear. Compact footer headings, guide panel headings, numeric indicators and the decorative FAQ plus use sizes suited to their roles.

## Local fonts and permissions

The two web fonts are unmodified variable WOFF2 subsets. The browser uses weights 400, 500, 600 and 700. No external font requests or client-side package installs are required. PDF generation uses static TrueType faces because ReportLab accepts that format. The standalone HTML report embeds the same faces. Report content and eligibility rules are unchanged.

| Family | Verified distribution | Licence |
| --- | --- | --- |
| Open Sans for the earlier portal design | [Fontsource 6.0.2](https://www.npmjs.com/package/@fontsource-variable/open-sans/v/6.0.2), Latin | [OFL 1.1](../frontend/public/pages-assets/font-licenses/open-sans.txt) |
| [Noto Sans Devanagari](https://fonts.google.com/noto/specimen/Noto+Sans+Devanagari) | [Fontsource 6.0.1](https://www.npmjs.com/package/@fontsource-variable/noto-sans-devanagari/v/6.0.1), Devanagari | [OFL 1.1](../frontend/public/pages-assets/font-licenses/noto-sans-devanagari.txt) |
| Public Sans for reports | [Expo Google Fonts 0.4.2](https://www.npmjs.com/package/@expo-google-fonts/public-sans/v/0.4.2), regular and semibold | [OFL 1.1](../backend/app/report_fonts/LICENSE_FONT) |

Preserve the licences with the corresponding assets and include the report files in the browser API bundle. The local Pages build needs the preview server running. Availability of the fonts without the internet does not imply support for opening the entire service for the first time without a server.

## NIC template review

The current web interface uses Helvetica Neue, Helvetica or Arial for Latin text and self-hosted Noto Sans Devanagari for Devanagari. Open Sans was used in the earlier NIC-inspired pass. Reports retain their embedded Public Sans faces. The [NIC template gallery](https://www.uxdt.nic.in/documents/webpage-templates/) pairs home and inner layouts. Template 8 informed the navy navigation, blue links and amber selection indicator. Catalogue results use aligned rows, breadcrumbs and restrained section headings.

## Earlier reference review

The browser inspection used [DigiLocker](https://www.digilocker.gov.in/) for a search-led hierarchy and 16 px explanatory text, [UMANG](https://web.umang.gov.in/landing/) for a 34 px service heading, [Aaple Sarkar](https://aaplesarkar.mahaonline.gov.in/en) for compact navigation and language access, [GOV.UK](https://www.gov.uk/) for clear distinctions between actions and headings, and the [US Web Design System](https://designsystem.digital.gov/components/typography/) for type roles and Public Sans. These portals vary in size and weight. The common principle used here is consistent treatment of repeated tasks. The [myScheme questionnaire](https://www.myscheme.gov.in/find-scheme) was available through indexed page content. Its live endpoint returned HTTP 403 during testing, so no computed styles are attributed to it.

## Earlier verification

The final Chromium run covered 16 page or language states at 360, 768, 1280 and 1440 CSS pixels. It also checked six states at 320 and 720. There was no page-level horizontal overflow or wordmark overlap. Wide tables retain a dedicated scrollable region. Chrome DevTools Protocol inspected actual glyph fonts, computed weights, letter spacing and line heights. Font requests remained local.

Two visual refinements addressed the phone header, truncated search text, photo caption clearance, crowded small-screen scheme counts and the vertical rhythm of results. The first automated scan found low contrast on two sets of table headers and a skipped heading level in the standalone conflict view. A repeat of the ten selected axe-core rules across 15 views found no violations. The keyboard skip link and printed sample checklist were also checked. These results cover the tested states in Chromium and do not constitute a full accessibility or government compliance audit.

