CREATE POLICY "Product staff can manage product variants"
ON public.product_variants
FOR ALL
TO authenticated
USING (public.can_manage_products(auth.uid()))
WITH CHECK (public.can_manage_products(auth.uid()));

CREATE POLICY "Product staff can manage product display settings"
ON public.store_settings
FOR ALL
TO authenticated
USING (
  public.can_manage_products(auth.uid())
  AND key IN ('product_ratings_map', 'hide_stock_map')
)
WITH CHECK (
  public.can_manage_products(auth.uid())
  AND key IN ('product_ratings_map', 'hide_stock_map')
);
