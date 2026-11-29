import { createClient } from '@supabase/supabase-js';
import type { CustomerRequest, EmailInquiry, ChatThread, ChatMessage } from '../src/types.ts';

export const SUPABASE_PROJECT_ID = 'bywnprklficqmfkjhivf';
export const SUPABASE_URL =
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  `https://${SUPABASE_PROJECT_ID}.supabase.co`;

export const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_ri7PPWQW_Og4cbMDlICUsw_HrOIp5Cd';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Syncs a customer request (quote, custom order, catalog inquiry) to Supabase table `requests`
 */
export async function syncRequestToSupabase(req: CustomerRequest) {
  try {
    const payload = {
      tracking_code: req.trackingCode,
      status: req.status || 'New Request',
      full_name: req.fullName,
      email: req.email,
      phone: req.phone || '',
      organization: req.organization || '',
      items: req.items,
      customization_notes: req.customizationNotes || '',
      message: req.message || '',
      attachment_urls: req.attachmentUrls || [],
      created_at: req.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from('requests').insert([payload]);
    if (error) {
      console.warn('[Supabase] Warning: requests table insert returned:', error.message);
      return { success: false, error: error.message };
    }
    console.log('[Supabase] Successfully saved request to Supabase:', req.trackingCode);
    return { success: true, data };
  } catch (err: any) {
    console.warn('[Supabase] Request sync error:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Syncs an email contact form inquiry to Supabase table `inquiries`
 */
export async function syncInquiryToSupabase(inquiry: EmailInquiry) {
  try {
    const payload = {
      name: inquiry.name,
      email: inquiry.email,
      organization: inquiry.organization || '',
      subject: inquiry.subject || 'Catalog Inquiry',
      message: inquiry.message,
      status: inquiry.status || 'New',
      created_at: inquiry.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from('inquiries').insert([payload]);
    if (error) {
      console.warn('[Supabase] Warning: inquiries table insert returned:', error.message);
      return { success: false, error: error.message };
    }
    console.log('[Supabase] Successfully saved inquiry to Supabase from:', inquiry.email);
    return { success: true, data };
  } catch (err: any) {
    console.warn('[Supabase] Inquiry sync error:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Syncs a visitor chat thread to Supabase table `chat_threads`
 */
export async function syncChatThreadToSupabase(input: {
  threadId: string;
  visitorToken?: string;
  visitorName: string;
  visitorEmail?: string;
  status?: string;
  createdAt?: string;
}) {
  try {
    const payload = {
      thread_id: input.threadId,
      visitor_token: input.visitorToken || '',
      visitor_name: input.visitorName || 'Guest',
      visitor_email: input.visitorEmail || '',
      status: input.status || 'open',
      created_at: input.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from('chat_threads').insert([payload]);
    if (error) {
      console.warn('[Supabase] Warning: chat_threads table insert returned:', error.message);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err: any) {
    console.warn('[Supabase] Chat thread sync error:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Syncs a visitor or admin chat message to Supabase table `chat_messages`
 */
export async function syncChatMessageToSupabase(msg: ChatMessage) {
  try {
    const payload = {
      thread_id: msg.threadId,
      sender_role: msg.senderRole,
      message_text: msg.messageText,
      created_at: msg.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from('chat_messages').insert([payload]);
    if (error) {
      console.warn('[Supabase] Warning: chat_messages table insert returned:', error.message);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err: any) {
    console.warn('[Supabase] Chat message sync error:', err.message);
    return { success: false, error: err.message };
  }
}
