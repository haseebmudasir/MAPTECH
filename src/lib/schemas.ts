import { z } from "zod";

export const productTypes = ["Aluminium Windows", "uPVC Windows", "Aluminium Doors", "uPVC Doors", "Other"] as const;
export const projectTypes = ["Residential", "Commercial", "Renovation"] as const;

const phoneRe = /^[+()\d\s-]{7,20}$/;

export const quoteSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120, "Name is too long."),
  phone: z
    .string()
    .trim()
    .min(1, "Please enter a phone number.")
    .regex(phoneRe, "Enter a valid phone number (digits, spaces, + and - only)."),
  email: z.string().trim().min(1, "Please enter your email address.").email("Enter a valid email address."),
  productType: z.enum(productTypes, { message: "Choose a product type." }),
  projectType: z.enum(projectTypes, { message: "Choose a project type." }),
  location: z.string().trim().min(2, "Please tell us where the project is.").max(160, "Location is too long."),
  requirements: z.string().trim().max(2000, "Please keep this under 2000 characters.").optional().or(z.literal("")),
  /** Honeypot — must stay empty. */
  company: z.string().max(0).optional().or(z.literal("")),
});
export type QuoteInput = z.infer<typeof quoteSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120, "Name is too long."),
  email: z.string().trim().min(1, "Please enter your email address.").email("Enter a valid email address."),
  message: z.string().trim().min(10, "Please write at least a short message (10+ characters).").max(2000, "Please keep this under 2000 characters."),
  company: z.string().max(0).optional().or(z.literal("")),
});
export type ContactInput = z.infer<typeof contactSchema>;
