export const workflows = {
  'ios-capture': {
    label: 'iPhone or iPad · Inspiration', title: 'Keep the idea. Find its place later.',
    scene: 'After a walk, a conversation, or a sudden connection: say enough to remember why it mattered.',
    steps: ['Add the Quick Capture widget to your Lock Screen or open MeerKatta.', 'Speak one unfinished thought in your own words and tap stop.', 'Review the cleaned note saved in your Library and return to it later.'],
    prompt: 'Something I noticed today was… The reason I want to keep it is…',
    habit: 'Return to one saved thought when you next sit down to work.',
    ctaHref: '/use-cases/voice-typing-iphone-ipad/#lock-screen',
    ctaLabel: 'Set up Lock Screen capture',
  },
  'ios-focus': {
    label: 'iPhone or iPad · Productive focus', title: 'Give that long reply a starting point.',
    scene: 'You know what you mean, but typing and editing keep interrupting you.',
    steps: ['Finish your first in-app capture, then enable the MeerKatta keyboard with Allow Full Access.', 'Switch to MeerKatta in Messages, Mail, or Reminders and speak your rough reply.', 'Tap stop to insert the cleaned draft, then review names and details before sending.'],
    prompt: 'The main thing I want to say is… Here’s the context… Could we…',
    habit: 'Use one recurring long reply as your cue to speak a first draft.',
    ctaHref: '/use-cases/voice-typing-iphone-ipad/#keyboard',
    ctaLabel: 'Set up the iPhone & iPad keyboard',
  },
  'watch-capture': {
    label: 'Apple Watch · Inspiration', title: 'Keep the detail on your wrist. Return on iPhone.',
    scene: 'On the stair stepper, on a walk, or away from your phone: save one passing thought before it disappears.',
    steps: ['Tap the MeerKatta complication on your Watch face to open capture.', 'Tap record, speak the rough detail, and tap stop until you see Safe on your Watch.', 'When it reaches your paired iPhone, read the cleaned note in your Library.'],
    prompt: 'One detail I want to keep for later is… It matters because…',
    habit: 'Review one Watch capture in your iPhone Library when you next sit down.',
    ctaHref: '/use-cases/voice-notes-apple-watch/#setup',
    ctaLabel: 'Set up Apple Watch capture',
  },
  'watch-focus': {
    label: 'Apple Watch · Productive focus', title: 'Speak the rough points now. Send the draft from iPhone.',
    scene: 'An email reply or plan clicks while you are away from your desk. Do not compose it on a small screen—capture the backbone first.',
    steps: ['Open MeerKatta from your Watch face complication and tap record.', 'Speak the main point, context, and next step you want to remember.', 'Wait for transfer and processing on your paired iPhone, then review and copy the cleaned draft.'],
    prompt: 'For Maya’s reply later: the main point is… Also remember to ask…',
    habit: 'Use your Watch to catch the outline before you sit back down at your phone or Mac.',
    ctaHref: '/use-cases/voice-notes-apple-watch/#handoff',
    ctaLabel: 'See Watch-to-iPhone handoff',
  },
  'mac-capture': {
    label: 'Mac · Inspiration', title: 'Catch the side thought without changing direction.',
    scene: 'A useful idea arrives while you’re working on something else. Give it a home and return to your focus.',
    steps: ['Click outside any text field and press your Mac dictation hotkey.', 'Say the idea and why it matters without trying to finish it.', 'Save it from the floating Capture widget into your Library, then return to your work.'],
    prompt: 'An idea for later… This connects to… The next thing to explore is…',
    habit: 'Review your saved thoughts at the end of one work session.',
    ctaHref: '/use-cases/ai-dictation-for-mac/#two-modes',
    ctaLabel: 'See Mac Capture mode',
  },
  'mac-focus': {
    label: 'Mac · Productive focus', title: 'Start the draft before editing the sentence.',
    scene: 'A blank email, document, or AI prompt is waiting. You can explain the intent before you can phrase it.',
    steps: ['Focus the destination text field after granting Microphone and Accessibility permissions.', 'Hold your configured hotkey (fn by default) and speak the goal, context, and constraints.', 'Release to insert the cleaned draft, then review names and details before sending.'],
    prompt: 'What I’m trying to achieve is… The important context is… Please keep…',
    habit: 'Pick one daily writing task and begin with a spoken draft.',
    ctaHref: '/use-cases/ai-dictation-for-mac/#setup',
    ctaLabel: 'Set up Mac dictation',
  },
};

const form = document.querySelector('#workflow-finder');
const result = document.querySelector('#workflow-result');
if (form && result) {
  const showWorkflow = (focus = false) => {
    const data = new FormData(form);
    const device = data.get('device');
    const intent = data.get('intent');
    const flow = workflows[`${device}-${intent}`];
    if (!flow) return;
    result.replaceChildren();
    const add = (tag, text, className) => {
      const node = document.createElement(tag);
      node.textContent = text;
      if (className) node.className = className;
      result.append(node);
      return node;
    };
    add('p', flow.label, 'eyebrow');
    add('h3', flow.title);
    add('p', flow.scene);
    const list = add('ol', '');
    flow.steps.forEach(step => {
      const item = document.createElement('li');
      item.textContent = step;
      list.append(item);
    });
    add('p', `Try this now: “${flow.prompt}”`);
    add('p', `Make it a habit: ${flow.habit}`);
    const link = add('a', flow.ctaLabel || 'Set up this workflow', 'btn-secondary');
    link.href = flow.ctaHref || `/welcome/?device=${device}&intent=${intent}#first-capture`;
    if (focus) result.focus();
  };
  const params = new URLSearchParams(location.search);
  const selected = `${params.get('device')}-${params.get('intent')}`;
  if (workflows[selected]) {
    for (const name of ['device', 'intent']) {
      const field = form.elements.namedItem(name);
      field.value = params.get(name);
    }
    showWorkflow();
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    showWorkflow(true);
  });
}
