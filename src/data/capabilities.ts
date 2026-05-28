import type { CapabilityGroup } from '../types'

export const CAPABILITIES: CapabilityGroup[] = [
  {
    index: '[01]',
    title: 'Languages & Frameworks',
    items: [
      'TypeScript', 'JavaScript', 'Python', 'Java', 'SQL',
      'React', 'Node.js', 'Express', 'Bun', 'Vite', 'Zod',
      'HTML/CSS', 'Power Apps', 'Power Automate',
    ],
  },
  {
    index: '[02]',
    title: 'AI, Agents & Evaluation',
    items: [
      'Claude Agent SDK', 'OpenAI Agents', 'Codex', 'OpenAI', 'Claude', 'Gemini',
      'LLM APIs', 'LiteLLM', 'Agentic workflows', 'Grounded research (RAG)',
      'Prompt/context design', 'AI evaluation frameworks', 'CRM-grounded analysis',
      'AI vision', 'Cost/perf monitoring',
    ],
  },
  {
    index: '[03]',
    title: 'Developer Tools & Platforms',
    items: [
      'AWS', 'AWS Bedrock', 'Cognito / SSO', 'Docker', 'Git', 'GitHub Actions', 'Jenkins',
      'REST/API', 'SQLite', 'Linux/macOS/Windows',
      'Microsoft 365', 'SharePoint', 'Power BI', 'Jamf', 'Intune', 'Active Directory',
    ],
  },
]
