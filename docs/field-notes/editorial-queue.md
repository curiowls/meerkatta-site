# MeerKatta editorial queue

Editable working queue. Read this file again before each draft; the owner's edits take precedence. Do not publish, commit, push, or add drafts to the sitemap without approval.

Cadence update (November 26, 2026 — owner agreed): shift from daily poetic field notes (Nov 14–26 queue now complete) to **1–2 search-led acquisition, decision, or comparison pieces per week** paired with distribution and iterative upgrades of existing pages. Keep MeerKatta's calm, honest founder voice inside every piece, while aligning URL slugs, `<title>` tags, meta descriptions, and headings with real user search intent and providing concrete proof (pricing, setup steps, real screenshots, comparison tables, or verified test outputs). Occasional founder reflections can still ship (1–2/month) for brand warmth, without carrying search acquisition.

Immediate priority queue (Weeks 2–3):
1. **Codex / Claude Code CLI cleanup guide** (`/journal/dictation-cleanup-with-claude-code-and-codex-cli/` — approved and published November 26, 2026; verified against `TranscriptPolisher.swift`, `ClaudeCLIConfiguration.swift`, `CodexCLIRunner.swift`, `CLIAuthentication.swift`, `VoicePipelineConfig.swift`, `ProvidersView.swift`, and product-dev accuracy review on Claude/Codex guardrails, full cleanup context payload, and session-file persistence vs. warm process reuse).
2. **BYOK AI dictation decision guide** (`/journal/dictation-with-your-own-api-key/` — approved and published November 26, 2026 from `docs/field-notes/drafts/choose-what-you-manage.html` with real Mac Providers & Keys screenshot, Claude Code / Codex CLI cleanup, built-in offline transcription options, cost comparison table, privacy boundaries, and FAQ).
3. **Apple Watch voice notes acquisition page** (`/use-cases/voice-notes-apple-watch/` — approved and published November 26, 2026 with four real `en-US` Watch screens, Watch face complication screenshot, matching iPhone Library handoff, Voice Memos comparison, FAQ, and Watch option in `#workflow-finder`).
4. **iPhone & iPad voice typing + Lock Screen page** (`/use-cases/voice-typing-iphone-ipad/` — approved and published November 28, 2026 with four real `en-US` iPad keyboard, iPhone Lock Screen Live Activity, iPhone Capture, and iPad Library screenshots, verified against `KeyboardViewController.swift`, `KeyboardCapturePanel.swift`, `KeyboardAudioKeepAlive.swift`, `CaptureWidget.swift`, `RecordingLiveActivity.swift`, and `MeerKattaiOSApp.swift`, plus reusable floating `[data-page-nav]` pattern in `style.css` and `main.js`).
5. **Upgraded AI Dictation for Mac page** (`/use-cases/ai-dictation-for-mac/` — approved and published November 29, 2026 with interactive `fn`-key motion demo, reusable floating `[data-page-nav]`, focus-based routing & safe clipboard fallback, real Mac `Providers & Keys` screenshot, offline Apple Speech / Whisper + CLI cleanup + BYOK breakdown, fair macOS Dictation comparison, 5 FAQs, and connected Mac `#workflow-finder` routes).
6. **Apple Dictation vs. AI dictation comparison** (`/journal/built-in-dictation-or-ai-dictation/` — gated on the 3 side-by-side Mac tests in `docs/seo/apple-dictation-comparison-draft.md`).

Ongoing research: look for relevant recent X, Reddit, and Search Console questions and add 0–3 verified candidates below. Quality over quota; cite source URLs and dates, distinguish anecdotes from evidence of demand, and disclose access limits. Do not post or engage externally without approval.

## Editorial rules

- Read `docs/field-notes/template.md` before every draft. Preserve founder reflection, selective analogies, and current-versus-future boundaries; add scannable headings, short lead phrases, and purposeful visual/evidence modules. Do not turn notes into attribute lists.

