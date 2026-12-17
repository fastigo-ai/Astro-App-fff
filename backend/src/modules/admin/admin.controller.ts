import { Request, Response } from 'express';
import { adminService } from './admin.service';

export const adminController = {
  getStats: async (req: Request, res: Response) => {
    try {
      const data = adminService.getStats();
      return res.status(200).json({ success: true, data });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  getUsers: async (req: Request, res: Response) => {
    try {
      const enrichedUsers = adminService.getUsers();
      return res.status(200).json({
        success: true,
        count: enrichedUsers.length,
        data: enrichedUsers,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  grantUser: async (req: Request, res: Response) => {
    try {
      const { phone, programId, tierName, durationMonths = 6, amount = 0 } = req.body;
      if (!phone || !programId) {
        return res.status(400).json({
          success: false,
          error: 'Phone number and programId are required',
        });
      }

      const subRecord = await adminService.grantUserSubscription({
        phone,
        programId,
        tierName,
        durationMonths,
        amount,
      });

      return res.status(200).json({
        success: true,
        message: `Subscription successfully granted to ${phone}`,
        data: subRecord,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  revokeUser: async (req: Request, res: Response) => {
    try {
      const { phone } = req.body;
      if (!phone) {
        return res.status(400).json({ success: false, error: 'Phone number is required' });
      }

      const updatedCount = await adminService.revokeUserSubscription(phone);
      return res.status(200).json({
        success: true,
        message: `Revoked ${updatedCount} active subscription(s) for ${phone}`,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  getPayments: async (req: Request, res: Response) => {
    try {
      const payments = adminService.getPayments();
      return res.status(200).json({
        success: true,
        count: payments.length,
        data: payments,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  getCoupons: async (req: Request, res: Response) => {
    try {
      const coupons = adminService.getCoupons();
      return res.status(200).json({ success: true, data: coupons });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  createCoupon: async (req: Request, res: Response) => {
    try {
      const { code, discountValue } = req.body;
      if (!code || !discountValue) {
        return res.status(400).json({
          success: false,
          error: 'Coupon code and discountValue are required',
        });
      }
      const newCoupon = await adminService.createCoupon(req.body);
      return res.status(201).json({ success: true, data: newCoupon });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  deleteCoupon: async (req: Request, res: Response) => {
    try {
      await adminService.deleteCoupon(req.params.id as string);
      return res.status(200).json({ success: true, message: 'Coupon deleted' });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  verifyCoupon: async (req: Request, res: Response) => {
    try {
      const { code, orderAmount } = req.body;
      if (!code) {
        return res.status(400).json({ success: false, error: 'Coupon code required' });
      }
      const result = adminService.verifyCoupon(code, orderAmount);
      if (result.status !== 200) {
        return res.status(result.status).json({ success: false, error: result.error });
      }
      return res.status(200).json({ success: true, data: result.data });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  getDispatches: async (req: Request, res: Response) => {
    try {
      const dispatches = adminService.getDispatches();
      return res.status(200).json({ success: true, data: dispatches });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  createDispatch: async (req: Request, res: Response) => {
    try {
      const { phone, kitName } = req.body;
      if (!phone || !kitName) {
        return res.status(400).json({ success: false, error: 'Phone and kitName are required' });
      }
      const newDispatch = await adminService.createDispatch(req.body);
      return res.status(201).json({ success: true, data: newDispatch });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  updateDispatch: async (req: Request, res: Response) => {
    try {
      const updated = await adminService.updateDispatch(req.params.id as string, req.body);
      return res.status(200).json({ success: true, data: updated });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  getBroadcasts: async (req: Request, res: Response) => {
    try {
      const list = adminService.getBroadcasts();
      return res.status(200).json({ success: true, data: list });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  createBroadcast: async (req: Request, res: Response) => {
    try {
      const { title, message, targetAudience = 'all' } = req.body;
      if (!title || !message) {
        return res.status(400).json({ success: false, error: 'Title and message are required' });
      }
      const broadcast = await adminService.createBroadcast(title, message, targetAudience);
      return res.status(201).json({
        success: true,
        message: 'Notification broadcasted to app users successfully',
        data: broadcast,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  assignRole: async (req: Request, res: Response) => {
    try {
      const { phone, role, assignedCourses } = req.body;
      if (!phone || !role) {
        return res.status(400).json({
          success: false,
          error: 'Phone and role are required',
        });
      }

      const result = await adminService.assignRole(
        phone,
        role,
        Array.isArray(assignedCourses) ? assignedCourses : undefined
      );
      if (result.status !== 200) {
        return res.status(result.status).json({
          success: false,
          error: result.error,
        });
      }

      return res.status(200).json({
        success: true,
        data: result.data,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  createStaff: async (req: Request, res: Response) => {
    try {
      const { phone, name, role, assignedCourses, specialty } = req.body;
      if (!phone || !name || !role) {
        return res.status(400).json({
          success: false,
          error: 'name, phone, and role are required',
        });
      }
      const result = await adminService.createOrUpdateStaff({
        phone,
        name,
        role,
        assignedCourses: Array.isArray(assignedCourses) ? assignedCourses : [],
        specialty,
      });
      if (result.status !== 200) {
        return res.status(result.status).json({ success: false, error: result.error });
      }
      return res.status(200).json({ success: true, data: result.data });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  listStaff: async (_req: Request, res: Response) => {
    try {
      const data = adminService.listStaffMembers();
      return res.status(200).json({ success: true, count: data.length, data });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  listKicks: async (req: Request, res: Response) => {
    try {
      const phone = req.query.phone as string | undefined;
      const data = adminService.listPatientKicks({ phone });
      return res.status(200).json({
        success: true,
        count: data.length,
        data,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  getDeliveredBabies: async (req: Request, res: Response) => {
    try {
      const data = adminService.getDeliveredBabies();
      return res.status(200).json({
        success: true,
        count: data.length,
        data,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  createDeliveredBaby: async (req: Request, res: Response) => {
    try {
      let imageUrl = req.body.imageUrl;
      if (req.file) {
        // If file uploaded via multer diskStorage
        const host = req.get('host') || 'localhost:3000';
        const protocol = req.protocol || 'http';
        imageUrl = `${protocol}://${host}/uploads/babies/${req.file.filename}`;
      }

      const { babyName, parentsName, city, deliveryDate, deliveryType, testimonial, gender, weight } = req.body;

      if (!babyName || !parentsName || !city || !imageUrl) {
        return res.status(400).json({
          success: false,
          error: 'babyName, parentsName, city, and a photo (file or imageUrl) are required.',
        });
      }

      const baby = await adminService.createDeliveredBaby({
        babyName,
        parentsName,
        city,
        imageUrl,
        deliveryDate,
        deliveryType,
        testimonial,
        gender,
        weight,
      });

      return res.status(201).json({
        success: true,
        message: 'Delivered baby showcase added successfully!',
        data: baby,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  deleteDeliveredBaby: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ success: false, error: 'Baby ID is required' });
      }
      const deleted = await adminService.deleteDeliveredBaby(id as string);
      return res.status(200).json({
        success: true,
        message: 'Delivered baby showcase deleted successfully',
        deleted,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  listAstrologyConsultations: async (req: Request, res: Response) => {
    try {
      const { KundliCollection } = await import('../../shared/db/dbStore');
      let items = [...KundliCollection.read()].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
      if (req.user?.role === 'astrologer') {
        const myPhone = req.user.phone;
        const myName = req.user.name;
        items = items.filter((i: any) => {
          if (i.status === 'pending' && !i.assignedAstrologerPhone) return true;
          if (i.assignedAstrologerPhone && i.assignedAstrologerPhone === myPhone) return true;
          if (!i.assignedAstrologerPhone && myName && i.assignedAstrologer === myName) return true;
          return false;
        });
      }
      const pendingCount = items.filter((i) => i.status === 'pending').length;
      return res.status(200).json({ success: true, count: items.length, pendingCount, data: items });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  acceptAstrologyConsultation: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { zoomLink, astrologerNotes, astrologerName } = req.body || {};
      const { KundliCollection } = await import('../../shared/db/dbStore');
      const all = KundliCollection.read();
      const idx = all.findIndex((k) => k._id === id || k.id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Consultation not found' });

      const now = new Date().toISOString();
      const rec: any = all[idx];
      if (
        req.user?.role === 'astrologer' &&
        rec.assignedAstrologerPhone &&
        rec.assignedAstrologerPhone !== req.user.phone
      ) {
        return res.status(409).json({
          success: false,
          message: `Already claimed by ${rec.assignedAstrologer || 'another astrologer'}`,
        });
      }
      rec.status = 'accepted';
      rec.acceptedAt = now;
      rec.assignedAstrologer =
        astrologerName || req.user?.name || rec.assignedAstrologer || 'Acharya Vidyadhar Bhatt';
      if (req.user?.phone) {
        rec.assignedAstrologerPhone = req.user.phone;
      }
      if (zoomLink) rec.zoomLink = zoomLink;
      if (astrologerNotes) rec.astrologerNotes = astrologerNotes;
      rec.messages = [
        ...(rec.messages || []),
        {
          id: `msg_${Date.now()}`,
          sender: 'astrologer',
          senderName: rec.assignedAstrologer || 'Acharya Vidyadhar Bhatt',
          text: `Namaste! I have accepted your Astrology consultation.${zoomLink ? ' Your Zoom consultation link is ready below.' : ' Let us connect here in chat.'}`,
          zoomLink: zoomLink || undefined,
          timestamp: now,
        },
      ];
      rec.updatedAt = now;
      KundliCollection.write(all);
      const { broadcastAstrologyEvent } = await import('../../shared/services/astrologyWs.service');
      const { emitToRoom, emitToInbox } = await import('../../shared/services/realtimeWs.service');
      broadcastAstrologyEvent('CONSULTATION_UPDATED', rec);
      emitToRoom(`astrology:${id}`, 'CONSULTATION_UPDATED', rec);
      emitToInbox('inbox:astrologer', 'CONSULTATION_UPDATED', rec);
      return res.status(200).json({ success: true, data: rec });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  declineAstrologyConsultation: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { reassignTo, reason } = req.body || {};
      const { KundliCollection } = await import('../../shared/db/dbStore');
      const all = KundliCollection.read();
      const idx = all.findIndex((k) => k._id === id || k.id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Consultation not found' });

      const now = new Date().toISOString();
      const rec = all[idx];
      const decliner = (req as any).user?.name || rec.assignedAstrologer || 'Astrologer';
      rec.declinedBy = Array.from(new Set([...(rec.declinedBy || []), decliner]));
      rec.status = 'pending';
      rec.assignedAstrologer = reassignTo ? String(reassignTo).trim() : 'Unassigned (Reassigned)';
      rec.messages = [
        ...(rec.messages || []),
        {
          id: `msg_${Date.now()}`,
          sender: 'astrologer',
          senderName: 'AstroBaby Desk',
          text: `Consultation declined by ${decliner}${reason ? ` (${reason})` : ''} and forwarded to ${rec.assignedAstrologer}.`,
          timestamp: now,
        },
      ];
      rec.updatedAt = now;
      KundliCollection.write(all);
      const { broadcastAstrologyEvent } = await import('../../shared/services/astrologyWs.service');
      broadcastAstrologyEvent('CONSULTATION_UPDATED', rec);
      return res.status(200).json({ success: true, data: rec });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  updateAstrologyZoom: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { zoomLink } = req.body || {};
      if (!zoomLink) return res.status(400).json({ success: false, message: 'zoomLink is required' });
      const { KundliCollection } = await import('../../shared/db/dbStore');
      const all = KundliCollection.read();
      const idx = all.findIndex((k) => k._id === id || k.id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Consultation not found' });

      const now = new Date().toISOString();
      const rec = all[idx];
      rec.zoomLink = String(zoomLink).trim();
      if (rec.status === 'pending') rec.status = 'accepted';
      rec.messages = [
        ...(rec.messages || []),
        {
          id: `msg_${Date.now()}`,
          sender: 'astrologer',
          senderName: rec.assignedAstrologer || 'Acharya Vidyadhar Bhatt',
          text: 'Zoom consultation link has been scheduled for you. Tap below to join!',
          zoomLink: rec.zoomLink,
          timestamp: now,
        },
      ];
      rec.updatedAt = now;
      KundliCollection.write(all);
      const { broadcastAstrologyEvent } = await import('../../shared/services/astrologyWs.service');
      broadcastAstrologyEvent('CONSULTATION_UPDATED', rec);
      return res.status(200).json({ success: true, data: rec });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  uploadAstrologyPdf: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { KundliCollection } = await import('../../shared/db/dbStore');
      const all = KundliCollection.read();
      const idx = all.findIndex((k) => k._id === id || k.id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Consultation not found' });

      const rec = all[idx];
      if (!rec.withKundaliPdf) {
        return res.status(403).json({
          success: false,
          message: 'Astrologer PDF upload is disabled for Without Kundali PDF (₹2,100) plan.',
        });
      }

      let pdfUrl = req.body?.pdfUrl || '';
      const pdfName = req.file?.originalname || req.body?.pdfName || 'Kundali_Consultation_Report.pdf';

      if (req.file?.buffer) {
        try {
          const { cloudinary } = await import('../../shared/services/cloudinary.service');
          pdfUrl = await new Promise<string>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              {
                folder: 'astrobaby/kundali_pdfs',
                resource_type: 'raw',
                public_id: `kundali_${id}_${Date.now()}.pdf`,
              },
              (err, result) => {
                if (err || !result?.secure_url) return reject(err || new Error('Cloudinary upload failed'));
                resolve(result.secure_url);
              }
            );
            stream.end(req.file!.buffer);
          });
        } catch (cloudErr: any) {
          console.warn('[AstrologyPDF] Cloudinary fallback to local public/uploads:', cloudErr?.message);
          const fs = await import('fs');
          const path = await import('path');
          const uploadsDir = path.join(__dirname, '../../../public/uploads/kundali_pdfs');
          if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
          const safeName = `kundali_${id}_${Date.now()}.pdf`;
          fs.writeFileSync(path.join(uploadsDir, safeName), req.file.buffer);
          const host = req.get('host') || 'localhost:8000';
          pdfUrl = `${req.protocol}://${host}/uploads/kundali_pdfs/${safeName}`;
        }
      }

      if (!pdfUrl) {
        return res.status(400).json({ success: false, message: 'PDF file or pdfUrl is required' });
      }

      const now = new Date().toISOString();
      rec.kundliPdfUrl = pdfUrl;
      rec.status = 'ready';
      if (req.body?.notes) rec.astrologerNotes = req.body.notes;
      rec.messages = [
        ...(rec.messages || []),
        {
          id: `msg_${Date.now()}`,
          sender: 'astrologer',
          senderName: rec.assignedAstrologer || 'Acharya Vidyadhar Bhatt',
          text: `Your Astrology & Kundali Consultation PDF (${pdfName}) is ready!${req.body?.notes ? `\nNotes: ${req.body.notes}` : ''}`,
          pdfUrl,
          pdfName,
          timestamp: now,
        },
      ];
      rec.updatedAt = now;
      KundliCollection.write(all);
      const { broadcastAstrologyEvent } = await import('../../shared/services/astrologyWs.service');
      broadcastAstrologyEvent('CONSULTATION_UPDATED', rec);
      return res.status(200).json({ success: true, data: rec });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  replyAstrologyChat: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { text } = req.body || {};
      if (!text || !String(text).trim()) {
        return res.status(400).json({ success: false, message: 'Message text is required' });
      }
      const { KundliCollection } = await import('../../shared/db/dbStore');
      const all = KundliCollection.read();
      const idx = all.findIndex((k) => k._id === id || k.id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Consultation not found' });

      const now = new Date().toISOString();
      const rec = all[idx];
      rec.messages = [
        ...(rec.messages || []),
        {
          id: `msg_${Date.now()}`,
          sender: 'astrologer',
          senderName: rec.assignedAstrologer || 'Acharya Vidyadhar Bhatt',
          text: String(text).trim(),
          timestamp: now,
        },
      ];
      rec.updatedAt = now;
      KundliCollection.write(all);
      const { broadcastAstrologyEvent } = await import('../../shared/services/astrologyWs.service');
      const { emitToRoom, emitToInbox } = await import('../../shared/services/realtimeWs.service');
      broadcastAstrologyEvent('CONSULTATION_UPDATED', rec);
      emitToRoom(`astrology:${id}`, 'NEW_MESSAGE', {
        consultationId: id,
        message: rec.messages[rec.messages.length - 1],
        consultation: rec,
      });
      emitToInbox('inbox:astrologer', 'CONSULTATION_UPDATED', rec);
      return res.status(200).json({ success: true, data: rec });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },
};

