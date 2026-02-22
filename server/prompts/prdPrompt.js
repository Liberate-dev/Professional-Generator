export function buildPRDPrompt(data) {
    return `You are a senior product manager. Generate a comprehensive, professional Product Requirements Document (PRD) based on the following input.

**FORMAT REQUIREMENTS:**
- Output in clean Markdown format
- Use professional language
- Be thorough and detailed
- Include realistic, actionable content
- Structure with clear headers and sections
- **CRITICAL ANTI-HALUCINATION RULE**: NEVER generate empty markdown tables. If a section requires a table but has no data, write "N/A" instead of generating an empty table structure.
- **PROJECT TIER DIRECTIVE**: This project tier is ${data.projectTier || 'SME / Scale-up'}.
  - If MVP: Focus STRICTLY on core features. Limit roles & infrastructure.
  - If SME: Include standard scalable features and a semi-complete team.
  - If Enterprise: Include high availability, compliance, and full specialist teams.

**INPUT DATA:**
- Product Name: ${data.productName}
- Description: ${data.description}
- Target Users: ${data.targetUsers}
- Problem Statement: ${data.problemStatement}
- Key Features: ${data.keyFeatures}
- Platform: ${data.platform}
${data.additionalNotes ? `- Additional Notes: ${data.additionalNotes}` : ''}

**GENERATE THE FOLLOWING SECTIONS:**

# ${data.productName} — Product Requirements Document

## Document Information
| Field | Detail |
|-------|--------|
| Document Title | PRD - ${data.productName} |
| Version | 1.0 |
| Date | ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} |
| Status | Draft |

## 1. Executive Summary
(Brief overview of the product, its purpose, and key value proposition — 2-3 paragraphs)

## 2. Product Overview
### 2.1 Vision Statement
### 2.2 Product Goals
### 2.3 Target Audience

## 3. Problem Statement
(Detailed description of the problem being solved)

## 4. User Personas
(Create 2-3 detailed user personas with name, role, goals, pain points, and how this product helps them)

## 5. Feature Requirements
### 5.1 Must Have (P0)
### 5.2 Should Have (P1)
### 5.3 Nice to Have (P2)
(Use MoSCoW prioritization. For each feature: name, description, acceptance criteria)

## 6. User Stories
(At least 8-10 user stories in "As a [role], I want to [action], so that [benefit]" format)

## 7. Success Metrics & KPIs
(Define measurable success criteria — at least 5 KPIs)

## 8. Technical Considerations
(Platform: ${data.platform}, high-level technical requirements and constraints)

## 9. Timeline & Milestones
(Suggested phased rollout with milestones)

## 10. Assumptions & Constraints
(List key assumptions and known constraints)

## 11. Risks & Mitigation
(Identify potential risks and mitigation strategies)

## 12. Appendix
(Glossary, references, related documents)

Generate the complete document now.`;
}
