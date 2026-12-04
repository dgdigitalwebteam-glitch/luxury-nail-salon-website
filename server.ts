import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/services',
  '/pricing',
  '/gallery',
  '/book',
  '/courses',
  '/testimonials',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value: string): string {
  return escapeHtml(value);
}

function getBaseUrl(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n'),
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const urlEntries = PUBLIC_ROUTES.map((route) => {
      const priority = route === '/' ? '1.0' : route === '/book' ? '0.9' : '0.8';
      return [
        '  <url>',
        `    <loc>${escapeXml(`${baseUrl}${route}`)}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        '    <changefreq>weekly</changefreq>',
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    }).join('\n');

    res.type('application/xml').send(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        urlEntries,
        '</urlset>',
      ].join('\n'),
    );
  });

  app.post('/api/notifications/booking', async (req, res) => {
    try {
      const {
        referenceNumber,
        customerName,
        email,
        serviceTitle,
        preferredDate,
        preferredTime,
        businessName,
        whatsappNumber,
      } = req.body ?? {};

      if (
        typeof referenceNumber !== 'string' ||
        typeof customerName !== 'string' ||
        typeof email !== 'string' ||
        typeof serviceTitle !== 'string' ||
        typeof preferredDate !== 'string' ||
        typeof preferredTime !== 'string'
      ) {
        return res.status(400).json({ error: 'Invalid booking notification payload.' });
      }

      const cleanWaDigits =
        typeof whatsappNumber === 'string' ? whatsappNumber.replace(/[^\d]/g, '') : '';
      const waMessage = [
        `Hello ${typeof businessName === 'string' && businessName ? businessName : 'Studio Team'},`,
        `I have submitted an appointment request (${referenceNumber}).`,
        `Name: ${customerName}`,
        `Treatment: ${serviceTitle}`,
        `Date & Time: ${preferredDate} at ${preferredTime}`,
      ].join('\n');
      const whatsappUrl = cleanWaDigits
        ? `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(waMessage)}`
        : `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

      const resendKey = process.env.RESEND_API_KEY;
      const fromEmail = process.env.BOOKING_FROM_EMAIL;

      if (resendKey && fromEmail && email.includes('@')) {
        const emailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [email],
            subject: `Appointment Request Received — ${referenceNumber}`,
            html: `
              <div style="font-family: Georgia, serif; background: #FAF7F2; color: #25211F; padding: 32px; max-width: 560px;">
                <h2 style="color: #7A1F3D; margin-top: 0;">Appointment Request Received</h2>
                <p>Dear ${escapeHtml(customerName)},</p>
                <p>Your reservation request with <strong>${escapeHtml(String(businessName || 'our studio'))}</strong> has been saved and is currently <strong>Pending</strong> confirmation.</p>
                <p><strong>Reference:</strong> ${escapeHtml(referenceNumber)}<br/>
                <strong>Treatment:</strong> ${escapeHtml(serviceTitle)}<br/>
                <strong>Requested Slot:</strong> ${escapeHtml(preferredDate)} at ${escapeHtml(preferredTime)}</p>
              </div>
            `,
          }),
        });

        if (!emailResponse.ok) {
          return res.status(200).json({
            emailStatus: 'provider_error',
            whatsappUrl,
          });
        }

        return res.status(200).json({
          emailStatus: 'sent',
          whatsappUrl,
        });
      }

      return res.status(200).json({
        emailStatus: 'not_configured',
        whatsappUrl,
      });
    } catch (error) {
      console.error('Notification error:', error);
      return res.status(500).json({ error: 'Unable to prepare notification.' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        return res.sendFile(indexPath);
      }
      return res.status(404).send('Build output not found.');
    });
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