- For future notes, seek credible references where they genuinely support the topic or a passage: primary research or original writing by a respected, relevant expert. Read and link the source; distinguish findings, opinion, and our interpretation. No forced citations or implied product validation. See the template reference guideline.
- Aim for 300-500 words excluding references and one useful observation, practice, or product decision. No daily filler for SEO.
- Scan-first priority: communicate value through headings, relevant product visuals and concise examples. Body text must add useful depth rather than repeat what is already clear. Do not write to fill a word count. See the template's November 23 owner priority.
- Review existing journal pages and previous drafts before writing. Revisit a subject only with a concrete new situation or question.
- Use the founder's calm, direct, curious voice. Do not invent personal anecdotes, customer quotes, usage results, or performance evidence.
- MeerKatta cleans and structures what people say; it does not execute instructions or invent their reply. Label illustrative outputs; measured comparisons need real tests.
- Verify current app behavior before describing settings, platform parity, offline support, key providers, privacy, pricing, or shortcuts. Ask here when unclear.
- Reuse approved artwork or real product visuals. Propose new graphics before generating. Include helpful alt text and stable responsive dimensions.
- Product connection: always look for an appropriate concrete feature visual that demonstrates how our design reflects the article's understanding of the reader's situation. Reuse homepage reconstructions where suitable, adapt example text, and label them honestly. Avoid decorative or forced product mentions; see the template's November 23 principle.
- Keep English first for these journal drafts; do not imply untranslated notes are localized.
- Record draft path and status below. Drafted is not published. Preserve owner edits and unrelated repository work.

## Existing coverage to avoid repeating

- `/journal/catch-an-unfinished-thought/`: capture the reason, tolerate roughness, give the thought a return point.
- `/journal/return-to-what-you-capture/`: attach review to an existing cue; use, connect, keep, or let go.
- `/journal/speak-a-useful-first-draft/`: outcome, context, constraint, next step; review before sending.
- `/journal/when-thought-needs-more-than-text/`: future audio/video refinement, explicitly not current capability.

## November 14: Why a meerkat?

Status: published November 14, 2026. Commit `e248fb7`; Hostinger deployment marker verified, live article and all four article assets returned HTTP 200. Canonical page: `journal/why-a-meerkat/index.html`. Review draft: `docs/field-notes/drafts/why-a-meerkat.html`.
- An attentive companion rather than a microphone as the product's personality.
- Sentry posture as a metaphor for readiness, not always-on recording.
- Short calls as a light connection to speaking before a thought is polished.
- Friendly, lightweight presence; catching and returning to thoughts as the larger direction.
- Visual: existing curious furry mascot. Optional future graphic: same character noticing, catching, and returning to one small thought; no new artwork yet.
- Source for animal behavior: https://animals.sandiegozoo.org/animals/meerkat
- Omitted unsupported or distracting analogies: eye patches as AI noise filtering; burrows as storage vaults; survival as productivity.

## November 15: Capture ideas before they disappear

Status: drafted for review November 15, 2026. Path: `docs/field-notes/drafts/before-the-next-thing.html`. Working title: "Before the next thing takes over." Not published.
- Review checks: desktop 1440px and mobile 390px screenshots inspected; no horizontal overflow, mascot loaded, local stylesheet and article links returned HTTP 200, and `noindex, nofollow` confirmed. Download/App Store destinations match the current homepage; no download or purchase performed. Capture wording checked against `welcome/index.html`. No new graphic required.
- Angle: the ten seconds between noticing something and switching tasks, not another general case for capturing ideas.
- Preserve one surprising connection, not just a topic label. Example: why a detail in a queue made you rethink onboarding (illustrative, not a founder anecdote).
- Offer a single-sentence capture experiment; allow abandoning ideas later.
- Link to the existing unfinished-thought note rather than repeating its three prompts.
- Visual: one concrete observation beside a vague topic label.

## November 16: Quick voice notes while doing something else

Status: drafted for review November 16, 2026. Path: `docs/field-notes/drafts/stay-with-the-day.html`. Working title: "Keep the thought. Stay with the day." Not published.
- Review checks: desktop 1440px and mobile 390px screenshots inspected; no horizontal overflow, existing mascot loaded, local article links and stylesheets returned HTTP 200, and `noindex, nofollow` confirmed. Capture steps checked against `welcome/index.html`; trial wording and download destinations match `i18n/home/en.json` and `world/home.html`. No new art, download, or purchase.
- Angle: hold your place in the activity, not become better at multitasking.
- Safe moments: pause while cooking or stop during a walk; avoid driving and unsafe hands-free claims.
- Capture only enough context to return later; don't demand a complete note.
- Visual: a short capture between two moments of an ordinary task.

## November 17: Turn rambling speech into a clear note

Status: approved for publication November 17, 2026. Canonical page: `journal/a-correction-is-part-of-the-thought/index.html`. Review draft: `docs/field-notes/drafts/a-correction-is-part-of-the-thought.html`. Title: "A correction is part of the thought." Publication prepared; live deployment verification pending.
- Review checks: desktop 1440px and mobile 390px screenshots inspected; no horizontal overflow, mascot loaded, local links/stylesheets returned HTTP 200, and `noindex, nofollow` confirmed. Meaning/certainty guidance checked in product repo `supabase/functions/managed-ai/index.ts:489`; this verifies source intent, not provider output or deployment. Before/after is explicitly an editorial illustration. Existing artwork reused.
- Angle: a mid-sentence correction is thinking, not a failure to dictate well.
- Show one short illustrative before/after that removes repetition and groups related points without adding facts.
- Keep meaningful uncertainty and changes of mind; review names and numbers.
- Different from the existing first-draft note: show editing boundaries, not a four-part speaking formula.

