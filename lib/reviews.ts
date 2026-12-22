// Review submissions. The reviews table only accepts rows from a signed-in
// visitor (RLS: auth.uid() is not null), so the check lives here, before the
// insert, and a signed-out visitor gets a clear 401 instead of a 500.
// Test: npx tsx --test tests/reviews.test.ts

export type ReviewInput = {
  listing_id?: unknown;
  user_name?: unknown;
  rating?: unknown;
  body?: unknown;
};

export type ReviewRow = {
  listing_id: string;
  user_id: string;
  user_name: string;
  rating: number;
  body: string;
  is_approved: false;
};

export type ReviewCheck =
  | { ok: true; row: ReviewRow }
  | { ok: false; status: 400 | 401; error: string };

export const SIGN_IN_TO_REVIEW = "Please sign in to leave a review.";

export function checkReview(input: ReviewInput, userId: string | null | undefined): ReviewCheck {
  if (!userId) return { ok: false, status: 401, error: SIGN_IN_TO_REVIEW };

  const listingId = typeof input.listing_id === "string" ? input.listing_id : "";
  const name = typeof input.user_name === "string" ? input.user_name.trim() : "";
  const body = typeof input.body === "string" ? input.body.trim() : "";
  const rating = typeof input.rating === "number" ? input.rating : NaN;

  if (!listingId || !name || !body || !Number.isFinite(rating)) {
    return { ok: false, status: 400, error: "All fields are required." };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, status: 400, error: "Rating must be between 1 and 5." };
  }
  if (body.length < 10) {
    return { ok: false, status: 400, error: "Review must be at least 10 characters." };
  }

  return {
    ok: true,
    row: { listing_id: listingId, user_id: userId, user_name: name, rating, body, is_approved: false },
  };
}
