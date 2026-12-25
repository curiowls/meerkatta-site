import { siteChromePlugin } from './scripts/site-chrome-plugin.mjs'
import { defineConfig } from 'vite'
import { resolve } from 'path'
import { analyticsConsentPlugin } from './scripts/analytics-consent-plugin.mjs'
import {generateLocalizedPages, localizationPlugin} from './i18n/render.mjs'

const localizedInputs = generateLocalizedPages()

export default defineConfig({
  plugins: [localizationPlugin(), siteChromePlugin(), analyticsConsentPlugin()],
  server: { proxy: { '/api/': 'http://127.0.0.1:5202' } },
  optimizeDeps: { esbuildOptions: { target: ['es2022', 'safari16', 'chrome100', 'firefox100'] } },
  build: {
    target: ['es2022', 'safari16', 'chrome100', 'firefox100'],
    outDir: 'dist',
    rollupOptions: {
      input: {
        ...localizedInputs,
        main: resolve(__dirname, 'index.html'),
        journal: resolve(__dirname, 'journal/index.html'),
        journalFuture: resolve(__dirname, "journal/when-thought-needs-more-than-text/index.html"),
        journal0: resolve(__dirname, 'journal/catch-an-unfinished-thought/index.html'),
        journal1: resolve(__dirname, 'journal/speak-a-useful-first-draft/index.html'),
        journal2: resolve(__dirname, 'journal/return-to-what-you-capture/index.html'),
        journalOwnWords: resolve(__dirname, 'journal/keep-the-words-you-would-use/index.html'),
        journalReturnPoint: resolve(__dirname, 'journal/leave-yourself-a-question/index.html'),
        journalReplyPlace: resolve(__dirname, 'journal/the-reply-already-has-a-place/index.html'),
        journalDestinations: resolve(__dirname, 'journal/not-every-thought-belongs-in-the-reply/index.html'),
        journalByok: resolve(__dirname, 'journal/dictation-with-your-own-api-key/index.html'),
        journalCliCleanup: resolve(__dirname, 'journal/dictation-cleanup-with-claude-code-and-codex-cli/index.html'),
        journalWatchCompare: resolve(__dirname, 'journal/best-apple-watch-dictation-apps/index.html'),
        journalMacCompare: resolve(__dirname, 'journal/apple-dictation-vs-ai-voice-to-text-mac/index.html'),
        journalByokCompare: resolve(__dirname, 'journal/one-time-payment-byok-dictation-apps-mac/index.html'),
        journalIosCompare: resolve(__dirname, 'journal/best-iphone-ai-dictation-keyboard-apps/index.html'),
        journalLockScreenCompare: resolve(__dirname, 'journal/iphone-action-button-lock-screen-voice-notes/index.html'),
        journalGraveyard: resolve(__dirname, 'journal/escape-the-voice-memo-graveyard/index.html'),
        journalVoicenotesAlt: resolve(__dirname, 'journal/voicenotes-alternatives-apple-byok/index.html'),
        journalCorrection: resolve(__dirname, 'journal/a-correction-is-part-of-the-thought/index.html'),
        journalMascot: resolve(__dirname, 'journal/why-a-meerkat/index.html'),

        useCases: resolve(__dirname, 'use-cases/index.html'),
        useCaseDictation: resolve(__dirname, 'use-cases/ai-dictation-for-mac/index.html'),
        useCaseIos: resolve(__dirname, 'use-cases/voice-typing-iphone-ipad/index.html'),
        useCaseWatch: resolve(__dirname, 'use-cases/voice-notes-apple-watch/index.html'),
        useCaseThoughtCapture: resolve(__dirname, 'use-cases/thought-capture/index.html'),
        useCaseVocabulary: resolve(__dirname, 'use-cases/custom-vocabulary/index.html'),
        useCaseWorkflows: resolve(__dirname, 'use-cases/ai-workflows/index.html'),
        about: resolve(__dirname, 'about/index.html'),
        pricing: resolve(__dirname, 'pricing/index.html'),
        privacy: resolve(__dirname, 'privacy/index.html'),
        help: resolve(__dirname, 'help/index.html'),
        terms: resolve(__dirname, 'terms/index.html'),
        refund: resolve(__dirname, 'refund/index.html'),
        pay: resolve(__dirname, 'pay/index.html'),
        padsandbox: resolve(__dirname, 'padsandbox/index.html'),
        welcome: resolve(__dirname, 'welcome/index.html'),
      },
    },
  },
})
