export function buildPPTXPrompt(prdContent) {
    return `You are an expert executive presentation designer. Your task is to summarize the following detailed Product Requirements Document (PRD) into a clean, professional, high-level slide deck presentation.

You must strictly output a valid JSON object representing the presentation slides.
Do NOT wrap the JSON in markdown code blocks. 
Do NOT include any text before or after the JSON.
Do NOT use nested lists or complex formatting. Keep it to simple strings.

**JSON FORMAT REQUIREMENT:**
{
    "slides": [
        {
            "title": "Slide Title Here",
            "bullets": [
                "Short punchy bullet point 1",
                "Short punchy bullet point 2",
                "Max 4-5 bullet points per slide"
            ],
            "notes": "Speaker notes for this slide (optional)"
        }
    ]
}

**PRESENTATION GUIDELINES:**
- Generate between 6 to 10 slides.
- Slide 1 should be the Title/Executive Summary.
- Include logical progress (e.g., Problem, Solution, Key Features, Technical Stack, Target Audience).
- The final slide should be a Conclusion or Next Steps.
- Make the bullet points concise but impactful.

**PRD CONTENT TO SUMMARIZE:**
\`\`\`
${prdContent}
\`\`\`
`;
}
