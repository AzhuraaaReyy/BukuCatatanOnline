import axios from "axios";
import {
  Note,
  Subject,
  Tag,
  Flashcard,
  DashboardStats,
  UnderstandingStatus,
  ReviewResult,
  User,
  NoteImage,
  StudySession,
  Reminder,
} from "../types";

const API_BASE_URL =
  (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:8000/api";
const SESSION_TOKEN_KEY = "bco_session_token";
const SESSION_USER_KEY = "bco_current_user";

const http = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

http.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(SESSION_TOKEN_KEY);
  config.headers = config.headers ?? {};

  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }

  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
      sessionStorage.removeItem(SESSION_USER_KEY);
    }
    return Promise.reject(error);
  },
);

const getStoredUser = (): User | null => {
  const raw = sessionStorage.getItem(SESSION_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const storeAuthState = (token: string, user: User) => {
  sessionStorage.setItem(SESSION_TOKEN_KEY, token);
  sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
};

const clearAuthState = () => {
  sessionStorage.removeItem(SESSION_TOKEN_KEY);
  sessionStorage.removeItem(SESSION_USER_KEY);
};

const normalizeError = (error: any): Error => {
  if (error?.response?.data?.message) {
    return new Error(error.response.data.message);
  }
  if (error?.message) {
    return new Error(error.message);
  }
  return new Error("Terjadi kesalahan jaringan. Silakan coba lagi.");
};

const apiGet = async <T>(url: string, params?: any): Promise<T> => {
  const response = await http.get(url, { params });
  return response.data?.data ?? response.data;
};

const apiPost = async <T>(
  url: string,
  payload: any,
  config?: any,
): Promise<T> => {
  const response = await http.post(url, payload, config);
  return response.data?.data ?? response.data;
};

const apiPut = async <T>(url: string, payload: any): Promise<T> => {
  const response = await http.put(url, payload);
  return response.data?.data ?? response.data;
};

const apiDelete = async <T>(url: string): Promise<T> => {
  const response = await http.delete(url);
  return response.data?.data ?? response.data;
};

/* ================= AUTH SERVICE ================= */
export const authService = {
  async getCurrentUser(): Promise<User | null> {
    return getStoredUser();
  },

  async getMe(): Promise<User | null> {
    const token = sessionStorage.getItem(SESSION_TOKEN_KEY);
    if (!token) return null;

    try {
      const response = await http.get("/me");
      const user = response.data?.user;
      if (user) {
        sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
        return user;
      }
      return null;
    } catch (error: any) {
      if (error?.response?.status === 401) {
        clearAuthState();
      }
      throw normalizeError(error);
    }
  },

  async login(
    payloadOrEmail: { email: string; password?: string } | string,
    pass?: string,
  ): Promise<User> {
    const email =
      typeof payloadOrEmail === "string"
        ? payloadOrEmail
        : payloadOrEmail.email;
    const password =
      typeof payloadOrEmail === "string" ? pass : payloadOrEmail.password;
    if (!email || !password) {
      throw new Error("Email dan password wajib diisi.");
    }

    try {
      const response = await http.post("/login", { email, password });
      const token = response.data?.token;
      const user = response.data?.user;
      if (!token || !user) {
        throw new Error("Gagal masuk. Coba lagi.");
      }
      storeAuthState(token, user);
      return user;
    } catch (error: any) {
      throw normalizeError(error);
    }
  },

  async register(
    payloadOrName: { name: string; email: string; password?: string } | string,
    emailStr?: string,
    passStr?: string,
  ): Promise<User> {
    const name =
      typeof payloadOrName === "string" ? payloadOrName : payloadOrName.name;
    const email =
      typeof payloadOrName === "string" ? emailStr : payloadOrName.email;
    const password =
      typeof payloadOrName === "string" ? passStr : payloadOrName.password;
    if (!name || !email || !password) {
      throw new Error("Semua bidang wajib diisi.");
    }

    try {
      const response = await http.post("/register", { name, email, password });
      const token = response.data?.token;
      const user = response.data?.user;
      if (!token || !user) {
        throw new Error("Gagal mendaftar. Coba lagi.");
      }
      storeAuthState(token, user);
      return user;
    } catch (error: any) {
      throw normalizeError(error);
    }
  },

  async logout(): Promise<void> {
    try {
      await http.post("/logout");
    } catch {
      // Ignore logout failures and clear local auth state anyway.
    } finally {
      clearAuthState();
    }
  },
};

/* ================= SUBJECTS SERVICE ================= */
export const subjectsService = {
  async getSubjects(): Promise<Subject[]> {
    return apiGet<Subject[]>("/subjects");
  },
  async getAll(): Promise<Subject[]> {
    return this.getSubjects();
  },
  async createSubject(data: {
    name: string;
    description?: string;
  }): Promise<Subject> {
    return apiPost<Subject>("/subjects", data);
  },
  async create(data: { name: string; description?: string }): Promise<Subject> {
    return this.createSubject(data);
  },
  async updateSubject(
    id: number,
    data: { name: string; description?: string },
  ): Promise<Subject> {
    return apiPut<Subject>(`/subjects/${id}`, data);
  },
  async update(
    id: number,
    data: { name: string; description?: string },
  ): Promise<Subject> {
    return this.updateSubject(id, data);
  },
  async deleteSubject(id: number): Promise<void> {
    return apiDelete<void>(`/subjects/${id}`);
  },
  async delete(id: number): Promise<void> {
    return this.deleteSubject(id);
  },
};
export const subjectService = subjectsService;

/* ================= NOTES SERVICE ================= */
export interface NoteFilters {
  search?: string;
  subject_id?: number;
  tag_id?: number;
  is_favorite?: boolean;
  understanding_status?: UnderstandingStatus;
}

export const notesService = {
  async getNotes(filters?: NoteFilters): Promise<Note[]> {
    return apiGet<Note[]>("/notes", filters);
  },
  async getAll(filters?: NoteFilters): Promise<Note[]> {
    return this.getNotes(filters);
  },
  async getNoteById(id: number): Promise<Note> {
    return apiGet<Note>(`/notes/${id}`);
  },
  async getById(id: number): Promise<Note> {
    return this.getNoteById(id);
  },
  async createNote(data: {
    title: string;
    subject_id?: number;
    content: string;
    summary?: string;
    key_points?: string;
    tags?: number[];
    tag_ids?: number[];
    is_favorite?: boolean;
    understanding_status?: UnderstandingStatus;
  }): Promise<Note> {
    return apiPost<Note>("/notes", {
      title: data.title,
      subject_id: data.subject_id,
      content: data.content,
      summary: data.summary,
      key_points: data.key_points,
      is_favorite: data.is_favorite,
      understanding_status: data.understanding_status,
      tags: data.tag_ids ?? data.tags,
    });
  },
  async create(data: {
    title: string;
    subject_id?: number;
    content: string;
    summary?: string;
    key_points?: string;
    tags?: number[];
    tag_ids?: number[];
    is_favorite?: boolean;
    understanding_status?: UnderstandingStatus;
  }): Promise<Note> {
    return this.createNote(data);
  },
  async updateNote(
    id: number,
    data: {
      title?: string;
      subject_id?: number;
      content?: string;
      summary?: string;
      key_points?: string;
      tags?: number[];
      tag_ids?: number[];
      is_favorite?: boolean;
      understanding_status?: UnderstandingStatus;
    },
  ): Promise<Note> {
    return apiPut<Note>(`/notes/${id}`, {
      ...data,
      tags: data.tag_ids ?? data.tags,
    });
  },
  async update(
    id: number,
    data: {
      title?: string;
      subject_id?: number;
      content?: string;
      summary?: string;
      key_points?: string;
      tags?: number[];
      tag_ids?: number[];
      is_favorite?: boolean;
      understanding_status?: UnderstandingStatus;
    },
  ): Promise<Note> {
    return this.updateNote(id, data);
  },
  async deleteNote(id: number): Promise<void> {
    return apiDelete<void>(`/notes/${id}`);
  },
  async delete(id: number): Promise<void> {
    return this.deleteNote(id);
  },
};
export const noteService = notesService;

/* ================= TAGS SERVICE ================= */
export const tagsService = {
  async getTags(): Promise<Tag[]> {
    return apiGet<Tag[]>("/tags");
  },
  async getAll(): Promise<Tag[]> {
    return this.getTags();
  },
  async createTag(name: string): Promise<Tag> {
    return apiPost<Tag>("/tags", { name });
  },
  async create(name: string): Promise<Tag> {
    return this.createTag(name);
  },
  async deleteTag(id: number): Promise<void> {
    return apiDelete<void>(`/tags/${id}`);
  },
  async delete(id: number): Promise<void> {
    return this.deleteTag(id);
  },
};
export const tagService = tagsService;

/* ================= FLASHCARDS SERVICE ================= */
export const flashcardsService = {
  async getFlashcards(
    filters?: { note_id?: number } | number,
  ): Promise<Flashcard[]> {
    const note_id = typeof filters === "number" ? filters : filters?.note_id;
    return apiGet<Flashcard[]>(
      "/flashcards",
      note_id ? { note_id } : undefined,
    );
  },
  async getAll(filters?: { note_id?: number } | number): Promise<Flashcard[]> {
    return this.getFlashcards(filters);
  },
  async createFlashcard(data: {
    note_id: number;
    question: string;
    answer: string;
  }): Promise<Flashcard> {
    return apiPost<Flashcard>("/flashcards", data);
  },
  async create(data: {
    note_id: number;
    question: string;
    answer: string;
  }): Promise<Flashcard> {
    return this.createFlashcard(data);
  },
  async updateFlashcard(
    id: number,
    data: { question?: string; answer?: string },
  ): Promise<Flashcard> {
    return apiPut<Flashcard>(`/flashcards/${id}`, data);
  },
  async update(
    id: number,
    data: { question?: string; answer?: string },
  ): Promise<Flashcard> {
    return this.updateFlashcard(id, data);
  },
  async deleteFlashcard(id: number): Promise<void> {
    return apiDelete<void>(`/flashcards/${id}`);
  },
  async delete(id: number): Promise<void> {
    return this.deleteFlashcard(id);
  },
  async getDueForReview(): Promise<Flashcard[]> {
    return apiGet<Flashcard[]>("/reviews/due");
  },
  async submitReview(
    flashcardId: number,
    result: ReviewResult,
  ): Promise<Flashcard> {
    return apiPost<Flashcard>("/reviews", {
      flashcard_id: flashcardId,
      result,
    });
  },
};
export const flashcardService = flashcardsService;

export const reviewService = {
  async getDueFlashcards(): Promise<Flashcard[]> {
    return flashcardsService.getDueForReview();
  },
  async submitReview(
    flashcardId: number,
    result: ReviewResult,
  ): Promise<Flashcard> {
    return flashcardsService.submitReview(flashcardId, result);
  },
};

/* ================= DASHBOARD SERVICE ================= */
export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    return apiGet<DashboardStats>("/dashboard/stats");
  },
  async getRecentNotes(): Promise<Note[]> {
    return notesService.getNotes();
  },
};

