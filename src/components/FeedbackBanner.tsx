interface FeedbackBannerProps {
  message: string | null;
  type?: 'success' | 'error';
}

export function FeedbackBanner({ message, type = 'success' }: FeedbackBannerProps) {
  if (!message) return null;
  return (
    <div className={`feedback-banner ${type}`} role="status" aria-live="polite">
      {message}
    </div>
  );
}
