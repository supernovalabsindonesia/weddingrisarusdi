import { z } from 'zod';

export const rsvpSubmissionSchema = z.object({
  guest_name: z
    .string()
    .trim()
    .min(2, 'Nama minimal 2 karakter')
    .max(100, 'Nama maksimal 100 karakter'),
  attendance_status: z.enum(['HADIR', 'TIDAK_HADIR', 'RAGU']),
  guest_count: z.number().int().min(1, 'Minimal 1 tamu').max(5, 'Maksimal 5 tamu'),
  character_badge: z.enum(['GIYU', 'SHINOBU', 'BOTH']),
  message: z
    .string()
    .trim()
    .min(2, 'Ucapan minimal 2 karakter')
    .max(500, 'Ucapan maksimal 500 karakter'),
});

export type RsvpSubmissionInput = z.infer<typeof rsvpSubmissionSchema>;

export interface RsvpWishRecord {
  id: string;
  guest_name: string;
  attendance_status: 'HADIR' | 'TIDAK_HADIR' | 'RAGU';
  guest_count: number;
  character_badge: 'GIYU' | 'SHINOBU' | 'BOTH';
  message: string;
  created_at: string;
}
