/**
 * What layer of the stack a detected technology sits on.
 *
 * The detector reports a vendor and a product, not a category, so the report
 * classifies by the names it actually stores. The list is deliberately explicit
 * and ordered: the first matching rule wins, and anything unrecognised is
 * `other` rather than a guess. A new product needs one line here, which is
 * cheaper than a schema change and honest about what is inferred.
 */
export const TECH_STACKS = [
  'infrastructure',
  'runtime',
  'framework',
  'cms',
  'library',
  'service',
  'other',
] as const;

export type TechStack = (typeof TECH_STACKS)[number];

interface StackRule {
  stack: TechStack;
  tokens: string[];
}

const RULES: StackRule[] = [
  {
    stack: 'service',
    tokens: [
      'cloudflare-bot-management', 'bot management', 'google-font-api',
      'google fonts', 'google analytics', 'cdnjs', 'jsdelivr', 'unpkg',
      'recaptcha', 'hsts', 'priority-hints', 'rss', 'open graph', 'twitter',
      'yandex', 'hotjar', 'facebook pixel',
    ],
  },
  {
    stack: 'infrastructure',
    tokens: [
      'nginx', 'apache', 'http server', 'iis', 'cloudflare', 'akamai', 'fastly',
      'haproxy', 'envoy', 'varnish', 'ubuntu', 'debian', 'centos', 'red hat',
      'alpine', 'windows server', 'linux', 'unix', 'mysql', 'mariadb',
      'postgres', 'postgresql', 'redis', 'memcached', 'mongodb', 'docker',
      'kubernetes', 'openresty', 'litespeed', 'caddy', 'traefik', 'ftp',
      'openssh', 'bind', 'dns',
    ],
  },
  {
    stack: 'runtime',
    tokens: [
      'php', 'node.js', 'nodejs', 'node', 'python', 'ruby', 'perl', 'java',
      'asp.net', '.net', 'v8', 'hhvm', 'golang', 'go ', 'rust', 'tomcat',
      'jetty', 'gunicorn', 'uwsgi', 'http-3', 'http/3', 'http',
    ],
  },
  {
    stack: 'framework',
    tokens: [
      'laravel', 'symfony', 'codeigniter', 'django', 'flask', 'fastapi',
      'rails', 'spring', 'express', 'nestjs', 'next.js', 'nextjs', 'nuxt',
      'gatsby', 'remix', 'sveltekit', 'angular', 'vue', 'react',
    ],
  },
  {
    stack: 'cms',
    tokens: [
      'wordpress', 'drupal', 'joomla', 'magento', 'shopify', 'ghost', 'typo3',
      'prestashop', 'woocommerce', 'elementor', 'gutenberg', 'coblocks',
    ],
  },
  {
    stack: 'library',
    tokens: [
      'jquery', 'bootstrap', 'font-awesome', 'font awesome', 'swiper',
      'core-js', 'lodash', 'moment', 'modernizr', 'animate.css', 'slick',
      'owl carousel', 'popper', 'axios', 'twemoji', 'addons',
    ],
  },
];

/** The layer a technology sits on, from its vendor and product names. */
export function classifyStack(vendor: string | null | undefined, product: string | null | undefined): TechStack {
  const haystack = `${product ?? ''} ${vendor ?? ''}`.toLowerCase();
  if (!haystack.trim()) return 'other';
  for (const rule of RULES) {
    if (rule.tokens.some((token) => haystack.includes(token))) return rule.stack;
  }
  return 'other';
}
