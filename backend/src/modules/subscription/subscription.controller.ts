import { Request, Response, NextFunction } from 'express';
import { subscriptionService } from './subscription.service';

export const subscriptionController = {
  getPlans: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      const phone = user?.phone || (req.query.phone as string) || '9366128220';
      const data = await subscriptionService.getPlans({
        phone,
        stage: req.query.stage as string | undefined,
        month: req.query.month ? Number(req.query.month) : undefined,
      });

      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  createRazorpayOrder: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { planId, tier, amount, month } = req.body;
      const user = req.user;
      const phone = user?.phone || req.body.phone || '9366128220';
      const userId = user?.id || 'usr_123';

      const data = await subscriptionService.createRazorpayOrder({
        planId,
        tier,
        amount,
        month,
        phone,
        userId,
      });

      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  verifyRazorpayPayment: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      const phone = user?.phone || req.body.phone || '9366128220';
      const userId = user?.id || 'usr_123';

      const result = await subscriptionService.verifyRazorpayPayment({
        ...req.body,
        phone,
        userId,
      });

      if (!result.valid) {
        return res.status(400).json({
          success: false,
          message: 'Invalid payment signature from Razorpay. Verification failed.',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Payment verified and subscription activated successfully',
        data: result.data,
      });
    } catch (error) {
      console.error('[Subscription] verifyRazorpayPayment error:', error);
      next(error);
    }
  },

  skipTrial: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || req.body.phone || '9366128220';
      const data = await subscriptionService.skipTrial(phone);

      return res.status(200).json({
        success: true,
        message: '3-day free trial activated successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  getPostNatalProfile: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = await subscriptionService.getPostNatalProfile(phone);
      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  savePostNatalProfile: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || req.body.phone || '9366128220';
      const { motherName, deliveryDate, deliveryType } = req.body;
      if (!motherName || !deliveryDate || !deliveryType) {
        return res.status(400).json({
          success: false,
          message: 'motherName, deliveryDate, and deliveryType are required',
        });
      }
      const data = await subscriptionService.savePostNatalProfile(phone, {
        motherName,
        deliveryDate,
        deliveryType,
      });
      return res.status(200).json({
        success: true,
        message: 'Post-natal profile saved successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  getProdigyProfile: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = await subscriptionService.getProdigyProfile(phone);
      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  saveProdigyProfile: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || req.body.phone || '9366128220';
      const { childName, childDob, selectedSlab, kitOption } = req.body;
      if (!childName || !selectedSlab) {
        return res.status(400).json({
          success: false,
          message: 'childName and selectedSlab are required',
        });
      }
      const data = await subscriptionService.saveProdigyProfile(phone, {
        childName: String(childName).trim(),
        childDob: childDob ? String(childDob).trim() : '',
        selectedSlab: String(selectedSlab).trim(),
        kitOption: kitOption === 'without_kit' ? 'without_kit' : 'with_kit',
      });
      return res.status(200).json({
        success: true,
        message: 'Prodigy profile saved successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  subscribe: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      const phone = user?.phone || req.body.phone || '9366128220';
      const userId = user?.id || 'usr_123';

      const subscription = await subscriptionService.subscribe({
        userId,
        phone,
        ...req.body,
      });

      return res.status(200).json({
        success: true,
        message: 'Subscription successfully activated',
        data: subscription,
      });
    } catch (error) {
      next(error);
    }
  },

  getStatus: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = await subscriptionService.getStatus(phone);

      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getProgramSchemes: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const programs = subscriptionService.getProgramSchemes(req.query.category as string | undefined);
      return res.status(200).json({
        success: true,
        count: programs.length,
        data: programs,
      });
    } catch (error) {
      next(error);
    }
  },

  getProgramSchemeById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const program = subscriptionService.getProgramSchemeById(id);

      if (!program) {
        return res.status(404).json({
          success: false,
          message: `Program scheme with ID ${id} not found`,
        });
      }

      return res.status(200).json({ success: true, data: program });
    } catch (error) {
      next(error);
    }
  },

  adminSaveProgramScheme: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id, title, category, tiers } = req.body;
      if (!id || !title || !category || !Array.isArray(tiers)) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: id, title, category, and tiers array are required',
        });
      }

      const { updated, programRecord } = subscriptionService.adminSaveProgramScheme(req.body);
      return res.status(200).json({
        success: true,
        message: updated
          ? 'Program scheme updated successfully'
          : 'New program scheme created successfully',
        data: programRecord,
      });
    } catch (error) {
      next(error);
    }
  },

  adminUpdateProgramScheme: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const updated = subscriptionService.adminUpdateProgramScheme(id, req.body);

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: `Program with ID ${id} not found`,
        });
      }

      return res.status(200).json({
        success: true,
        message: `Program scheme ${id} updated successfully`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  },

  adminDeleteProgramScheme: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const deleted = subscriptionService.adminDeleteProgramScheme(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: `Program scheme with ID ${id} not found`,
        });
      }

      return res.status(200).json({
        success: true,
        message: `Program scheme ${id} deleted successfully`,
      });
    } catch (error) {
      next(error);
    }
  },

  getInvoices: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '';
      if (!phone) {
        return res.status(400).json({ success: false, error: 'Phone number is required' });
      }
      const invoices = await subscriptionService.getInvoices(phone);
      return res.status(200).json({
        success: true,
        count: invoices.length,
        data: invoices,
      });
    } catch (error) {
      next(error);
    }
  },

  printInvoiceHtml: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '';
      const invoiceId = String(req.params.id || '');
      if (!phone) {
        return res.status(400).send('Phone number is required');
      }
      const invoices = await subscriptionService.getInvoices(phone);
      const inv = invoices.find((i) => i.id === invoiceId || i.invoiceNumber === invoiceId) || invoices[0];
      if (!inv) {
        return res.status(404).send('Invoice not found');
      }
      const esc = (v: any) =>
        String(v ?? '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      const paidDate = new Date(inv.paidAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      const expiryDate = inv.expiresAt
        ? new Date(inv.expiresAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : 'Lifetime / Active';

      const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Invoice ${esc(inv.invoiceNumber)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; margin: 0; padding: 24px; color: #0f172a; }
    .card { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 32px; box-shadow: 0 4px 20px rgba(15,23,42,0.06); }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 800; color: #1e1b4b; }
    .sub { font-size: 12px; color: #d97706; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; }
    .badge { background: #dcfce7; color: #15803d; font-weight: 800; font-size: 12px; padding: 5px 12px; border-radius: 999px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
    .label { font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase; margin-bottom: 4px; }
    .val { font-size: 14px; font-weight: 600; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { text-align: left; padding: 12px 8px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
    th { font-size: 11px; text-transform: uppercase; color: #64748b; }
    .right { text-align: right; }
    .total { font-size: 18px; font-weight: 800; color: #059669; }
    .btn { display: inline-block; margin-top: 16px; padding: 10px 18px; background: #1e1b4b; color: #fff; border: none; border-radius: 10px; font-weight: 700; cursor: pointer; }
    @media print { .no-print { display: none; } body { background: #fff; padding: 0; } .card { box-shadow: none; border: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="top">
      <div>
        <div class="sub">Digital Tax Invoice</div>
        <div class="brand">AstroBaby Garbh Sanskar</div>
        <div style="font-size:12px;color:#64748b;margin-top:4px;">Invoice No: <strong>${esc(inv.invoiceNumber)}</strong></div>
      </div>
      <div style="text-align:right;">
        <span class="badge">${esc(inv.status)}</span>
        <div style="font-size:12px;color:#64748b;margin-top:8px;">Date: ${esc(paidDate)}</div>
      </div>
    </div>
    <div class="grid">
      <div>
        <div class="label">Billed To</div>
        <div class="val">${esc(inv.customerName)}</div>
        <div style="font-size:13px;color:#475569;">${esc(inv.customerPhone)}</div>
      </div>
      <div>
        <div class="label">Payment Reference</div>
        <div style="font-size:13px;color:#475569;">Payment ID: ${esc(inv.paymentId)}</div>
        <div style="font-size:13px;color:#475569;">Order ID: ${esc(inv.orderId)}</div>
      </div>
    </div>
    <table>
      <thead>
        <tr><th>Course &amp; Plan</th><th>Validity</th><th class="right">Amount (INR)</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${esc(inv.programTitle)}</strong><br/><span style="font-size:12px;color:#64748b;">${esc(inv.planName)}</span></td>
          <td>${esc(expiryDate)}</td>
          <td class="right">₹${Number(inv.taxableAmount).toFixed(2)}</td>
        </tr>
        <tr><td colspan="2">CGST (9%)</td><td class="right">₹${Number(inv.cgst).toFixed(2)}</td></tr>
        <tr><td colspan="2">SGST (9%)</td><td class="right">₹${Number(inv.sgst).toFixed(2)}</td></tr>
        <tr><td colspan="2" class="total">Total Paid</td><td class="right total">₹${Number(inv.totalAmount).toFixed(2)}</td></tr>
      </tbody>
    </table>
    <div style="font-size:12px;color:#64748b;">This is a computer-generated digital invoice and does not require a physical signature.</div>
    <button class="btn no-print" onclick="window.print()">Download / Print PDF</button>
  </div>
</body>
</html>`;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(html);
    } catch (error) {
      next(error);
    }
  },
};

