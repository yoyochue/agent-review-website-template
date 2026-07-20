import { z } from 'zod';

export const reviewStatusEnum = z.enum([
  'passed',
  'warning',
  'failed',
  'needs_review',
  'in_progress',
  'superseded'
]);

export const checkStatusEnum = z.enum([
  'passed',
  'warning',
  'failed',
  'needs_human',
  'skipped'
]);

export const verificationEnum = z.enum([
  'command',
  'automated_test',
  'screenshot',
  'agent_claim',
  'human'
]);

export const viewTypeEnum = z.enum([
  'image',
  'compare',
  'gallery'
]);

export const checkSchema = z.object({
  name: z.string().min(1, 'Check name cannot be empty'),
  status: checkStatusEnum,
  verification: verificationEnum,
  evidence: z.string().optional(),
  note: z.string().optional()
});

export const galleryImageSchema = z.object({
  image: z.string().min(1, 'Gallery image path cannot be empty'),
  caption: z.string().optional()
});

export const viewSchema = z.object({
  id: z.string().min(1, 'View id cannot be empty'),
  title: z.string().min(1, 'View title cannot be empty'),
  type: viewTypeEnum,
  image: z.string().optional(),
  before: z.string().optional(),
  after: z.string().optional(),
  images: z.array(galleryImageSchema).optional(),
  caption: z.string().optional()
});

export const reviewSchema = z.object({
  version: z.number().default(1),
  title: z.string().min(1, 'Title cannot be empty'),
  status: reviewStatusEnum,
  project: z.string().optional(),
  agent: z.string().optional(),
  created_at: z.union([z.string(), z.date()]).optional(),
  git: z
    .object({
      commit: z.string().optional(),
      branch: z.string().optional()
    })
    .optional(),
  summary: z.string().min(1, 'Summary cannot be empty'),
  changes: z.array(z.string()).optional(),
  checks: z.array(checkSchema).optional(),
  views: z.array(viewSchema).optional()
});

export type ReviewData = z.infer<typeof reviewSchema>;
export type ReviewStatus = z.infer<typeof reviewStatusEnum>;
export type CheckStatus = z.infer<typeof checkStatusEnum>;
export type Verification = z.infer<typeof verificationEnum>;
export type ViewType = z.infer<typeof viewTypeEnum>;
export type ReviewCheck = z.infer<typeof checkSchema>;
export type ReviewView = z.infer<typeof viewSchema>;
