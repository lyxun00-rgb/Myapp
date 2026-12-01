import { createClient, type RealtimeChannel } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://oqhntsyfzjezoxhapsyn.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_wGOvEQ44KiwLhp3WiQ27Bg_ZsYGylSw';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export interface ListingRow {
  id: string | number;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string;
  image_url: string;
  created_at: string;
}

export type NewListingInput = {
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string;
  image_url: string;
};

const LISTING_COLUMNS =
  'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at';

export async function fetchListings(): Promise<{
  data: ListingRow[];
  error: string | null;
  permissionDenied: boolean;
}> {
  const { data, error } = await supabase
    .from('listings')
    .select(LISTING_COLUMNS)
    .order('created_at', { ascending: false });

  if (error) {
    const isPermissionError =
      error.code === '42501' ||
      error.message.toLowerCase().includes('permission denied') ||
      error.message.toLowerCase().includes('row-level security');
    return {
      data: [],
      error: error.message,
      permissionDenied: isPermissionError,
    };
  }

  return {
    data: (data ?? []) as ListingRow[],
    error: null,
    permissionDenied: false,
  };
}

export async function insertListing(input: NewListingInput): Promise<{
  data: ListingRow | null;
  error: string | null;
  permissionDenied: boolean;
}> {
  const payload = {
    title: input.title,
    price_krw: input.price_krw,
    category: input.category,
    seller_name: input.seller_name,
    campus_zone: input.campus_zone,
    urgency_badge: input.urgency_badge,
    image_url: input.image_url,
  };

  const { data, error } = await supabase
    .from('listings')
    .insert([payload])
    .select(LISTING_COLUMNS)
    .single();

  if (error) {
    const isPermissionError =
      error.code === '42501' ||
      error.message.toLowerCase().includes('permission denied') ||
      error.message.toLowerCase().includes('row-level security');
    return {
      data: null,
      error: error.message,
      permissionDenied: isPermissionError,
    };
  }

  return {
    data: data as ListingRow,
    error: null,
    permissionDenied: false,
  };
}

export function subscribeToListings(handlers: {
  onInsert: (row: ListingRow) => void;
  onUpdate?: (row: ListingRow) => void;
  onDelete?: (oldId: string | number) => void;
}): RealtimeChannel {
  const channel = supabase
    .channel('listings-realtime-feed')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'listings',
      },
      (payload) => {
        if (payload.new) {
          handlers.onInsert(payload.new as ListingRow);
        }
      },
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'listings',
      },
      (payload) => {
        if (payload.new && handlers.onUpdate) {
          handlers.onUpdate(payload.new as ListingRow);
        }
      },
    )
    .on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: 'listings',
      },
      (payload) => {
        if (payload.old && 'id' in payload.old && handlers.onDelete) {
          handlers.onDelete(payload.old.id as string | number);
        }
      },
    )
    .subscribe();

  return channel;
}
