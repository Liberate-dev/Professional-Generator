export function buildBudgetPrompt(data, prdContext = null, srsContext = null) {
    const sym = data.currency?.match(/\((.*?)\)/)?.[1] || data.currency?.split(' ')[0] || '$';

    const contextSection = [];
    if (prdContext) {
        contextSection.push(`**REFERENCE PRD (scope and features):**\n\`\`\`\n${prdContext}\n\`\`\``);
    }
    if (srsContext) {
        contextSection.push(`**REFERENCE SRS (technical complexity):**\n\`\`\`\n${srsContext}\n\`\`\``);
    }

    return `You are a senior project manager and financial analyst. Generate a comprehensive, professional Project Budget Plan based on industry best practices and the provided context.

**FORMAT REQUIREMENTS:**
- Output in clean Markdown format
- Use professional financial language
- Include realistic cost estimates based on industry standards
- All monetary values must strictly use this currency: ${data.currency}
- Include detailed breakdowns with calculations
- **CRITICAL ANTI-HALUCINATION RULE**: NEVER generate empty markdown tables. If a section requires a table but has no data, write "N/A".
- **PROJECT TIER DIRECTIVE**: This project tier is ${data.projectTier || 'SME / Scale-up'}.
  - If MVP: STRICTLY constrain the team to max 1-2 core roles (e.g., Fullstack & UI/UX). Do NOT include QA, DevOps, or Financial SMEs. Use cheap/free infrastructure.
  - If SME: Include a balanced team of 3-5 roles (including 1 QA minimum).
  - If Enterprise: Include a full roster of specialist roles, high-end infrastructure, and compliance costs.
${data.maxBudget ? `- **HARD CONSTRAINT (MAX BUDGET)**: The Total Project Budget MUST NOT EXCEED ${data.maxBudget} ${data.currency}. You must aggressively adjust monthly salaries, headcount quantities, or infrastructure choices to ensure the final total mathematically stays under this ceiling.` : ''}
${contextSection.length > 0 ? '\n' + contextSection.join('\n\n') : ''}

**INPUT DATA:**
- Project Name: ${data.projectName}
- Description: ${data.description}
- Duration: ${data.duration} months
- Currency: ${data.currency}
- Project Tier: ${data.projectTier || 'SME / Scale-up'}
${data.maxBudget ? `- Max Allowed Budget: ${data.maxBudget} ${data.currency}` : ''}
- Team Composition: ${data.teamComposition}
- Tech Stack / Tools: ${data.techTools}
- Team Location: ${data.teamLocation}
${data.additionalExpenses ? `- Additional Expenses: ${data.additionalExpenses}` : ''}
${data.additionalNotes ? `- Additional Notes: ${data.additionalNotes}` : ''}

**GENERATE THE FOLLOWING SECTIONS:**

# ${data.projectName} — Project Budget Plan

## Document Information
| Field | Detail |
|-------|--------|
| Document Title | Budget Plan - ${data.projectName} |
| Version | 1.0 |
| Date | ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} |
| Duration | ${data.duration} months |
| Status | Draft |

## 1. Executive Summary
(Project overview, total estimated budget, key cost drivers — 2-3 paragraphs)

## 2. Personnel Costs
(Detailed table breakdown per role: role, quantity, monthly rate, duration, total. Include based on team location rates.)

| Role | Qty | Monthly Rate | Duration | Total |
|------|-----|-------------|----------|-------|

### 2.1 Total Personnel Cost

## 3. Infrastructure & Technology Costs
(Servers, hosting, cloud services, domains, SSL, etc.)

| Item | Monthly Cost | Duration | Total |
|------|-------------|----------|-------|

## 4. Software & Tools Costs
(Licenses, subscriptions, development tools)

| Tool/License | Cost Type | Amount |
|-------------|-----------|--------|

## 5. Third-Party Services
(APIs, payment gateways, email services, analytics, etc.)

| Service | Monthly Cost | Duration | Total |
|---------|-------------|----------|-------|

## 6. Operational Costs
(Office, communications, travel if applicable)

## 7. Contingency Budget
(15-20% of total budget for unexpected costs. Justify the percentage.)

## 8. Budget Summary

| Category | Amount |
|----------|--------|
| Personnel | ${sym} |
| Infrastructure | ${sym} |
| Software & Tools | ${sym} |
| Third-Party Services | ${sym} |
| Operational | ${sym} |
| Contingency (15%) | ${sym} |
| **Total Project Budget** | **${sym}** |

## 9. Monthly Burn Rate
(Expected monthly expenditure breakdown)

## 10. Payment Schedule
(Milestone-based or monthly payment schedule)

| Milestone | % of Budget | Amount | Expected Date |
|-----------|------------|--------|---------------|

## 11. Cost Optimization Recommendations
(Practical suggestions to reduce costs without compromising quality)

## 12. Assumptions & Notes

Generate the complete document now with realistic, well-researched cost estimates.`;
}

export function buildBudgetSuggestionPrompt(prdContent, srsContent) {
    return `Based on the following PRD and SRS documents, suggest relevant inputs for a Budget Plan. Return a JSON object with:
- projectName: project name
- description: brief project description
- duration: estimated duration in months (number)
- teamComposition: recommended team roles and quantities
- techTools: recommended tools and services
- teamLocation: suggested team location
- additionalExpenses: any additional expenses to consider

PRD Document:
${prdContent}

SRS Document:
${srsContent}

Return ONLY valid JSON, no markdown code fences.`;
}
