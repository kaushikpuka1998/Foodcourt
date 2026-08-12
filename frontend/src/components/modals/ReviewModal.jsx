import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export function ReviewModal({ open, itemName, onClose, onSubmit }) {
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setRating('');
      setComment('');
      setError('');
    }
  }, [open]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!rating) {
      setError('Choose a rating');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({ rating: Number(rating), comment: comment.trim() });
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={`Rate ${itemName || 'your dish'}`} description="Quick feedback keeps the menu sharp and the next order better." size="sm">
      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-700">Rating</span>
          <select
            value={rating}
            onChange={(event) => {
              setRating(event.target.value);
              setError('');
            }}
            className={`min-h-12 w-full rounded-2xl border bg-white/80 px-4 py-3 text-base text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 ${error ? 'border-red-400' : 'border-slate-200'}`}
          >
            <option value="">Choose a rating</option>
            <option value="5">5 — Outstanding</option>
            <option value="4">4 — Great</option>
            <option value="3">3 — Good</option>
            <option value="2">2 — Fair</option>
            <option value="1">1 — Needs work</option>
          </select>
          {error ? <p className="text-sm text-red-600" role="alert">{error}</p> : null}
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-700">Comment</span>
          <textarea
            rows={5}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
            placeholder="What stood out?"
          />
        </label>

        <Button type="submit" loading={loading} className="w-full">Submit review</Button>
      </form>
    </Modal>
  );
}