## November 18: Clean notes that still sound like you

Status: approved for publication November 18, 2026, including supplemental polish-level note. Canonical page: `journal/keep-the-words-you-would-use/index.html`. Review draft: `docs/field-notes/drafts/keep-the-words-you-would-use.html`. Title: "Keep the words you would actually use." Live verification pending.
- Polish labels checked in macOS and iOS English UICopy.strings: Light, Balanced, Heavy. Used the app label Balanced rather than the conversational Moderate. No claim that heavier polish is more professional.
- Review checks: desktop 1440px and mobile 390px screenshots inspected; no horizontal overflow or page errors; approved Personal Voice artwork loaded, local links/stylesheets returned HTTP 200, and `noindex, nofollow` confirmed. Download destinations and trial wording match current homepage sources. No new artwork, download, or purchase.
- Product evidence: website `use-cases/custom-vocabulary/index.html`; product `swift-app/MeerKatta/Views/Settings/VoiceSettingsView.swift` (separate voice and vocabulary controls), `Personalization/Personalization.swift`, and `Processing/MacOSEditorialPrompt.swift:73` (voice-profile context). This checks source behavior, not a new shipped-build test or output guarantee. The example is explicitly illustrative.
- Reference: Paul Graham, "Write Like You Talk," October 2015, https://paulgraham.com/talk.html. Original essay read November 18; short attributed quote supports a review practice, not a research or product-performance claim. Different from November 17: familiar expression and supplied preferences rather than self-correction or certainty.
- Angle: what should survive cleanup? A characteristic phrase, a hedge that matters, a preferred product name.
- Explain vocabulary versus tone instructions with a modest example; verify current controls.
- Avoid implying automatic learning of personality if not shipped.
- Visual: annotate what stayed, not only what was removed.

## November 19: Continue an unfinished thought

Status: approved for publication November 19, 2026, including the sequential example and CaptureAtAGlance artwork. Publication path: `journal/leave-yourself-a-question/index.html`. Title: "Leave yourself a question." Integrated into journal, sitemap, and production build; deployment verification pending.
- Product evidence: Mac `Views/LibraryView.swift:370` posts the selected capture ID; `MeerKattaApp.swift:1889` resolves that capture and calls `startAppending(to:)`. Source verification only, not a new installed-build test. No cross-platform continuation claim or automatic question generation.
- Reference: Leroy and Glomb (2018), https://pubsonline.informs.org/doi/10.1287/orsc.2017.1184. Read the publisher abstract November 19. Findings concern attention/performance on interrupting tasks under anticipated resumption pressure, not measured voice-note retrieval. The suggested question is explicitly our adaptation.
- Existing curious mascot reused; no new artwork. Example is labeled illustrative and not app output. Review checks: desktop 1440px and mobile 390px screenshots inspected; 320px also checked for overflow. No horizontal overflow or page errors, mascot loaded, local links/stylesheets returned HTTP 200, and `noindex, nofollow` confirmed. Opening section spacing scoped to this draft; no shared styles changed.
- Angle: leave a useful unfinished question at the end, so tomorrow has a starting point.
- Contrast a dead-end title with an open question and the context behind it.
- Distinguish a manual practice from any app continuation feature; verify current behavior.
- Existing return note covers review timing; this one covers the content that makes returning easier.

## November 20: Voice capture from the iPhone Lock Screen

