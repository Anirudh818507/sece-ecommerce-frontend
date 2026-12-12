import { z } from 'zod'

export const signupSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and _'),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
  role: z.enum(['buyer', 'seller'], 'Please select buyer or seller'),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Password is required').max(72, 'Password is too long'),
})

export const productSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Product title is required')
    .max(200, 'Title must be at most 200 characters'),
  price: z.coerce
    .number('Price must be a valid number')
    .nonnegative('Price cannot be negative'),
  image: z
    .string()
    .trim()
    .min(1, 'Image URL is required')
    .max(2048, 'Image URL is too long'),
})
