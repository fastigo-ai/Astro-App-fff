import { ISupportTicket, ISupportTicketMessage } from '../../shared/db/dbStore';
import { emitToInbox, emitToRoom } from '../../shared/services/realtimeWs.service';
import { supportRepository } from './support.repository';

export const supportService = {
  async createTicket(params: {
    userId?: string;
    phone: string;
    userName?: string;
    category?: string;
    doctorCategory?: string;
    subject: string;
    priority?: string;
    messageText: string;
  }) {
    const allowedCategories: Array<ISupportTicket['category']> = [
      'payment',
      'medical',
      'classes',
      'general',
      'parenting',
    ];
    const validCategory: ISupportTicket['category'] = allowedCategories.includes(
      params.category as any
    )
      ? (params.category as ISupportTicket['category'])
      : 'general';

    const allowedPriorities: Array<ISupportTicket['priority']> = ['normal', 'high', 'urgent'];
    const validPriority: ISupportTicket['priority'] = allowedPriorities.includes(
      params.priority as any
    )
      ? (params.priority as ISupportTicket['priority'])
      : 'normal';

    const now = new Date().toISOString();
    const senderDisplayName = (params.userName || 'Astro Parent').trim();

    const firstMsg: ISupportTicketMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      sender: 'user',
      senderName: senderDisplayName,
      text: params.messageText,
      createdAt: now,
    };

    const docCategory = (
      params.doctorCategory ||
      (validCategory === 'medical'
        ? 'gynecologist'
        : validCategory === 'parenting'
          ? 'pediatrician'
          : 'general')
    )
      .trim()
      .toLowerCase();

    const ticketId = `ticket_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newTicket: ISupportTicket & { doctorCategory?: string; assignedDoctorPhone?: string | null } = {
      _id: ticketId,
      userId: (params.userId || `usr_${params.phone}`).trim(),
      userPhone: params.phone,
      userName: senderDisplayName,
      category: validCategory,
      doctorCategory: docCategory,
      subject: params.subject,
      status: 'open',
      priority: validPriority,
      messages: [firstMsg],
      assignedAdmin: null,
      assignedDoctorPhone: null,
      createdAt: now,
      updatedAt: now,
    };

    const saved = await supportRepository.create(newTicket);
    emitToInbox('inbox:support', 'NEW_TICKET', saved);
    emitToInbox(`inbox:doctor:${docCategory}`, 'NEW_TICKET', saved);
    emitToInbox('inbox:doctor:all', 'NEW_TICKET', saved);
    return saved;
  },

  getUserTickets(targetPhone: string, targetUserId: string) {
    let userTickets = supportRepository.findAll();
    if (targetPhone || targetUserId) {
      userTickets = userTickets.filter((t) => {
        const matchPhone = targetPhone ? t.userPhone === targetPhone : false;
        const matchUser = targetUserId ? t.userId === targetUserId : false;
        return matchPhone || matchUser;
      });
    }

    return [...userTickets].sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt).getTime() -
        new Date(a.updatedAt || a.createdAt).getTime()
    );
  },

  getTicketById(ticketId: string) {
    return supportRepository.findTicketById(ticketId);
  },

  async addUserReply(ticketId: string, replyText: string, senderName?: string) {
    const ticket = supportRepository.findTicketById(ticketId);
    if (!ticket) return null;

    const now = new Date().toISOString();
    const userReply: ISupportTicketMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      sender: 'user',
      senderName: (senderName || ticket.userName || 'Astro Parent').trim(),
      text: replyText,
      createdAt: now,
    };

    const updatedMessages = [...(ticket.messages || []), userReply];
    const nextStatus = ticket.status === 'resolved' ? 'open' : ticket.status;

    const updated = await supportRepository.updateById(ticket._id, {
      messages: updatedMessages,
      status: nextStatus,
      updatedAt: now,
    });
    if (updated) {
      emitToRoom(`support:${ticket._id}`, 'NEW_MESSAGE', { ticketId: ticket._id, message: userReply, ticket: updated });
      emitToInbox('inbox:support', 'TICKET_UPDATED', updated);
      emitToInbox('inbox:doctor:all', 'TICKET_UPDATED', updated);
    }
    return updated;
  },

  adminListTickets(
    status?: string,
    category?: string,
    staffUser?: { role?: string; phone?: string; specialty?: string }
  ) {
    let filtered = supportRepository.findAll();
    if (status) filtered = filtered.filter((t) => t.status === status);
    if (category) filtered = filtered.filter((t) => t.category === category);

    if (staffUser?.role === 'doctor') {
      const docSpec = (staffUser.specialty || 'general').trim().toLowerCase();
      filtered = filtered.filter((t: any) => {
        if (t.assignedDoctorPhone && t.assignedDoctorPhone === staffUser.phone) return true;
        if (!t.assignedDoctorPhone) {
          const tCat = (t.doctorCategory || 'general').toLowerCase();
          return docSpec === 'general' || tCat === docSpec || tCat === 'general' || t.category === 'medical';
        }
        return false;
      });
    }

    return [...filtered].sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt).getTime() -
        new Date(a.updatedAt || a.createdAt).getTime()
    );
  },

  async adminReplyTicket(
    ticketId: string,
    replyText: string,
    effectiveAdminNameInput?: string,
    staffPhone?: string
  ) {
    const ticket: any = supportRepository.findTicketById(ticketId);
    if (!ticket) return null;

    const now = new Date().toISOString();
    const effectiveAdminName = (
      effectiveAdminNameInput ||
      ticket.assignedAdmin ||
      'AstroBaby Specialist'
    ).trim();

    const adminMessage: ISupportTicketMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      sender: 'admin',
      senderName: effectiveAdminName,
      text: replyText,
      createdAt: now,
    };

    const updated = await supportRepository.updateById(ticket._id, {
      messages: [...(ticket.messages || []), adminMessage],
      status: 'in_progress',
      assignedAdmin: effectiveAdminName,
      ...(staffPhone && !ticket.assignedDoctorPhone ? { assignedDoctorPhone: staffPhone } : {}),
      updatedAt: now,
    } as any);

    if (updated) {
      emitToRoom(`support:${ticket._id}`, 'NEW_MESSAGE', { ticketId: ticket._id, message: adminMessage, ticket: updated });
      emitToInbox('inbox:support', 'TICKET_UPDATED', updated);
      emitToInbox('inbox:doctor:all', 'TICKET_UPDATED', updated);
    }
    return updated;
  },

  async claimTicket(ticketId: string, staffName: string, staffPhone: string) {
    const ticket: any = supportRepository.findTicketById(ticketId);
    if (!ticket) return null;
    const updated = await supportRepository.updateById(ticket._id, {
      assignedAdmin: staffName,
      assignedDoctorPhone: staffPhone,
      status: ticket.status === 'open' ? 'in_progress' : ticket.status,
      updatedAt: new Date().toISOString(),
    } as any);
    if (updated) {
      emitToRoom(`support:${ticket._id}`, 'THREAD_CLAIMED', updated);
      emitToInbox('inbox:support', 'TICKET_UPDATED', updated);
      emitToInbox('inbox:doctor:all', 'TICKET_UPDATED', updated);
    }
    return updated;
  },

  async adminUpdateStatus(
    ticketId: string,
    status: ISupportTicket['status'],
    assignedAdmin?: string | null,
    expertPhone?: string | null
  ) {
    const ticket = supportRepository.findTicketById(ticketId);
    if (!ticket) return null;

    const updatePayload: Partial<ISupportTicket> = {
      status,
      updatedAt: new Date().toISOString(),
    };

    if (assignedAdmin !== undefined) {
      updatePayload.assignedAdmin = assignedAdmin ? String(assignedAdmin).trim() : null;
    }

    if (expertPhone !== undefined) {
      updatePayload.expertPhone = expertPhone ? String(expertPhone).trim() : null;
    }

    return supportRepository.updateById(ticket._id, updatePayload);
  },
};