Status: drafted for review November 20, 2026. Path: `docs/field-notes/drafts/put-capture-within-reach.html`. Working title: "Put capture where you can find it." Not published.
- Owner context: the opening reflects the owner's October 13 discussion here about people not knowing how to configure Lock Screen widgets; no invented user quote or prevalence claim.
- Product evidence: `ios-app/MeerKattaiOS/LiveActivity/CaptureWidget.swift` declares circular/rectangular Lock Screen families and routes to `action/capture-drawer`; `App/MeerKattaiOSApp.swift` handles that route. Website `welcome/index.html` and `i18n/home/en.json` corroborate setup, microphone access and capture/review flow. Source checks, not a new device test; no promise to bypass authentication.
- Reference: Apple Support https://support.apple.com/en-us/118610, read November 20. Setup instructions, not research on habit formation. Existing CaptureAtAGlance artwork is explicitly labeled as Live Activity/Dynamic Island illustration, not the widget picker. No new graphics.
- Validation: desktop 1440px and mobile 390px screenshots inspected; 320px overflow check also passed. No page errors or horizontal overflow; artwork decoded, local stylesheets and links returned HTTP 200, and `noindex, nofollow` confirmed. Existing artwork reused unchanged, no new graphics. Draft only; nothing published or pushed.
- Angle: the shortcut is useful only if people know they can put it there.
- Show current long-press Lock Screen, Customize, widget area, MeerKatta/widget choice; verify current iOS flow and permissions.
- Explain when to use it and what happens after a capture, not just installation steps.
- Reuse the reconstructed tutorial where accurate; link to getting started.

## November 21: Apple Watch voice notes

Status: drafted for review; not published.
Draft: `docs/field-notes/drafts/keep-the-detail.html`.
Title: Keep the detail. Leave the rest for later.
Validation: local Playwright checks at 1440, 390 and 320px found no horizontal overflow or page errors; local article links returned HTTP 200 and noindex/nofollow is present. Desktop/mobile screenshots reviewed. Actual Watch artwork remains pending, so image validation is not complete.
Product check: WatchRecorder/WatchTransfer and PhoneBridge/WatchProcessing source confirm local recording, paired-phone transfer and phone-side processing; no new physical-device or live-provider test performed. Do not claim instant sync or standalone AI processing.
Visual pending: need a current actual Watch capture screenshot. The earlier owner-supplied temporary image is no longer on disk; no exported Watch screenshot was found in the repos. Proposed placement: directly below "Give the Watch one small job", with a caption identifying record/stop. No invented UI or new graphic generated. Keep this as a publication review item.
- Angle: a thought worth keeping when reaching for a phone would interrupt the moment.
- One short, safe use case and a clear later-return step.
- Verify launch control, capture, sync, phone requirements, and offline limits before claiming any.
- Visual: actual Watch capture UI; no invented screen or unsupported standalone claim.

## November 22: Mac dictation with a hotkey

Status: published November 23, 2026 in `9589c04`, pushed to main; live article HTTP 200 and matching deployment marker verified. Canonical path: `journal/the-reply-already-has-a-place/index.html`. Review draft: `docs/field-notes/drafts/the-reply-already-has-a-place.html`. Title: "The reply already has a place."
- Validation: Playwright at 1440, 390 and 320px found no overflow or page errors; artwork decoded at 2100px natural width, local links/stylesheets returned HTTP 200, and noindex/nofollow is present. Desktop and mobile screenshots reviewed. No live dictation output test, download or purchase performed.
- Product evidence: `swift-app/MeerKatta/MeerKattaApp.swift` dictationKeyDown/dictationKeyUp confirms focus-based routing, hold to record and release to process. Existing Mac guide corroborates insertion. Source checks only, not a live dictation test or universal compatibility claim.
- Visual: approved KeyboardDiscovery artwork reused from `/assets/field-notes/keyboard-discovery.webp`, full composition and explicit illustration caption. Sequential email example is labeled illustrative, not measured output. No new artwork.
- November 23 owner revision: added homepage-style hotkey guide, insertion widget and email field. Example now marks "um" and an explicitly configured empty habit ("basically") removed, with Ohlalarm as supplied vocabulary. Verified source in `Processing/MacOSEditorialPrompt.swift`: removal is conditional on empty habit, with meaning/keep terms taking priority; vocabulary is contextual, not blind replacement. No provider test claimed. Removed the redundant artwork caption; kept the approved short illustrative disclosure.
- Angle: remove the detour between a reply in your head and the cursor already waiting for it.
- Show cursor, configured hotkey, speech, release/result only after verifying mode behavior.
- A small email example demonstrating cleanup, not command following.
- Link to the durable Mac dictation page; no untested speed or accuracy comparison.

## November 23: Speak directly into the app you're using

