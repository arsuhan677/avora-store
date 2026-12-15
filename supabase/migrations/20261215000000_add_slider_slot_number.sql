ALTER TABLE public.slider_slides
ADD COLUMN slot_number INTEGER NOT NULL DEFAULT 1
CHECK (slot_number BETWEEN 1 AND 3);

WITH ranked_slides AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      ORDER BY COALESCE(is_active, false) DESC, sort_order, id
    ) AS row_number
  FROM public.slider_slides
)
UPDATE public.slider_slides AS slides
SET slot_number = CASE
  WHEN ranked_slides.row_number <= 3 THEN ranked_slides.row_number::INTEGER
  ELSE 1
END
FROM ranked_slides
WHERE slides.id = ranked_slides.id;
