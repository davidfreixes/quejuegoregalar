import * as yup from 'yup';
import { Json } from '@lib/db/types';

// Session DTOs
export const createSessionSchema = yup.object({
  session_id: yup.string().required(),
  context: yup.string().nullable().optional(),
});

export interface CreateSessionDTO extends yup.InferType<typeof createSessionSchema> {}

export const updateSessionSchema = yup.object({
  completed_at: yup.string().nullable().optional(),
  message_count: yup.number().min(0).optional(),
});

export interface UpdateSessionDTO extends yup.InferType<typeof updateSessionSchema> {}

// Message DTOs
export const saveMessageSchema = yup.object({
  session_id: yup.string().required(),
  role: yup.string().oneOf(['user', 'assistant', 'system']).required(),
  content: yup.string().required(),
  question_type: yup.string().nullable().optional(),
  message_order: yup.number().integer().min(0).required(),
});

export interface SaveMessageDTO extends yup.InferType<typeof saveMessageSchema> {}

export const saveManyMessagesSchema = yup.object({
  session_id: yup.string().required(),
  messages: yup
    .array()
    .of(
      yup.object({
        role: yup.string().oneOf(['user', 'assistant', 'system']).required(),
        content: yup.string().required(),
        question_type: yup.string().nullable().optional(),
        message_order: yup.number().integer().min(0).required(),
      })
    )
    .required(),
});

export interface SaveManyMessagesDTO extends yup.InferType<typeof saveManyMessagesSchema> {}

// Preferences DTOs
export interface ChatPreferences {
  recipient?: string | null;
  child_age?: string | null;
  age?: string | null;
  players?: string | string[] | null;
  duration?: string | string[] | null;
  experience?: string | string[] | null; // Puede ser string o array cuando se pasan todas las opciones
  feeling?: string | string[] | null;
  theme?: string | string[] | null;
  budget?: string | ('<20' | '20-30' | '30-45' | '45+')[] | null;
  additional?: string | null;
}

export const savePreferencesSchema = yup.object({
  session_id: yup.string().required(),
  recipient: yup.string().nullable().optional(),
  child_age: yup.string().nullable().optional(),
  age: yup.string().nullable().optional(),
  players: yup.mixed<string | string[]>().nullable().optional(),
  duration: yup.mixed<string | string[]>().nullable().optional(),
  experience: yup.mixed<string | string[]>().nullable().optional(), // Puede ser string o array cuando se pasan todas las opciones
  feeling: yup.mixed<string | string[]>().nullable().optional(),
  theme: yup.mixed<string | string[]>().nullable().optional(),
  budget: yup.mixed<string | string[]>().nullable().optional(),
  additional: yup.string().nullable().optional(),
});

export interface SavePreferencesDTO extends yup.InferType<typeof savePreferencesSchema> {}

// Recommendations DTOs
export const saveRecommendationsSchema = yup.object({
  session_id: yup.string().required(),
  game_names: yup.array().of(yup.string()).required(),
  products: yup.array().of(yup.object()).required(),
});

export interface SaveRecommendationsDTO extends yup.InferType<typeof saveRecommendationsSchema> {}
