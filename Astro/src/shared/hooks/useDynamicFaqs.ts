import { useEffect, useState, useCallback } from 'react';
import { api } from '~/shared/api';

export interface DynamicFaqItem {
  id?: string;
  q: string;
  a: string;
  askCount?: number;
}

export function useDynamicFaqs(
  screen: string,
  fallbackFaqs: DynamicFaqItem[],
  isHindi = false
) {
  const [faqs, setFaqs] = useState<DynamicFaqItem[]>(fallbackFaqs);

  const fetchFaqs = useCallback(() => {
    api
      .get('/api/v1/content/faqs', { params: { screen } })
      .then((res) => {
        if (res?.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          const mapped: DynamicFaqItem[] = res.data.data.map((f: any) => ({
            id: f.id,
            q: isHindi && f.questionHi ? f.questionHi : f.question || f.q,
            a: isHindi && f.answerHi ? f.answerHi : f.answer || f.a,
            askCount: f.askCount || 0,
          }));
          setFaqs(mapped);
        }
      })
      .catch(() => {});
  }, [screen, isHindi]);

  useEffect(() => {
    fetchFaqs();
  }, [fetchFaqs]);

  const trackFaqAsk = useCallback((id?: string) => {
    if (!id) return;
    api.post(`/api/v1/content/faqs/${id}/ask`).catch(() => {});
  }, []);

  const submitUserQuestion = useCallback(
    async (question: string, askedBy?: string) => {
      if (!question.trim()) return false;
      try {
        const res = await api.post('/api/v1/content/faqs/submit-question', {
          question: question.trim(),
          screen,
          askedBy,
        });
        if (res?.data?.matchedExisting) {
          fetchFaqs();
        }
        return !!res?.data?.success;
      } catch {
        return false;
      }
    },
    [screen, fetchFaqs]
  );

  return { faqs, trackFaqAsk, submitUserQuestion, refreshFaqs: fetchFaqs };
}
