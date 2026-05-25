
-- Trips
CREATE TABLE public.europe_trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT 'Untitled Trip',
  start_date date,
  end_date date,
  notes text,
  cover_image_url text,
  status text NOT NULL DEFAULT 'planned',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Stops (city per country)
CREATE TABLE public.trip_stops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id uuid NOT NULL REFERENCES public.europe_trips(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  country text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  route_name text,
  status text NOT NULL DEFAULT 'planned',

  -- Filming
  filming_date date,
  blue_hour time,
  sunset_time time,
  weather_notes text,
  walk_type text,
  atmosphere_goals text[] NOT NULL DEFAULT '{}',
  route_notes text,
  gear_checklist text[] NOT NULL DEFAULT '{}',

  -- Hotel
  hotel_name text,
  hotel_address text,
  check_in date,
  check_out date,
  booking_confirmation text,
  walking_distance text,
  area_notes text,

  -- Media
  inspiration_image_urls text[] NOT NULL DEFAULT '{}',
  route_screenshot_urls text[] NOT NULL DEFAULT '{}',
  location_refs text[] NOT NULL DEFAULT '{}',

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_trip_stops_trip ON public.trip_stops(trip_id, position);

-- Transport legs
CREATE TABLE public.trip_legs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id uuid NOT NULL REFERENCES public.europe_trips(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  transport_type text NOT NULL DEFAULT 'train',
  departure_city text NOT NULL DEFAULT '',
  arrival_city text NOT NULL DEFAULT '',
  departure_time timestamptz,
  arrival_time timestamptz,
  booking_notes text,
  ticket_url text,
  status text NOT NULL DEFAULT 'planned',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_trip_legs_trip ON public.trip_legs(trip_id, position);

-- Upload calendar
CREATE TABLE public.trip_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id uuid NOT NULL REFERENCES public.europe_trips(id) ON DELETE CASCADE,
  stop_id uuid REFERENCES public.trip_stops(id) ON DELETE SET NULL,
  planned_upload_date date,
  youtube_title_draft text,
  thumbnail_status text NOT NULL DEFAULT 'planned',
  editing_status text NOT NULL DEFAULT 'planned',
  upload_status text NOT NULL DEFAULT 'planned',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_trip_uploads_trip ON public.trip_uploads(trip_id);

-- updated_at triggers
CREATE TRIGGER trg_europe_trips_updated BEFORE UPDATE ON public.europe_trips
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_trip_stops_updated BEFORE UPDATE ON public.trip_stops
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_trip_legs_updated BEFORE UPDATE ON public.trip_legs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_trip_uploads_updated BEFORE UPDATE ON public.trip_uploads
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS
ALTER TABLE public.europe_trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_legs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_uploads ENABLE ROW LEVEL SECURITY;

-- europe_trips policies
CREATE POLICY "Anyone can view europe trips" ON public.europe_trips FOR SELECT USING (true);
CREATE POLICY "Admins can insert europe trips" ON public.europe_trips FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update europe trips" ON public.europe_trips FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete europe trips" ON public.europe_trips FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));

-- trip_stops
CREATE POLICY "Anyone can view trip stops" ON public.trip_stops FOR SELECT USING (true);
CREATE POLICY "Admins can insert trip stops" ON public.trip_stops FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update trip stops" ON public.trip_stops FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete trip stops" ON public.trip_stops FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));

-- trip_legs
CREATE POLICY "Anyone can view trip legs" ON public.trip_legs FOR SELECT USING (true);
CREATE POLICY "Admins can insert trip legs" ON public.trip_legs FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update trip legs" ON public.trip_legs FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete trip legs" ON public.trip_legs FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));

-- trip_uploads
CREATE POLICY "Anyone can view trip uploads" ON public.trip_uploads FOR SELECT USING (true);
CREATE POLICY "Admins can insert trip uploads" ON public.trip_uploads FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update trip uploads" ON public.trip_uploads FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete trip uploads" ON public.trip_uploads FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));
