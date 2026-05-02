import type { ReactNode } from 'react'

export type CommandOutput = ReactNode

// ─── Portfolio data ──────────────────────────────────────

const DATA = {
  name: 'Ryan Cohan',
  title: 'Software Engineer',
  location: 'Washington, D.C., United States',
  about: [
    "Hi! I'm a software engineer and technical program manager with over 10 years experience in the enterprise " +
    "and government space.",
    'I specialize in cloud, DevSecOps, and systems engineering and leading teams in architecting and executing solutions ' +
    'using Agile methodologies.',
    'Currently a Senior Technical Program Manager leading the development and O&M of the US Senate financial information ' +
    'management system.',
  ],
  skills: {
    Frontend: ['React', 'TypeScript', 'CSS', 'Next.js', 'Vite'],
    Backend: ['Node.js', 'Java', 'Python', 'Go', 'PostgreSQL', 'MongoDB', 'Redis'],
    Tools: ['Kubernetes', 'Docker', 'AWS', 'Azure', 'Terraform', 'Linux', 'Jenkins', 'Gitlab CI'],
  },
  contact: {
    email: 'contact@ryancohan.dev',
    github: 'https://github.com/ryancohan',
    linkedin: 'https://linkedin.com/in/ryancohan',
  },
}

// ─────────────────────────────────────────────────────────────────────────────

export function Banner() {
  return (
    <div className="block" style={{ marginBottom: 4 }}>
      <p className="banner-name">{DATA.name}</p>
      <p className="banner-sub">
        {DATA.title} &nbsp;·&nbsp; {DATA.location}
      </p>
      <p className="banner-rule">{'─'.repeat(44)}</p>
      <p className="banner-tip">
        Type <span className="c-cyan">help</span> to see available commands.
      </p>
    </div>
  )
}

interface CommandDef {
  description: string
  fn: (args: string[]) => CommandOutput
}

const registry: Record<string, CommandDef> = {
  help: {
    description: 'List available commands',
    fn: () => (
      <div className="block">
        <p className="label">Commands</p>
        <table className="cmd-table">
          <tbody>
            {Object.entries(registry).map(([name, def]) => (
              <tr key={name}>
                <td className="c-cyan">{name}</td>
                <td className="muted">{def.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="hint">↑↓ history &nbsp;·&nbsp; Tab autocomplete &nbsp;·&nbsp; Ctrl+L clear</p>
      </div>
    ),
  },

  about: {
    description: 'About me',
    fn: () => (
      <div className="block">
        <p className="label">{DATA.name}</p>
        <p className="muted">
          {DATA.title} &nbsp;·&nbsp; {DATA.location}
        </p>
        <div className="spacer" />
        {DATA.about.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    ),
  },

  whoami: {
    description: 'Short introduction',
    fn: () => (
      <p>
        {DATA.name} &nbsp;—&nbsp; {DATA.title} &nbsp;—&nbsp; {DATA.location}
      </p>
    ),
  },

  skills: {
    description: 'My technical skills',
    fn: () => (
      <div className="block">
        <p className="label">Skills</p>
        {Object.entries(DATA.skills).map(([cat, items]) => (
          <div key={cat} className="skill-group">
            <p className="category">{cat}</p>
            <p>{items.join('  ·  ')}</p>
          </div>
        ))}
      </div>
    ),
  },

  contact: {
    description: 'How to reach me',
    fn: () => (
      <div className="block">
        <p className="label">Contact</p>
        <p>
          <span className="contact-key">email</span>
          <a className="c-cyan" href={`mailto:${DATA.contact.email}`}>{DATA.contact.email}</a>
        </p>
        <p>
          <span className="contact-key">github</span>
          <a className="c-cyan" href={DATA.contact.github} target="_blank" rel="noreferrer">{DATA.contact.github}</a>
        </p>
        <p>
          <span className="contact-key">linkedin</span>
          <a className="c-cyan" href={DATA.contact.linkedin} target="_blank" rel="noreferrer">{DATA.contact.linkedin}</a>
        </p>
      </div>
    ),
  },

  resume: {
    description: 'View my resume',
    fn: () => {
      window.dispatchEvent(new CustomEvent('open-resume'))
      return <p className="muted">Opening resume...</p>
    },
  },

  date: {
    description: 'Show current date and time',
    fn: () => <p>{new Date().toLocaleString()}</p>,
  },

  echo: {
    description: 'Print text to the terminal',
    fn: (args) => (args.length > 0 ? <p>{args.join(' ')}</p> : null),
  },

  banner: {
    description: 'Show the welcome banner again',
    fn: () => <Banner />,
  },

  clear: {
    description: 'Clear the terminal',
    fn: () => null, // handled by the terminal before reaching here
  },
}

export function processCommand(raw: string): CommandOutput {
  const parts = raw.trim().split(/\s+/)
  const name = parts[0].toLowerCase()
  const args = parts.slice(1)
  const cmd = registry[name]

  if (!cmd) {
    return (
      <p className="error">
        bash: {name}: command not found &mdash; type{' '}
        <span className="c-cyan">help</span> to see available commands
      </p>
    )
  }

  return cmd.fn(args)
}

export function getCommandNames(): string[] {
  return Object.keys(registry)
}
