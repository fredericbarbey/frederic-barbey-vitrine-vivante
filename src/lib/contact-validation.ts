import { z } from "zod";

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(50).optional(),
  message: z.string().trim().min(1).max(5000),
  website: z.string().trim().max(200).optional(),
});

export type ContactSubmission = z.infer<typeof contactSubmissionSchema>;
