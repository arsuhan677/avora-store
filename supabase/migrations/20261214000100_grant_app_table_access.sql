-- Table grants enable Data API access; RLS policies continue to enforce row access.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.categories,
  public.products,
  public.slider_slides,
  public.orders,
  public.order_items,
  public.store_settings,
  public.reviews,
  public.product_variants,
  public.courier_settings,
  public.courier_logs,
  public.site_settings,
  public.checkout_leads,
  public.payment_methods,
  public.coupons,
  public.shipping_methods,
  public.landing_pages,
  public.wishlists,
  public.homepage_templates,
  public.homepage_sections,
  public.homepage_banners,
  public.customer_courier_history,
  public.global_fabric_pricing
TO authenticated;

GRANT SELECT ON TABLE
  public.categories,
  public.products,
  public.slider_slides,
  public.orders,
  public.order_items,
  public.store_settings,
  public.reviews,
  public.product_variants,
  public.site_settings,
  public.payment_methods,
  public.coupons,
  public.shipping_methods,
  public.landing_pages,
  public.wishlists,
  public.homepage_templates,
  public.homepage_sections,
  public.homepage_banners,
  public.global_fabric_pricing
TO anon;

GRANT INSERT ON TABLE
  public.orders,
  public.order_items,
  public.reviews,
  public.checkout_leads,
  public.wishlists
TO anon;

GRANT UPDATE ON TABLE public.checkout_leads TO anon;
GRANT DELETE ON TABLE public.wishlists TO anon;

DROP POLICY IF EXISTS "Enable all access for admins only"
  ON public.global_fabric_pricing;
CREATE POLICY "Staff can manage fabric pricing"
  ON public.global_fabric_pricing
  FOR ALL
  TO authenticated
  USING (public.can_manage_products(auth.uid()))
  WITH CHECK (public.can_manage_products(auth.uid()));
