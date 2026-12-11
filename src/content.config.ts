// Case studies are Markdown files in src/content/case-studies/.
// This schema checks each file has every field the page needs.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const caseStudies = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/case-studies' }),
  schema: ({ image }) => z.object({
    order: z.number(),
    project: z.enum(['bi', 'churn', 'greenpath']), // key in profile.json → repo/demo links
    label: z.string(),       // "LLM app"
    title: z.string(),
    summary: z.string(),     // big sentence under the title
    role: z.string(),
    timeline: z.string(),
    stack: z.string(),
    media: z.string(),       // demo GIF/video (placeholder text for now)
    // Card on the Home page
    card: z.object({
      image: image(),
      imageAlt: z.string(),
      blurb: z.string(),
      resultLabel: z.string(), // "Result" or "My part"
      result: z.string(),
      stack: z.string(),
    }),
    // Case study sections
    problem: z.string(),
    diagram: image(),
    diagramAlt: z.string(),
    howItWorks: z.string(),
    decisions: z.array(z.object({ title: z.string(), text: z.string() })),
    wentWrong: z.object({ title: z.string(), text: z.string() }),
    results: z.array(z.object({ value: z.string(), label: z.string() })),
    nextTime: z.string(),
  }),
});

export const collections = { caseStudies };
