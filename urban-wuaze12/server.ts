import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  appendChatMessage,
  createChatThread,
  createCustomerRequest,
  createEmailInquiry,
  createProduct,
  deleteCategory,
  deleteProduct,
  getAdminCredentialRecord,
  getAllChatThreads,
  getAllEmailInquiries,
  getAllRequests,
  getCatalog,
  getChatThread,
  getProductBySlug,
  getRequestTrackingSummary,
  saveInitialAdminCredential,
  updateCustomerRequest,
  updateProduct,
  upsertCategory,
} from './server/db.ts';
import type { RequestStatus } from './src/types.ts';
import {
  SUPABASE_PROJECT_ID,
  SUPABASE_URL,
  supabase,
  syncChatMessageToSupabase,
  syncChatThreadToSupabase,
  syncInquiryToSupabase,
  syncRequestToSupabase,
} from './server/supabase.ts';

dotenv.config();

const PORT = 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_EXT[file.mimetype] || '.png';
    const randomName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, randomName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_EXT[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only PNG, JPG, WEBP, or SVG images under 5MB are allowed.'));
    }
  },
});

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPasswordSafe(password: string, storedHashHex: string, salt: string): boolean {
  const candidate = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(storedHashHex, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function verifyEnvPasscodeSafe(input: string, envPasscode: string): boolean {
  const a = Buffer.from(crypto.createHash('sha256').update(input).digest());
  const b = Buffer.from(crypto.createHash('sha256').update(envPasscode).digest());
  return crypto.timingSafeEqual(a, b);
}

function issueAdminToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 12,
  });
  const encoded = Buffer.from(payload).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

function isValidStatus(status: unknown): status is RequestStatus {
  return (
    status === 'New Request' ||
    status === 'Under Review' ||
    status === 'Quotation Sent' ||
    status === 'Confirmed' ||
    status === 'Completed'
  );
}

function generateTrackingCode(): string {
  const randomDigits = crypto.randomInt(1000, 9999);
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `UW-2027-${randomDigits}${suffix}`;
}