Status: published November 23, 2026 in `9589c04`, pushed to main; live article HTTP 200 and matching deployment marker verified. Canonical path: `journal/not-every-thought-belongs-in-the-reply/index.html`. Review draft: `docs/field-notes/drafts/this-thought-or-the-next.html`. Title: "Not every thought belongs in the reply."
- Owner approved the revised UI examples and concise disclosure: "Illustrative examples, not recorded app output." Publication includes journal listing, sitemap and build inputs. Build and all 46 unit tests passed; built pages checked at desktop/mobile sizes. Other drafts and unrelated changes remain outside the publication commit.
- Validation: Playwright checks at 1440, 390 and 320px passed with no overflow or page errors; image decoded, local links/stylesheets returned HTTP 200, and noindex/nofollow confirmed. Desktop/mobile screenshots inspected. No download, purchase or live dictation test performed.
- Source check: current Mac `MeerKattaApp.swift` dictationKeyDown/dictationKeyUp routes by editable focus (or capture-widget focus), not spoken intent; release stops and processes. Website welcome guide corroborates review/save. Source inspection, not installed-build or provider testing; no universal app compatibility claim.
- Visual revised at owner request: homepage Mac insertion widget/field and capture panel adapted as static, scoped HTML reconstructions with this article's example text. Removed the generic keyboard artwork. Two parallel destinations, explicitly not measured output or working controls; no homepage files changed.
- Angle: decide whether the thought belongs here or needs its own note.
- Contrast an email reply at the cursor with a separate idea caught during the reply.
- Explain injection versus capture using verified app behavior; avoid universal compatibility promises.
- Visual: two destinations for the same starting action, not a long feature list.

## November 24: Dictate clearer messages and AI prompts

Status: drafted for review November 24, 2026. Path: `docs/field-notes/drafts/say-what-should-stay.html`. Working title: "Say what should stay." Not published.
- Validation: desktop 1440px and mobile 390px screenshots inspected; 320px overflow check also passed. Existing widget image loaded; local stylesheets, artwork and linked pages returned HTTP 200; `noindex, nofollow` confirmed. Existing analytics consent appears on first visit. No new artwork or shared styles changed.
- Product evidence: Mac `MeerKattaApp.swift:2899-2948` routes editable focus to injection and stops/processes on hotkey release. Source inspection only, not a new installed-build or provider-output test. The example uses the homepage insertion-widget pattern and existing widget artwork. It does not claim to execute instructions or infer absent constraints.
- Scope: the agreed constraint topic only. The separately discussed developer/CLI-subscription article remains separate and awaits product clarification; no billing or subscription claims added here. Existing first-draft and November 22/23 pages reviewed to avoid repeating their structure or destination guidance. No forced research citation for this practical writing suggestion.
- Angle: say the constraint you would otherwise leave implicit.
- One ordinary message and one coding-agent prompt; preserve actual spoken intent without executing it.
- Review commitments and constraints before sending; no invented output presented as a test.
- Existing first-draft note covers structure; focus here on a specific missing detail and why it changes the result.

## November 25: Voice notes you can scan instead of replay

Status: parked by owner November 25, 2026. Path: `docs/field-notes/drafts/find-the-detail.html`. Working title: "Find the detail, not the recording." Not approved for publication. Do not resume automatically.
- Owner correction: the example does not reflect the current function. Source inspection below did not validate the demonstrated end-to-end experience. Revisit only after clarifying the mismatch and, if warranted, implementing and verifying the product feature first. The reference does not establish demand for this feature.
- Validation: desktop 1440px and mobile 390px screenshots inspected; 320px overflow check passed. Existing widget artwork loaded, local stylesheets and linked pages returned HTTP 200, no browser console errors, and `noindex, nofollow` confirmed. No new artwork or shared styles changed.
- Product evidence: Mac `LibraryView.swift:59-85` filters titles, dictation text, raw transcripts and suggested captions by text match. Source inspection only, not a new installed-build test; no semantic question-answering or cross-platform search parity claim. The saved-capture visual uses existing artwork and clearly labeled illustrative text, not recorded app output.
- Reference: Jakob Nielsen, "How Users Read on the Web" (September 30, 1997), https://www.nngroup.com/articles/how-users-read-on-the-web/ . The draft distinguishes web-reading research from our application to readable saved notes; no voice-note retrieval performance claim. Reviewed existing notes and recent drafts to keep this about retrieval rather than capturing or resuming an unfinished idea.
- Angle: finding the one detail you need without listening to the whole moment again.
- Show readable text, a useful title, and a recognizable detail; verify any search or organization feature mentioned.
- Audio can retain nuance; text is useful for scanning, not a universal replacement.
- Visual: short readable note, not a fabricated transcript benchmark.

## November 26: Bring your own AI key for voice notes

