import { createServerFn } from '@tanstack/react-start';
import { contactSchema, volunteerSchema } from './outreach';
export const submitContact = createServerFn({ method: 'POST' }).inputValidator((data: unknown) => contactSchema.parse(data)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.from('contact_submissions').insert({ name: data.name, email: data.email, message: data.message });
  if (error) return { ok: false, message: 'We could not save your message. Please try again or contact us on WhatsApp.' };
  return { ok: true, message: 'Your message has been saved for our team. Thank you for reaching out.' };
});
export const submitVolunteer = createServerFn({ method: 'POST' }).inputValidator((data: unknown) => volunteerSchema.parse(data)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.from('volunteer_submissions').insert({
    name: data.name,
    location: data.lga,
    skill: data.skill,
    contact: `Phone: ${data.phone}; WhatsApp: ${data.whatsappNumber}`,
  });
  if (error) return { ok: false, message: 'We could not save your application. Please try again or contact us on WhatsApp.' };
  return { ok: true, message: 'Your volunteer application has been saved. Thank you for choosing to serve.' };
});