/* ================= NOTE IMAGE SERVICE ================= */
export const noteImageService = {
  async getImagesByNoteId(noteId: number): Promise<NoteImage[]> {
    return apiGet<NoteImage[]>(`/notes/${noteId}/images`);
  },

  async uploadImage(
    noteId: number,
    file: File,
    caption?: string,
  ): Promise<NoteImage> {
    const formData = new FormData();
    formData.append("image", file);
    if (caption) formData.append("caption", caption);
    return apiPost<NoteImage>(`/notes/${noteId}/images`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async deleteImage(noteId: number, imageId: number): Promise<void> {
    return apiDelete<void>(`/notes/${noteId}/images/${imageId}`);
  },

  async updateCaption(
    noteId: number,
    imageId: number,
    caption: string,
  ): Promise<NoteImage> {
    return apiPut<NoteImage>(`/notes/${noteId}/images/${imageId}`, { caption });
  },
};

/* ================= STUDY PLANNER SERVICE ================= */
export const studyPlannerService = {
  async getSessions(): Promise<StudySession[]> {
    return apiGet<StudySession[]>("/study-sessions");
  },
  async getSessionsByDate(date: string): Promise<StudySession[]> {
    const all = await this.getSessions();
    return all.filter((s) => s.date === date);
  },
  async createSession(
    data: Omit<
      StudySession,
      "id" | "user_id" | "created_at" | "updated_at" | "subject"
    >,
  ): Promise<StudySession> {
    return apiPost<StudySession>("/study-sessions", data);
  },
  async updateSession(
    id: number,
    data: Partial<StudySession>,
  ): Promise<StudySession> {
    return apiPut<StudySession>(`/study-sessions/${id}`, data);
  },
  async deleteSession(id: number): Promise<void> {
    return apiDelete<void>(`/study-sessions/${id}`);
  },
};

/* ================= REMINDER SERVICE ================= */
export const reminderService = {
  async getAll(): Promise<Reminder[]> {
    return apiGet<Reminder[]>("/reminders");
  },
  async create(
    data: Omit<Reminder, "id" | "user_id" | "created_at" | "updated_at">,
  ): Promise<Reminder> {
    return apiPost<Reminder>("/reminders", data);
  },
  async update(id: number, data: Partial<Reminder>): Promise<Reminder> {
    return apiPut<Reminder>(`/reminders/${id}`, data);
  },
  async delete(id: number): Promise<void> {
    return apiDelete<void>(`/reminders/${id}`);
  },
  async getActiveToday(): Promise<Reminder[]> {
    const all = await this.getAll();
    const todayStr = new Date().toISOString().slice(0, 10);
    return all.filter((r) => r.is_active && r.remind_at.startsWith(todayStr));
  },
};
