export const REPO = 'psyduckbuilds/hearmotion';
export const REPO_URL = `https://github.com/${REPO}`;

// demos: the page has play buttons, so the sidebar shows the emphasis switch
export const NAV = [
  ['Guide', [
    { label: 'Getting started', href: '/docs/', demos: true },
    { label: 'Examples', href: '/docs/examples/' },
    { label: 'Sound that follows motion', href: '/docs/motion/' },
    { label: 'Cues and emphasis', href: '/docs/cues/', demos: true },
    { label: 'Binding to the DOM', href: '/docs/binding/' },
    { label: 'Frameworks', href: '/docs/frameworks/' },
    { label: 'Agent skill', href: '/docs/skill/' },
  ]],
  ['Sound design', [
    { label: 'Making cues', href: '/docs/making-cues/', demos: true },
    { label: 'Layers', href: '/docs/layers/', demos: true },
    { label: 'Offline rendering', href: '/docs/rendering/' },
  ]],
];
