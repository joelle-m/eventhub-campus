UPDATE "Event"
SET "category" = 'Technology'
WHERE "category" IS NULL
  AND "title" ILIKE '%tech%';

UPDATE "Event"
SET "category" = 'Workshop'
WHERE "category" IS NULL
  AND "title" ILIKE '%workshop%';

UPDATE "Event"
SET "category" = 'Business'
WHERE "category" IS NULL
  AND ("title" ILIKE '%network%' OR "title" ILIKE '%career%');

UPDATE "Event"
SET "category" = 'Social'
WHERE "category" IS NULL
  AND ("title" ILIKE '%party%' OR "title" ILIKE '%festival%' OR "title" ILIKE '%welcome%');

UPDATE "Event"
SET "category" = 'General'
WHERE "category" IS NULL;