Status: drafted for review November 26, 2026. Path: `docs/field-notes/drafts/choose-what-you-manage.html`. Working title: "Choose what you want to manage." Not published.
- Validation: desktop 1440px and mobile 390px screenshots inspected; 320px overflow check passed. Existing widget artwork loaded, local stylesheets and article links returned HTTP 200, no browser console errors, and `noindex, nofollow` confirmed. No shared styles or new artwork.
- Product evidence: current `pricing/index.html` and `i18n/home/en.json` distinguish managed subscription from own supported API key. Mac `Views/Settings/ProvidersView.swift:24-42` separates transcription and polishing settings; provider tiles and connection tests corroborate configurable supported services. Source check, not a fresh installed-build or paid-provider test. No provider list, exact usage price, unlimited allowance, cross-platform settings parity or offline/private-cloud guarantee.
- Scope: scheduled API-key choice topic only; the owner-requested Codex/Claude CLI article remains separate. This draft uses a labeled process diagram, not invented settings UI or measured app output. No external research reference forced into a practical plan-choice note. Existing November 18/24/25 drafts reviewed to avoid repeating voice preference, prompt constraints or the parked retrieval claim.
- Angle: who benefits from choosing their AI service, and who would rather not manage keys?
- Explain app license versus provider usage costs in plain terms; verify current providers and plan limits.
- A personal API key is not the same as offline processing or a blanket privacy guarantee.
- Contrast BYOK and managed convenience without treating either as the superior choice for everyone.
- Visual: simple app -> chosen service -> text flow, with no credentials shown.

## Owner-requested additional topic: CLI cleanup for coding-tool users

Status: approved and published November 26, 2026. Canonical page: `journal/dictation-cleanup-with-claude-code-and-codex-cli/index.html`. Product clarification received November 25, 2026; product-dev technical accuracy review applied November 26, 2026.
- Audience: developers and people working with coding agents, including the founder's own daily workflow.
- Entry point: why add separate API costs for dictation cleanup when you already have an eligible coding-tool subscription?
- Owner-confirmed behavior: MeerKatta + Your AI (BYOK) license enables both Codex and Claude Code CLI cleanup; MeerKatta automatically detects installed CLIs.
- Distinguish installed CLI detection from authenticated, eligible subscription access. Verify provider billing and usage limits before publication; do not promise unlimited/free use or support for every subscription tier.
- Separate speech recognition from the AI cleanup step. Do not claim MeerKatta is the only tool with this option without a substantiated comparison.
- Recover and recheck original social sources before citing them. The November 24 research log overlaps this direction but is not a complete record of the earlier dedicated research.

## Research backlog (not yet approved)

For each candidate record: date found, source link and discussion date, observed question or tension, target reader, proposed angle, 2-3 talking points, overlap with previous notes, and status. Do not label a discussion trending or popular without supporting evidence.

