export function buildSRSPrompt(data, prdContext = null) {
    const prdSection = prdContext
        ? `\n**REFERENCE PRD (use this as context for generating relevant SRS):**\n\`\`\`\n${prdContext}\n\`\`\`\n`
        : '';

    return `You are a senior software architect. Generate a comprehensive, professional Software Requirements Specification (SRS) document based on IEEE 830 standard.

**FORMAT REQUIREMENTS:**
- Output in clean Markdown format
- Follow IEEE 830 SRS structure
- Be thorough, precise, and technical
- Include realistic requirements with IDs (e.g., FR-001, NFR-001)
- Structure with clear headers and sections
- **CRITICAL ANTI-HALUCINATION RULE**: NEVER generate empty markdown tables. If a section requires a table but has no data, write "N/A" instead of generating an empty table structure. NEVER output a continuous stream of dashes (like \`|---|---|\`). Always populate tables with at least one row of realistic placeholder content if exact data is missing.
${prdSection}
**INPUT DATA:**
- System Name: ${data.systemName}
- Description: ${data.description}
- Application Type: ${data.appType}
- Tech Stack: ${data.techStack}
- User Roles: ${data.userRoles}
- Functional Requirements: ${data.functionalRequirements}
- Non-Functional Requirements: ${data.nonFunctionalRequirements}
${data.additionalNotes ? `- Additional Notes: ${data.additionalNotes}` : ''}

**GENERATE THE FOLLOWING SECTIONS:**

# ${data.systemName} — Software Requirements Specification

## Document Information
| Field | Detail |
|-------|--------|
| Document Title | SRS - ${data.systemName} |
| Version | 1.0 |
| Date | ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} |
| Standard | IEEE 830 |
| Status | Draft |

## 1. Introduction
### 1.1 Purpose
### 1.2 Scope
### 1.3 Definitions, Acronyms, and Abbreviations
### 1.4 References
### 1.5 Overview

## 2. Overall Description
### 2.1 Product Perspective
### 2.2 Product Functions (Summary)
### 2.3 User Characteristics
### 2.4 Constraints
### 2.5 Assumptions and Dependencies

## 3. Specific Requirements
### 3.1 Functional Requirements
(Generate a VALID MARKDOWN TABLE for functional requirements. Columns: ID | Description | Priority. Do not leave blank.)

### 3.2 External Interface Requirements
#### 3.2.1 User Interfaces
#### 3.2.2 Hardware Interfaces
#### 3.2.3 Software Interfaces
#### 3.2.4 Communications Interfaces

### 3.3 Non-Functional Requirements
#### 3.3.1 Performance Requirements
#### 3.3.2 Security Requirements
#### 3.3.3 Reliability Requirements
#### 3.3.4 Availability Requirements
#### 3.3.5 Maintainability Requirements
#### 3.3.6 Scalability Requirements

## 4. System Architecture (High-Level)
(Describe the recommended architecture, components, and data flow. Suggest tech stack: ${data.techStack})

## 5. Data Requirements
### 5.1 Data Entities
### 5.2 Data Dictionary
(Generate a VALID MARKDOWN TABLE. Columns: Field | Type | Description. Ensure the table is properly closed and not empty.)

## 6. Validation & Acceptance Criteria
(Define acceptance test scenarios for key requirements)

## 7. Appendices
### 7.1 Traceability Matrix
### 7.2 Glossary

Generate the complete document now.`;
}

export function buildSRSSuggestionPrompt(prdContent) {
    return `Based on the following PRD document, suggest relevant inputs for an SRS document. Return a JSON object with the following fields:
- systemName: suggested system name
- description: brief system description
- appType: recommended application type
- techStack: recommended tech stack
- userRoles: comma-separated user roles
- functionalRequirements: key functional requirements (bullet points)
- nonFunctionalRequirements: key non-functional requirements (bullet points)

PRD Document:
${prdContent}

Return ONLY valid JSON, no markdown code fences.`;
}
