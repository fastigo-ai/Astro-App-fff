import { getApiBaseUrl } from './constants';

export interface AdminUser {
  id?: string;
  phone: string;
  name?: string;
  role: 'user' | 'doctor' | 'astrologer' | 'course_master' | 'admin' | 'super_admin';
  assignedCourses?: string[];
  specialty?: string;
}

class ApiClient {
  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('astrobaby_admin_token');
    }
    return null;
  }

  private setToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('astrobaby_admin_token', token);
    }
  }

  private getRefreshToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('astrobaby_admin_refresh_token');
    }
    return null;
  }

  private setRefreshToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('astrobaby_admin_refresh_token', token);
    }
  }

  public clearAuth() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('astrobaby_admin_token');
      localStorage.removeItem('astrobaby_admin_refresh_token');
      localStorage.removeItem('astrobaby_admin_user');
    }
  }

  public getStoredUser(): AdminUser | null {
    if (typeof window !== 'undefined') {
      const data = localStorage.getItem('astrobaby_admin_user');
      if (data) {
        try {
          return JSON.parse(data);
        } catch {
          return null;
        }
      }
    }
    return null;
  }

  public setStoredUser(user: AdminUser) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('astrobaby_admin_user', JSON.stringify(user));
    }
  }

  private isRefreshing = false;

  private async request<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const baseUrl = getApiBaseUrl();
    const url = `${baseUrl}${endpoint}`;
    const token = this.getToken();

    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const json = await response.json().catch(() => ({}));

      if (!response.ok) {
        // If unauthorized and we have a refresh token, try refreshing
        if (response.status === 401 && !this.isRefreshing && endpoint !== '/auth/refresh' && endpoint !== '/auth/refresh-token' && endpoint !== '/auth/verify-otp') {
          const refreshToken = this.getRefreshToken();
          if (refreshToken) {
            try {
              this.isRefreshing = true;
              const refreshRes = await fetch(`${baseUrl}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
              });
              const refreshJson = await refreshRes.json();
              if (refreshRes.ok && refreshJson?.data?.accessToken) {
                this.setToken(refreshJson.data.accessToken);
                this.isRefreshing = false;
                // Retry original request with fresh token
                return this.request<T>(endpoint, options);
              }
            } catch (e) {
              console.warn('[API Auth] Refresh token attempt failed:', e);
            } finally {
              this.isRefreshing = false;
            }
          }

          // If refresh failed or unavailable, clear stale token so user re-authenticates cleanly
          if (typeof window !== 'undefined') {
            this.clearAuth();
          }
        }

        throw new Error(json.error || json.message || `Request failed with status ${response.status}`);
      }

      return json;
    } catch (err: any) {
      console.error(`[API Error] ${options.method || 'GET'} ${endpoint}:`, err.message);
      throw err;
    }
  }

  // ==========================
  // 1. Auth & Admin OTP
  // ==========================
  async sendOtp(phone: string) {
    return this.request<{ success: boolean; devOtp?: string; message?: string }>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  }

  async verifyOtp(phone: string, otp: string) {
    const res = await this.request<{
      success: boolean;
      data: {
        accessToken: string;
        refreshToken: string;
        user: { id: string; phone: string; name?: string; role: 'user' | 'admin' | 'super_admin' };
      };
    }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    });

    if (res?.data?.accessToken) {
      this.setToken(res.data.accessToken);
      if (res.data.refreshToken) {
        this.setRefreshToken(res.data.refreshToken);
      }
      this.setStoredUser(res.data.user);
    }
    return res;
  }

  // ==========================
  // 2. Dashboard Stats & Users
  // ==========================
  async getStats() {
    return this.request<{ success: boolean; data: Record<string, any> }>('/admin/stats');
  }

  async getUsers() {
    return this.request<{ success: boolean; count: number; data: any[] }>('/admin/users');
  }

  async assignRole(
    phone: string,
    role: 'user' | 'doctor' | 'astrologer' | 'course_master' | 'admin' | 'super_admin',
    assignedCourses?: string[]
  ) {
    return this.request('/admin/roles/assign', {
      method: 'POST',
      body: JSON.stringify({ phone, role, assignedCourses }),
    });
  }

  async listStaff() {
    return this.request<{ success: boolean; count: number; data: any[] }>('/admin/staff');
  }

  async createStaff(data: {
    phone: string;
    name?: string;
    role: 'doctor' | 'astrologer' | 'course_master' | 'admin';
    assignedCourses?: string[];
    specialty?: string;
  }) {
    return this.request<{ success: boolean; data: any }>('/admin/staff/create', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async grantUser(data: { phone: string; programId: string; tierName?: string; durationMonths?: number }) {
    return this.request('/admin/users/grant', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async revokeUser(phone: string) {
    return this.request('/admin/users/revoke', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  }

  // ==========================
  // 3. Courses & Lessons (LMS)
  // ==========================
  async listCourses() {
    return this.request<{ success: boolean; data: any[] }>('/courses');
  }

  async listCourseLessons(courseId: string) {
    return this.request<{ success: boolean; data: any[] }>(`/admin/courses/${courseId}/lessons`);
  }

  async createLesson(courseId: string, data: any) {
    return this.request(`/admin/courses/${courseId}/lessons`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateLesson(courseId: string, lessonId: string, data: any) {
    return this.request(`/admin/courses/${courseId}/lessons/${lessonId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteLesson(courseId: string, lessonId: string) {
    return this.request(`/admin/courses/${courseId}/lessons/${lessonId}`, {
      method: 'DELETE',
    });
  }

  async createCourse(data: any) {
    return this.request('/admin/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCourse(id: string, data: any) {
    return this.request(`/admin/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCourse(id: string) {
    return this.request(`/admin/courses/${id}`, {
      method: 'DELETE',
    });
  }

  // ==========================
  // 4. Daily Activities & Care Notes
  // ==========================
  async getDailySchedule(month: number, day: number, programId?: string) {
    const q = programId ? `&programId=${encodeURIComponent(programId)}` : '';
    return this.request<{ success: boolean; data: any }>(`/admin/activities/daily?month=${month}&day=${day}${q}`);
  }

  async saveDailySchedule(data: any) {
    return this.request('/admin/activities/daily', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getCourseActivities(programId: string) {
    return this.request<{ success: boolean; data: { programId: string; activities: any[] } }>(
      `/admin/activities/course?programId=${encodeURIComponent(programId)}`
    );
  }

  async saveCourseActivities(programId: string, activities: any[]) {
    return this.request('/admin/activities/course', {
      method: 'POST',
      body: JSON.stringify({ programId, activities }),
    });
  }

  async getCareNotes(month: number, day: number, programId = 'garbh_sanskar') {
    return this.request<{ success: boolean; data: any }>(`/admin/care-notes?month=${month}&day=${day}&programId=${encodeURIComponent(programId)}`);
  }

  async saveCareNotes(data: any) {
    return this.request('/admin/care-notes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ==========================
  // 5. Live Zoom Classes & Webinars
  // ==========================
  async listClasses() {
    return this.request<{ success: boolean; data: any[] }>('/admin/classes');
  }

  async createClass(data: {
    title: string;
    subtitle?: string;
    description?: string;
    mentorName: string;
    mentorRole?: string;
    startTime: string;
    durationMinutes: number;
    meetingUrl: string;
    programId?: string;
    category?: string;
    maxAttendees?: number;
    coverImageUrl?: string;
  }) {
    return this.request('/admin/classes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async publishRecording(classId: string, data: { videoUrl: string; durationMinutes?: number }) {
    return this.request(`/admin/classes/${classId}/publish-recording`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteClass(classId: string) {
    return this.request(`/admin/classes/${classId}`, {
      method: 'DELETE',
    });
  }

  // ==========================
  // 5. Recorded Masterclasses & Daily Videos
  // ==========================
  async listRecorded() {
    return this.request<{ success: boolean; data: any[] }>('/admin/recorded');
  }

  async createRecorded(data: {
    title: string;
    description: string;
    videoUrl: string;
    durationMinutes: number;
    mentorName: string;
    mentorRole?: string;
    category?: string;
    programId?: string;
    thumbnailUrl?: string;
  }) {
    return this.request('/admin/recorded', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteRecorded(id: string) {
    return this.request(`/admin/recorded/${id}`, {
      method: 'DELETE',
    });
  }

  // ==========================
  // 6. Support Tickets
  // ==========================
  async listTickets() {
    return this.request<{ success: boolean; data: any[] }>('/admin/support/tickets');
  }

  async replyTicket(ticketId: string, message: string) {
    return this.request(`/admin/support/tickets/${ticketId}/reply`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  async updateTicketStatus(
    ticketId: string,
    status: string,
    extra?: { assignedAdmin?: string; expertPhone?: string }
  ) {
    return this.request(`/admin/support/tickets/${ticketId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, ...(extra || {}) }),
    });
  }

  async claimTicket(ticketId: string, staffName?: string, staffPhone?: string) {
    return this.request<{ success: boolean; data: any }>(`/admin/support/tickets/${ticketId}/claim`, {
      method: 'POST',
      body: JSON.stringify(staffPhone ? { staffName, staffPhone } : {}),
    });
  }

  // ==========================
  // 7. Delivered Babies Showcase
  // ==========================
  async getDeliveredBabies() {
    return this.request<{ success: boolean; count: number; data: any[] }>('/admin/delivered-babies');
  }

  async createDeliveredBaby(payload: FormData | Record<string, any>) {
    const isFormData = payload instanceof FormData;
    return this.request('/admin/delivered-babies', {
      method: 'POST',
      body: isFormData ? payload : JSON.stringify(payload),
    });
  }

  async deleteDeliveredBaby(id: string) {
    return this.request(`/admin/delivered-babies/${id}`, {
      method: 'DELETE',
    });
  }

  // ==========================
  // 8. Content CMS (Stories, Audios, Safety, Remedies, Bump Frames, Dignitaries, Professors, FAQs, UI Config)
  // ==========================
  async getContentList(type: 'stories' | 'audios' | 'safety' | 'remedies' | 'bump-frames' | 'dignitaries' | 'professors' | 'faqs' | 'shlokas' | 'samvad' | 'doctor-school' | 'mama-guide' | 'recipes' | 'conception-poses') {
    if (type === 'faqs') {
      return this.request<{ success: boolean; data: any[] }>('/content/faqs?includePending=true');
    }
    return this.request<{ success: boolean; data: any[] }>(`/content/${type}`);
  }

  async createContentItem(type: 'stories' | 'audios' | 'safety' | 'remedies' | 'bump-frames' | 'dignitaries' | 'professors' | 'faqs' | 'shlokas' | 'samvad' | 'doctor-school' | 'mama-guide' | 'recipes' | 'conception-poses', payload: Record<string, any>) {
    return this.request(`/content/${type}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateContentItem(type: 'stories' | 'audios' | 'safety' | 'remedies' | 'bump-frames' | 'dignitaries' | 'professors' | 'faqs' | 'shlokas' | 'samvad' | 'doctor-school' | 'mama-guide' | 'recipes' | 'conception-poses', id: string, payload: Record<string, any>) {
    return this.request(`/content/${type}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async deleteContentItem(type: 'stories' | 'audios' | 'safety' | 'remedies' | 'bump-frames' | 'dignitaries' | 'professors' | 'faqs' | 'shlokas' | 'samvad' | 'doctor-school' | 'mama-guide' | 'recipes' | 'conception-poses', id: string) {
    return this.request(`/content/${type}/${id}`, {
      method: 'DELETE',
    });
  }

  async getUiConfig() {
    return this.request<{ success: boolean; data: Record<string, any> }>('/content/ui-config');
  }

  async updateUiConfig(payload: Record<string, any>) {
    return this.request<{ success: boolean; data: Record<string, any> }>('/content/ui-config', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  // ==========================
  // 9. Community, Reviews, Callbacks & Broadcasts
  // ==========================
  async getReviews(programId?: string) {
    const q = programId && programId !== 'all' ? `?programId=${encodeURIComponent(programId)}` : '';
    return this.request<{ success: boolean; data: any[]; stats?: { averageRating: number; totalReviews: number } }>(`/reviews${q}`);
  }

  async deleteReview(id: string) {
    return this.request(`/reviews/${id}`, {
      method: 'DELETE',
    });
  }

  async getContactInquiries() {
    return this.request<{ success: boolean; data: any[] }>('/contact');
  }

  async updateContactStatus(id: string, status: 'pending' | 'contacted' | 'resolved') {
    return this.request(`/contact/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async getBroadcasts() {
    return this.request<{ success: boolean; data: any[] }>('/admin/broadcasts');
  }

  async createBroadcast(payload: { title: string; message: string; type?: string }) {
    return this.request('/admin/broadcasts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async saveContentFormData(type: string, formData: FormData, id?: string) {
    const endpoint = id ? `/content/${type}/${id}` : `/content/${type}`;
    const method = id ? 'PUT' : 'POST';
    return this.request(endpoint, {
      method,
      body: formData,
    });
  }

  async uploadMedia(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    return this.request<{ success: boolean; url: string; publicId?: string; storage?: string }>('/content/upload-media', {
      method: 'POST',
      body: fd,
    });
  }

  async listAstrologyConsultations() {
    return this.request<{ success: boolean; count: number; pendingCount: number; data: any[] }>(
      '/admin/astrology/consultations'
    );
  }

  async acceptAstrologyConsultation(
    id: string,
    payload: { zoomLink?: string; astrologerNotes?: string }
  ) {
    return this.request<{ success: boolean; data: any }>(`/admin/astrology/consultations/${id}/accept`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async declineAstrologyConsultation(
    id: string,
    payload: { reassignTo?: string; reason?: string }
  ) {
    return this.request<{ success: boolean; data: any }>(`/admin/astrology/consultations/${id}/decline`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async updateAstrologyZoom(id: string, zoomLink: string) {
    return this.request<{ success: boolean; data: any }>(`/admin/astrology/consultations/${id}/zoom`, {
      method: 'PUT',
      body: JSON.stringify({ zoomLink }),
    });
  }

  async uploadAstrologyPdf(id: string, formData: FormData) {
    const token = this.getToken();
    const res = await fetch(`${getApiBaseUrl()}/admin/astrology/consultations/${id}/pdf`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    return res.json();
  }

  async replyAstrologyChat(id: string, text: string) {
    return this.request<{ success: boolean; data: any }>(`/admin/astrology/consultations/${id}/chat`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  }

  async getBeejConsultationsAdmin() {
    return this.request<{ success: boolean; data: { plans: any[]; purchases: any[]; requests: any[] } }>(
      '/admin/beej-consultations'
    );
  }

  async updateBeejConsultationPlan(category: string, payload: any) {
    return this.request<{ success: boolean; data: any }>(`/admin/beej-consultations/plans/${category}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async grantBeejConsultationAccess(payload: { phone: string; userName?: string; category: string }) {
    return this.request<{ success: boolean; data: any }>('/admin/beej-consultations/grant', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateBeejConsultationRequest(id: string, payload: any) {
    return this.request<{ success: boolean; data: any }>(`/admin/beej-consultations/requests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async claimBeejConsultationRequest(id: string, staffName?: string, staffPhone?: string) {
    return this.request<{ success: boolean; data: any }>(`/admin/beej-consultations/requests/${id}/claim`, {
      method: 'POST',
      body: JSON.stringify(staffPhone ? { staffName, staffPhone } : {}),
    });
  }

  async listCourseTools(courseId?: string) {
    const q = courseId ? `?courseId=${encodeURIComponent(courseId)}` : '';
    return this.request<{ success: boolean; data: any[] }>(`/content/course-tools${q}`);
  }

  async createCourseTool(payload: any) {
    return this.request<{ success: boolean; data: any }>('/content/course-tools', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateCourseTool(id: string, payload: any) {
    return this.request<{ success: boolean; data: any }>(`/content/course-tools/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async deleteCourseTool(id: string) {
    return this.request<{ success: boolean; message: string }>(`/content/course-tools/${id}`, {
      method: 'DELETE',
    });
  }

  async listRecipes(params?: {
    search?: string;
    category?: string;
    featured?: boolean;
    courseId?: string;
    page?: number;
    limit?: number;
  }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.category && params.category !== 'all') qs.set('category', params.category);
    if (params?.featured) qs.set('featured', 'true');
    if (params?.courseId && params.courseId !== 'all') qs.set('courseId', params.courseId);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const q = qs.toString() ? `?${qs.toString()}` : '';
    return this.request<{
      success: boolean;
      data: any[];
      featured?: any[];
      pagination?: { page: number; limit: number; total: number; hasMore: boolean };
    }>(`/content/recipes${q}`);
  }

  async toggleRecipeFeatured(id: string, isFeatured: boolean) {
    return this.request<{ success: boolean; data: any }>(`/content/recipes/${id}/feature`, {
      method: 'PATCH',
      body: JSON.stringify({ isFeatured }),
    });
  }

  async listAudios(params?: {
    search?: string;
    category?: string;
    featured?: boolean;
    courseId?: string;
  }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.category && params.category !== 'all') qs.set('category', params.category);
    if (params?.featured) qs.set('featured', 'true');
    if (params?.courseId && params.courseId !== 'all') qs.set('courseId', params.courseId);
    const q = qs.toString() ? `?${qs.toString()}` : '';
    return this.request<{ success: boolean; data: any[]; featured?: any[] }>(`/content/audios${q}`);
  }

  async toggleAudioFeatured(id: string, isFeatured: boolean) {
    return this.request<{ success: boolean; data: any }>(`/content/audios/${id}/feature`, {
      method: 'PATCH',
      body: JSON.stringify({ isFeatured }),
    });
  }

  async listStories(params?: {
    search?: string;
    category?: string;
    featured?: boolean;
    courseId?: string;
  }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.category && params.category !== 'all') qs.set('category', params.category);
    if (params?.featured) qs.set('featured', 'true');
    if (params?.courseId && params.courseId !== 'all') qs.set('courseId', params.courseId);
    const q = qs.toString() ? `?${qs.toString()}` : '';
    return this.request<{ success: boolean; data: any[]; featured?: any[] }>(`/content/stories${q}`);
  }

  async toggleStoryFeatured(id: string, isFeatured: boolean) {
    return this.request<{ success: boolean; data: any }>(`/content/stories/${id}/feature`, {
      method: 'PATCH',
      body: JSON.stringify({ isFeatured }),
    });
  }

  async listLibraryCategories(courseId?: string) {
    const q = courseId && courseId !== 'all' ? `?courseId=${encodeURIComponent(courseId)}` : '';
    return this.request<{ success: boolean; data: any[] }>(`/content/library-categories${q}`);
  }

  async createLibraryCategory(payload: {
    courseId: string;
    name: string;
    slug?: string;
    type?: 'audio' | 'story' | 'both';
    description?: string;
    bannerUrl?: string;
  }) {
    return this.request<{ success: boolean; data: any }>('/content/library-categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateLibraryCategory(id: string, payload: any) {
    return this.request<{ success: boolean; data: any }>(`/content/library-categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async deleteLibraryCategory(id: string) {
    return this.request<{ success: boolean; message: string }>(`/content/library-categories/${id}`, {
      method: 'DELETE',
    });
  }

  async listFertilityUsers(search?: string) {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.request<{
      success: boolean;
      count: number;
      data: any[];
      summary?: { totalUsers: number; ovulatingCount: number; totalDailyLogs: number };
    }>(`/admin/fertility/users${q}`);
  }

  async listDailyProgressUsers(search?: string, courseId?: string) {
    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (courseId && courseId !== 'all') qs.set('courseId', courseId);
    const q = qs.toString() ? `?${qs.toString()}` : '';
    return this.request<{
      success: boolean;
      count: number;
      data: any[];
      summary?: {
        totalUsers: number;
        activeStreakUsers: number;
        atRiskCount: number;
        totalDaysLogged: number;
      };
    }>(`/admin/daily-progress/users${q}`);
  }

  async getAdminToolAnalytics(toolType: string, search?: string) {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.request<{
      success: boolean;
      toolType: string;
      count: number;
      summary: Record<string, any>;
      data: any[];
    }>(`/admin/tools/${encodeURIComponent(toolType)}/analytics${q}`);
  }

  async sendToolGuidance(payload: {
    phone: string;
    userName?: string;
    toolType: string;
    toolTitle: string;
    issueSummary?: string;
    message: string;
  }) {
    return this.request<{ success: boolean; data: any }>('/admin/tools/send-guidance', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async listToolGuidance(toolType?: string, phone?: string) {
    const qs = new URLSearchParams();
    if (toolType) qs.set('toolType', toolType);
    if (phone) qs.set('phone', phone);
    const q = qs.toString() ? `?${qs.toString()}` : '';
    return this.request<{ success: boolean; count: number; data: any[] }>(
      `/admin/tools/guidance-history${q}`
    );
  }
}

export const api = new ApiClient();