Research log, November 27: added zero candidates. Recent X/Reddit searches returned mostly secondary product coverage and previously recorded discussions. A November 20 search result about voice input during study blocks could not be opened (https://www.reddit.com/r/medschool/comments/1y11npi/anyone_using_voice_tools_to_cut_down_typing/); no snippet-only candidate or demand inference added. No verified fresh firsthand X discussion found, and no platform engagement. Respected the November 26 owner cadence update: no daily draft or duplicate CLI article. The iPhone/iPad page awaits owner review; the comparison remains gated on the three actual side-by-side tests in `docs/seo/apple-dictation-comparison-draft.md`. Updated the daily automation to research and prepare only approved, ready work within the 1-2 pieces/week cadence. No publication, commit, push or sitemap change.

Research log, November 26: added zero candidates. Two targeted X/Reddit searches surfaced mainly product documentation, secondary coverage and older results, not a verified distinct recent firsthand topic. Reopened the owner's previously supplied https://www.reddit.com/r/ClaudeCode/comments/1xfibhc/goodbye_wisprflow/ ; it belongs to the already agreed CLI article, not a new candidate. Page displays "1mo ago"; no exact posting date asserted. No new demand claim or platform engagement. Drafted only the final scheduled November 26 API-key topic; no publication, commit, push or sitemap change. Scheduled topics are now drafted or parked; the separately owner-requested CLI article remains undrafted, and R01-R03 still require approval before drafting.

Research log, November 25: added zero candidates. Two focused X/Reddit search passes returned mostly older or promotional discussions and secondary launch coverage. Opened https://www.reddit.com/r/productivity/comments/1w7uwvj/app_for_notes_but_be_able_to_search_in_the_future/ : one author wants searchable work notes to revisit vague instructions. This overlaps today's agreed retrieval topic, rather than supplying a distinct candidate. Search metadata reported October 15, 2026 while the opened page said "3mo ago"; exact date unverified. No distinct verified recent firsthand X discussion found; limited search visibility is not evidence of absent demand. No engagement or popularity claims. Drafted only November 25; no publication, commit, push or sitemap change.

Research log, November 24: added zero candidates. Two targeted X/Reddit search passes surfaced mostly secondary launch coverage or coding-voice discussions overlapping the owner's separate CLI article and R03. Opened https://www.reddit.com/r/ClaudeCode/comments/1xpcql7/how_can_i_control_claude_code_completely_hands/ : one person wants always-listening dictation and automatic submission; a reply advises retaining permission prompts. Individual accounts, not verified tool behavior or broad demand. Search metadata reports November 6 while the opened page says "4h ago"; exact date unverified. No distinct verified first-party X source found. No engagement. Drafted the November 24 agreed topic only; no publication, commit, push or sitemap change.

### Candidate R01: Speak for yourself; choose the format for the reader

- Found: November 14, 2026. Status: proposed, not approved or scheduled.
- Source: https://www.reddit.com/r/10thDentist/comments/1xnph7y/people_who_send_23_minute_voice_notes_constantly/
- Discussion date: search result reports November 4, 2026; fetched page displays relative "2d ago." Exact date is unverified because those representations disagree. Do not reuse the relative date as an absolute publication date.
- Observed tension: commenters describe being unable to play voice messages in an open office or needing to replay them for a detail. Others value personal audio for warmth and connection. This is a polarized discussion, not representative research or evidence of market demand.
- Target reader: people who think more easily aloud but send practical updates to colleagues or friends.
- Angle: speaking can be the input without making audio the recipient's obligation. Choose the output for the situation rather than judging voice-note users.
- Talking points: (1) separate ease of composing from ease of receiving; (2) use reviewed text for a logistical detail or work update, while keeping audio when tone and connection matter; (3) retain your own wording and check the requested action before sending. No promise of automatic sending or instruction execution.
- Overlap: November 25 covers scanning your own saved notes; this candidate is about the recipient's context and format choice. November 24 covers message constraints; avoid repeating prompt structure.
- Evidence boundary: no participant quotes, popularity claim, or product endorsement. Verify current product behavior before connecting it to the workflow.

Research log, November 14: added one distinct Reddit candidate; several other results overlapped the agreed capture/revisit topics. X searches yielded no verifiable relevant discussion for this pass; no X candidate added. No engagement or publication. Today's mascot draft was already complete and was not redrafted.

### Candidate R02: When you need to see the sentence before saying the next one

- Found: November 15, 2026. Status: proposed, not approved or scheduled.
- Source: https://www.reddit.com/r/writing/comments/1xfzqab/writing_while_walking/
- Discussion date: search results place comments around November 1-5, 2026; the opened page displays "9h ago." Exact publication date is unverified because these representations disagree.
- Observed tension: some participants distinguish thinking through a scene from writing finished prose. One describes difficulty dictating when their process depends on rereading the previous sentence. These are individual accounts, not evidence of general demand or a comparison of tool performance.
- Target reader: writers who have tried dictation and found it awkward despite finding speech useful for brainstorming.
- Proposed angle: dictation need not replace the part of writing that depends on seeing words. Speak the scene's intent or a difficult transition, then return to the page for sentence-level composition.
- Talking points: (1) separate exploring an idea aloud from composing finished prose; (2) try a short spoken bridge between two written passages rather than a whole chapter; (3) keep typing when rereading is doing useful thinking work. Do not promise increased speed, hands-free safety, or app features not verified.
- Overlap: November 16 concerns keeping your place during another activity; this candidate concerns the writer's dependence on visual feedback, regardless of location. November 17 covers cleanup of corrections, not choosing when dictation fits.
- Evidence boundary: no participant quotes, efficacy claims, or claims that the topic is trending.

Research log, November 15: added one distinct Reddit candidate (R02). Other recent voice-message discussions repeated R01's recipient-format issue, so no duplicate candidates were added. X search did not yield a verifiable relevant first-party discussion; no X candidate added. No engagement. Drafted only the November 15 agreed topic; no publication, commit, push, or sitemap change.

Research log, November 16: added zero candidates. Two search passes for recent X/Reddit discussions about dictation, voice capture, and shared-space use returned mostly older discussions, platform help pages, or second-hand product announcements. No sufficiently verified, fresh, distinct discussion warranted an addition; search visibility into X was limited. No claim that no relevant conversations exist. No platform engagement. Drafted only the next agreed topic (November 16); no publication, commit, push, or sitemap change.

Research log, November 17: added zero candidates. Targeted recent X/Reddit searches for dictation, corrections, rambling speech and voice notes returned mostly off-platform articles or second-hand social mirrors rather than verifiable recent first-party discussions. No broad-demand inference or unverified social candidate added. No engagement. Drafted only the November 17 agreed topic; no publication, commit, push, or sitemap change.

Research log, November 18: added zero candidates. Recent Reddit searches surfaced a November 16 dictation-process account, but the source could not be fetched. A November 1 voice-to-text result had inconsistent relative dates and its fetched page did not corroborate the French-language/translation comments shown in search snippets. X queries mostly returned third-party launch summaries rather than verified first-party discussions. No snippet-only candidate, popularity claim, or engagement. Read Paul Graham's original essay as a reference for today's agreed draft; it is not a new social-demand candidate. Drafted only November 18; no publication, commit, push, or sitemap change.

Research log, November 19: added zero candidates. Two targeted search passes for recent Reddit/X dictation and voice-note discussions produced mainly secondary launch coverage and unrelated results, not a sufficiently verified, distinct first-party discussion. X visibility was limited; this is not evidence that relevant conversations do not exist. No engagement or popularity claims. Read the publisher abstract for the agreed November 19 topic; it is supporting research, not a backlog candidate. Drafted one note only; no publication, commit, push, or sitemap change.

### Candidate R03: A note is not permission to act

- Found: November 20, 2026. Status: proposed, not approved or scheduled.
- Source: https://www.reddit.com/r/ProductivityApps/comments/1y12qp3/voice_tools_that_go_beyond_pure_dictation/
- Discussion date: search result dated November 20, 2026; opened page displayed "2h ago" during this check. Exact posting timestamp not independently verified.
- Observed question: the author asks whether voice-triggered actions are worth keeping alongside clean dictation. One commenter worries about incorrect calendar choices and wants preview/undo; another prefers simple dictation. These are individual accounts, not broad demand, verified tool tests, or evidence of popularity.
- Target reader: people exploring voice tools who want to distinguish composing a thought from authorizing an action.
- Proposed angle: a rough sentence can be useful before it is ready to become a commitment.
- Talking points: (1) capturing an intention is different from sending a message or scheduling an event; (2) names, dates and destinations deserve a review point; (3) describe MeerKatta's capture/cleanup boundary without implying it executes tasks or claiming competitors are unreliable.
- Overlap: November 24 concerns composing clearer messages; this candidate concerns authority and when the speaker is ready to act. Keep it separate from general cleanup advice. No participant quotes or product endorsement.

Research log, November 20: added R03 after opening and reading the first-party Reddit discussion. X search returned secondary product coverage rather than a verifiable distinct first-party discussion; no X candidate added. No platform engagement. Drafted only the agreed November 20 note, using Apple Support as a setup reference. No publication, commit, push, or sitemap change.

## Review and publication checklist

Research log, November 23: added zero candidates. Opened https://www.reddit.com/r/NoteTaking/comments/1xw21u9/does_any_notetaking_app_do_dictation_cleanup/ and verified one author's interest in dictation cleanup, own API keys and custom prompts. Those themes overlap the agreed November 18/26 topics; no duplicate candidate. Search dated it November 14 while opened content said "25m ago"; exact posting date unverified. X searches returned secondary coverage/help pages, not a verified distinct recent firsthand discussion. No demand/popularity inference or engagement. One agreed draft only; no publication, commit, push or sitemap change.

Research log, November 22: added zero candidates. Recent targeted X/Reddit searches returned mostly product documentation, older posts and secondary social summaries. The recent voice-tools discussion was already recorded as R03; no duplicate added. No distinct verified recent firsthand X discussion found; search visibility was limited, not evidence of absent demand. No engagement. Today's note is practical source-verified workflow guidance; no external research citation was forced into it. Drafted one agreed topic only; no publication, commit, push or sitemap change.

Research log, November 21: added zero candidates. Opened https://www.reddit.com/r/Voicenotesai/comments/1x9kz68/does_the_watch_app_keep_recordings_when_theres_no/ : an individual asks whether offline recordings survive until sync; one commenter reports loss. This is not verified product behavior or broad demand, and it overlaps today's agreed Watch handoff topic, so no distinct candidate was promoted. The opened page says "6d ago" while search metadata says last month; exact date unverified. Recent X searches yielded no verifiable distinct firsthand discussion; access/search coverage was limited. No engagement. One agreed draft only; no publication, commit, push or sitemap changes.


- Owner has reviewed copy and visuals; product claims verified.
- Responsive draft checked; links and images load.
- On approval, integrate canonical article, journal discovery, metadata, sitemap, and build inputs using current repository conventions.
- Do not set a publication date or submit to search engines while the note remains a draft.