function sanitizeShortString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Serve uploaded reference images with strict path confinement and sandbox headers
  app.get('/uploads/:filename', (req, res) => {
    const rawName = path.basename(req.params.filename || '');
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.sendFile(resolved);
  });

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Supabase Connection Status
  app.get('/api/supabase/status', async (_req, res) => {
    try {
      const { error } = await supabase.from('requests').select('count', { count: 'exact', head: true });
      if (error) {
        const isMissingTable =
          error.message.includes('PGRST205') ||
          error.message.toLowerCase().includes('schema cache') ||
          error.code === '42P01';
        res.json({
          connected: true,
          projectId: SUPABASE_PROJECT_ID,
          url: SUPABASE_URL,
          tablesReady: !isMissingTable,
          message: isMissingTable
            ? 'Connected to Supabase project bywnprklficqmfkjhivf! Tables (requests, inquiries, chat_threads, chat_messages) need to be created in your Supabase SQL Editor using supabase_schema.sql.'
            : 'Connected to Supabase project bywnprklficqmfkjhivf and ready to receive submissions!',
          error: error.message,
        });
        return;
      }
      res.json({
        connected: true,
        projectId: SUPABASE_PROJECT_ID,
        url: SUPABASE_URL,
        tablesReady: true,
        message: 'Connected to Supabase project bywnprklficqmfkjhivf. All tables are ready!',
      });
    } catch (err: any) {
      res.json({
        connected: false,
        projectId: SUPABASE_PROJECT_ID,
        url: SUPABASE_URL,
        tablesReady: false,
        error: err?.message || 'Failed to connect to Supabase',
      });
    }
  });

  // Public Catalog
  app.get('/api/catalog', (req, res) => {
    const collection = typeof req.query.collection === 'string' ? req.query.collection : undefined;
    const subcategory = typeof req.query.subcategory === 'string' ? req.query.subcategory : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    res.json(getCatalog({ collection, subcategory, q }));
  });

  app.get('/api/products/:slug', (req, res) => {
    const result = getProductBySlug(req.params.slug);
    if (!result) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    res.json(result);
  });

  // Reference artwork / logo upload
  app.post('/api/uploads', (req, res) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err.message || 'Upload failed' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'No image file provided' });
        return;
      }
      res.status(201).json({ url: `/uploads/${req.file.filename}` });
    });
  });

  // Customer Request Submission
  app.post('/api/requests', (req, res) => {
    const body = req.body || {};
    const fullName = sanitizeShortString(body.fullName, 120);
    const email = sanitizeShortString(body.email, 160);
    const phone = sanitizeShortString(body.phone, 60);
    const organization = sanitizeShortString(body.organization, 160);
    const customizationNotes = sanitizeShortString(body.customizationNotes, 2000);
    const message = sanitizeShortString(body.message, 2000);
    const items = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
    const attachmentUrls = Array.isArray(body.attachmentUrls)
      ? body.attachmentUrls
          .filter((u: unknown): u is string => typeof u === 'string' && u.startsWith('/uploads/'))
          .slice(0, 10)
      : [];

    if (!fullName || !email || !email.includes('@') || items.length === 0) {
      res.status(400).json({
        error: 'Please provide your full name, a valid email address, and at least one product.',
      });
      return;
    }

    const trackingCode = generateTrackingCode();
    const created = createCustomerRequest({
      trackingCode,
      fullName,
      email,
      phone,
      organization,
      items,
      customizationNotes,
      message,
      attachmentUrls,
    });

    // Sync submission to Supabase backend table 'requests'
    syncRequestToSupabase(created).catch((err) => {
      console.warn('[Supabase Sync] Request sync error:', err?.message || err);
    });

    res.status(201).json({
      trackingCode: created.trackingCode,
      request: created,
    });
  });

  // Public Request Status Tracker (PII-isolated summary)
  app.get('/api/requests/track/:code', (req, res) => {
    const code = sanitizeShortString(req.params.code, 40);
    if (!code) {
      res.status(400).json({ error: 'Tracking code is required.' });
      return;
    }
    const summary = getRequestTrackingSummary(code);
    if (!summary) {
      res.status(404).json({ error: 'No request found with that tracking code.' });
      return;
    }
    res.json(summary);
  });

  // Email Inquiry
  app.post('/api/inquiries/email', (req, res) => {
    const body = req.body || {};
    const name = sanitizeShortString(body.name, 120);
    const email = sanitizeShortString(body.email, 160);
    const organization = sanitizeShortString(body.organization, 160);
    const subject = sanitizeShortString(body.subject, 200) || 'Catalog Inquiry';
    const message = sanitizeShortString(body.message, 2500);

    if (!name || !email || !email.includes('@') || !message) {
      res.status(400).json({ error: 'Name, valid email address, and message are required.' });
      return;
    }

    const inquiry = createEmailInquiry({ name, email, organization, subject, message });

    // Sync submission to Supabase backend table 'inquiries'
    syncInquiryToSupabase(inquiry).catch((err) => {
      console.warn('[Supabase Sync] Inquiry sync error:', err?.message || err);
    });

    res.status(201).json({ ok: true, inquiry });
  });

  // Website Chatbox (Customer Routes)
  app.post('/api/chat/threads', (req, res) => {
    const body = req.body || {};
    const visitorName = sanitizeShortString(body.visitorName, 80) || 'Guest';
    const visitorEmail = sanitizeShortString(body.visitorEmail, 140);
    const initialMessage = sanitizeShortString(body.initialMessage, 1200);
    const threadId = `chat_${crypto.randomBytes(10).toString('hex')}`;
    const visitorToken = crypto.randomBytes(20).toString('hex');

    createChatThread({ threadId, visitorToken, visitorName, visitorEmail, initialMessage });
    const data = getChatThread(threadId, visitorToken);

    // Sync thread & initial message to Supabase backend tables
    syncChatThreadToSupabase({
      threadId,
      visitorToken,
      visitorName,
      visitorEmail,
      status: 'open',
    }).catch((err) => {
      console.warn('[Supabase Sync] Chat thread sync error:', err?.message || err);
    });

    if (initialMessage && data?.messages?.[0]) {
      syncChatMessageToSupabase(data.messages[0]).catch((err) => {
        console.warn('[Supabase Sync] Initial chat message sync error:', err?.message || err);
      });
    }

    res.status(201).json({ threadId, visitorToken, ...data });
  });

  app.get('/api/chat/threads/:threadId', (req, res) => {
    const visitorToken =
      typeof req.headers['x-visitor-token'] === 'string' ? req.headers['x-visitor-token'] : '';
    const data = getChatThread(req.params.threadId, visitorToken);
    if (!data) {
      res.status(404).json({ error: 'Chat thread not found.' });
      return;
    }
    res.json(data);
  });

  app.post('/api/chat/threads/:threadId/messages', (req, res) => {
    const visitorToken =
      typeof req.headers['x-visitor-token'] === 'string' ? req.headers['x-visitor-token'] : '';
    const messageText = sanitizeShortString(req.body?.messageText, 1200);
    if (!messageText) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }
    const created = appendChatMessage(req.params.threadId, 'customer', messageText, visitorToken);
    if (!created) {
      res.status(403).json({ error: 'Unable to post message to this thread.' });
      return;
    }

    // Sync customer message to Supabase backend table 'chat_messages'
    syncChatMessageToSupabase(created).catch((err) => {
      console.warn('[Supabase Sync] Customer chat message sync error:', err?.message || err);
    });

    res.status(201).json({ message: created });
  });

  // Admin Auth Routes
  app.get('/api/admin/auth-status', (_req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const record = getAdminCredentialRecord();
    res.json({
      configuredViaEnv: envPasscode.length > 0,
      initialized: envPasscode.length > 0 || Boolean(record),
    });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(403).json({ error: 'Admin passcode is managed via environment configuration.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Please choose an admin password of at least 8 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    const saved = saveInitialAdminCredential(hash, salt);
    if (!saved) {
      res.status(409).json({ error: 'Admin access has already been claimed. Please sign in.' });
      return;
    }
    res.status(201).json({ token: issueAdminToken() });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (envPasscode.length > 0) {
      if (!verifyEnvPasscodeSafe(password, envPasscode)) {
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }
      res.json({ token: issueAdminToken() });
      return;
    }

    const record = getAdminCredentialRecord();
    if (!record) {
      res.status(400).json({ error: 'Admin password not initialized yet.' });
      return;
    }
    if (!verifyPasswordSafe(password, record.password_hash, record.password_salt)) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }
    res.json({ token: issueAdminToken() });
  });

  // Protected Admin Routes
  app.get('/api/admin/requests', requireAdmin, (_req, res) => {
    res.json({ requests: getAllRequests() });
  });

  app.patch('/api/admin/requests/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid request ID.' });
      return;
    }
    const status = req.body?.status;
    if (status !== undefined && !isValidStatus(status)) {
      res.status(400).json({ error: 'Invalid request status.' });
      return;
    }
    const adminNotes =
      req.body?.adminNotes !== undefined ? sanitizeShortString(req.body.adminNotes, 2000) : undefined;
    const updated = updateCustomerRequest(id, { status, adminNotes });
    if (!updated) {
      res.status(404).json({ error: 'Request not found.' });
      return;
    }
    res.json({ request: updated });
  });

  app.get('/api/admin/chats', requireAdmin, (_req, res) => {
    res.json({ threads: getAllChatThreads() });
  });

  app.post('/api/admin/chats/:threadId/reply', requireAdmin, (req, res) => {
    const messageText = sanitizeShortString(req.body?.messageText, 1200);
    if (!messageText) {
      res.status(400).json({ error: 'Reply message cannot be empty.' });
      return;
    }
    const msg = appendChatMessage(req.params.threadId, 'admin', messageText);
    if (!msg) {
      res.status(404).json({ error: 'Chat thread not found.' });
      return;
    }

    // Sync staff reply to Supabase backend table 'chat_messages'
    syncChatMessageToSupabase(msg).catch((err) => {
      console.warn('[Supabase Sync] Staff reply sync error:', err?.message || err);
    });

    res.status(201).json({ message: msg });
  });

  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    res.json({ inquiries: getAllEmailInquiries() });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const b = req.body || {};
    const name = sanitizeShortString(b.name, 120);
    const slug =
      sanitizeShortString(b.slug, 120) ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
        '-' +
        crypto.randomBytes(2).toString('hex');
    if (!name || !b.collection || !b.subcategorySlug) {
      res.status(400).json({ error: 'Product name, collection, and subcategory are required.' });
      return;
    }
    const created = createProduct({
      slug,
      name,
      collection: b.collection,
      subcategorySlug: b.subcategorySlug,
      description: sanitizeShortString(b.description, 1500) || 'Premium Urban Wuaze garment.',
      priceUsd: Number(b.priceUsd) > 0 ? Number(b.priceUsd) : 49.99,
      rating: 4.9,
      reviewCount: 1,
      silhouette: b.silhouette || 'hoodie',
      graphicStyle: b.graphicStyle || 'script',
      colors: Array.isArray(b.colors) && b.colors.length > 0 ? b.colors : [{ name: 'Jet Black', hex: '#18181B' }],
      sizes: Array.isArray(b.sizes) && b.sizes.length > 0 ? b.sizes : ['S', 'M', 'L', 'XL'],
      material: sanitizeShortString(b.material, 200) || '420gsm Organic Cotton Fleece',
      minQuantity: Math.max(1, Number(b.minQuantity) || 1),
      customizable: b.customizable !== false,
      isBestseller: Boolean(b.isBestseller),
      bestsellerOrder: 50,
      lifestyleImage: typeof b.lifestyleImage === 'string' && b.lifestyleImage ? b.lifestyleImage : null,
    });
    res.status(201).json({ product: created });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const updated = updateProduct(id, req.body || {});
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const ok = deleteProduct(id);
    if (!ok) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const b = req.body || {};
    if (!b.title || !b.collectionKey || !b.slug) {
      res.status(400).json({ error: 'Title, slug, and collectionKey are required.' });
      return;
    }
    const category = upsertCategory({
      id: b.id ? Number(b.id) : undefined,
      slug: sanitizeShortString(b.slug, 100),
      title: sanitizeShortString(b.title, 120),
      collectionKey: b.collectionKey,
      description: sanitizeShortString(b.description, 400),
      imageUrl: sanitizeShortString(b.imageUrl, 300) || '/src/assets/images/collection_group_hoodies_1795865133280.jpg',
      sortOrder: Number(b.sortOrder) || 20,
    });
    res.status(201).json({ category });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    const ok = deleteCategory(id);
    if (!ok) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Vite middleware in development, static dist serving in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Urban Wuaze server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Urban Wuaze server:', err);
  process.exit(1);
});
