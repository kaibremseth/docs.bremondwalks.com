
DROP POLICY IF EXISTS "Anyone can view europe trips" ON public.europe_trips;
DROP POLICY IF EXISTS "Anyone can view trip stops" ON public.trip_stops;
DROP POLICY IF EXISTS "Anyone can view trip legs" ON public.trip_legs;
DROP POLICY IF EXISTS "Anyone can view trip uploads" ON public.trip_uploads;
DROP POLICY IF EXISTS "Anyone can view generated outros" ON public.generated_outros;
DROP POLICY IF EXISTS "Anyone can view generated shorts" ON public.generated_shorts;

CREATE POLICY "Admins can view europe trips" ON public.europe_trips
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can view trip stops" ON public.trip_stops
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can view trip legs" ON public.trip_legs
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can view trip uploads" ON public.trip_uploads
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can view generated outros" ON public.generated_outros
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can view generated shorts" ON public.generated_shorts
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
