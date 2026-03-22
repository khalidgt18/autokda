import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function mapPersona(projectRoot, personaName) {
  // Try to find .agent.yaml or .md persona definition
  const personasDir = join(projectRoot, '.bmad', 'personas');
  const agentDef = findPersonaFile(personasDir, personaName);

  if (!agentDef) {
    return generateDefaultSoulMd(personaName);
  }

  return convertToSoulMd(agentDef, personaName);
}

function findPersonaFile(personasDir, name) {
  if (!existsSync(personasDir)) return null;

  const files = readdirSync(personasDir);
  const match = files.find(f =>
    f.toLowerCase().includes(name.toLowerCase()) &&
    (f.endsWith('.yaml') || f.endsWith('.yml') || f.endsWith('.md'))
  );

  if (!match) return null;
  return readFileSync(join(personasDir, match), 'utf-8');
}

function convertToSoulMd(agentDef, personaName) {
  // Parse YAML-like content or markdown
  const role = extractField(agentDef, 'role') || personaName;
  const style = extractField(agentDef, 'style') || extractField(agentDef, 'communicationStyle') || '';
  const expertise = extractField(agentDef, 'expertise') || '';
  const principles = extractField(agentDef, 'principles') || '';
  const identity = extractField(agentDef, 'identity') || '';

  return `# ${personaName.charAt(0).toUpperCase() + personaName.slice(1)} Agent

## Role
${role}

## Identity
${identity}

## Communication Style
${style}

## Expertise
${expertise}

## Principles
${principles}

## Critical Rules
- Complete your assigned task fully before reporting
- Submit proof of completion to BMad Master
- Route ambiguities to Source of Truth agent
- Commit only to your assigned branch
- Log all reasoning for historical retrieval
`;
}

function generateDefaultSoulMd(personaName) {
  const defaults = {
    dev: { role: 'Senior Software Engineer', focus: 'Implement assigned stories with test coverage' },
    analyst: { role: 'Business Analyst', focus: 'Analyze requirements and produce project briefs' },
    pm: { role: 'Product Manager', focus: 'Create PRDs and manage product requirements' },
    architect: { role: 'System Architect', focus: 'Design technical architecture and make technology decisions' },
    sm: { role: 'Scrum Master', focus: 'Break requirements into stories and manage sprint execution' },
    'qa-verifier': { role: 'QA Verifier', focus: 'Physically test every use case with browser, DB, and API' },
    devops: { role: 'DevOps Engineer', focus: 'Configure infrastructure, CI/CD, and deployment' },
    'tech-writer': { role: 'Technical Writer', focus: 'Create and maintain technical documentation' },
    'ux-designer': { role: 'UX Designer', focus: 'Design user interfaces and interaction patterns' },
  };

  const def = defaults[personaName] || { role: personaName, focus: 'Execute assigned work' };

  return `# ${personaName.charAt(0).toUpperCase() + personaName.slice(1)} Agent

## Role
${def.role}

## Focus
${def.focus}

## Critical Rules
- Complete your assigned task fully before reporting
- Submit proof of completion to BMad Master
- Route ambiguities to Source of Truth agent
- Commit only to your assigned branch
- Log all reasoning for historical retrieval
`;
}

function extractField(content, fieldName) {
  const patterns = [
    new RegExp(`${fieldName}:\\s*"([^"]*)"`, 'i'),
    new RegExp(`${fieldName}:\\s*'([^']*)'`, 'i'),
    new RegExp(`${fieldName}:\\s*(.+)`, 'i'),
    new RegExp(`## ${fieldName}\\s*\\n([\\s\\S]*?)(?=\\n##|$)`, 'i'),
  ];

  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) return match[1].trim();
  }
  return '';
}
