ALTER TABLE public.order_items
ADD COLUMN IF NOT EXISTS stock_deducted boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.apply_order_item_stock_change(
  _product_id uuid,
  _variant_id uuid,
  _quantity integer,
  _direction integer
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF _quantity <= 0 OR _direction NOT IN (-1, 1) THEN
    RAISE EXCEPTION 'Invalid order item stock adjustment';
  END IF;

  IF _variant_id IS NOT NULL THEN
    UPDATE public.product_variants
    SET stock = CASE
      WHEN _direction < 0 THEN GREATEST(stock - _quantity, 0)
      ELSE stock + _quantity
    END
    WHERE id = _variant_id
      AND product_id = _product_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Order variant does not belong to its product';
    END IF;
  END IF;

  UPDATE public.products
  SET stock = CASE
    WHEN _direction < 0 THEN GREATEST(stock - _quantity, 0)
    ELSE stock + _quantity
  END
  WHERE id = _product_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order product no longer exists';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.deduct_order_item_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  _order_status public.order_status;
BEGIN
  IF NEW.quantity <= 0 THEN
    RAISE EXCEPTION 'Order item quantity must be greater than zero';
  END IF;

  IF NEW.product_id IS NULL THEN
    NEW.stock_deducted := false;
    RETURN NEW;
  END IF;

  SELECT status
  INTO _order_status
  FROM public.orders
  WHERE id = NEW.order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order does not exist';
  END IF;

  IF _order_status = 'cancelled' THEN
    NEW.stock_deducted := false;
    RETURN NEW;
  END IF;

  PERFORM public.apply_order_item_stock_change(
    NEW.product_id,
    NEW.variant_id,
    NEW.quantity,
    -1
  );
  NEW.stock_deducted := true;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.restore_deleted_order_item_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF OLD.stock_deducted AND OLD.product_id IS NOT NULL THEN
    PERFORM public.apply_order_item_stock_change(
      OLD.product_id,
      OLD.variant_id,
      OLD.quantity,
      1
    );
  END IF;
  RETURN OLD;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_cancelled_order_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  _item record;
  _direction integer;
BEGIN
  IF OLD.status = NEW.status
    OR (OLD.status <> 'cancelled' AND NEW.status <> 'cancelled')
  THEN
    RETURN NEW;
  END IF;

  _direction := CASE WHEN NEW.status = 'cancelled' THEN 1 ELSE -1 END;

  FOR _item IN
    SELECT id, product_id, variant_id, quantity, stock_deducted
    FROM public.order_items
    WHERE order_id = NEW.id
      AND product_id IS NOT NULL
      AND stock_deducted = (_direction = 1)
    ORDER BY product_id, variant_id, id
    FOR UPDATE
  LOOP
    PERFORM public.apply_order_item_stock_change(
      _item.product_id,
      _item.variant_id,
      _item.quantity,
      _direction
    );

    UPDATE public.order_items
    SET stock_deducted = (_direction = -1)
    WHERE id = _item.id;
  END LOOP;

  RETURN NEW;
END;
$$;

CREATE TRIGGER deduct_stock_for_order_items
BEFORE INSERT ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.deduct_order_item_stock();

CREATE TRIGGER restore_stock_for_deleted_order_items
AFTER DELETE ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.restore_deleted_order_item_stock();

CREATE TRIGGER sync_stock_for_cancelled_orders
AFTER UPDATE OF status ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.sync_cancelled_order_stock();

REVOKE ALL ON FUNCTION public.apply_order_item_stock_change(uuid, uuid, integer, integer)
FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.deduct_order_item_stock()
FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.restore_deleted_order_item_stock()
FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.sync_cancelled_order_stock()
FROM PUBLIC, anon, authenticated;
