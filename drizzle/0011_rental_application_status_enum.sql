ALTER TABLE `rental_applications` MODIFY COLUMN `status` ENUM(
  'draft',
  'submitted',
  'approved',
  'rejected',
  'pending',
  'under_review',
  'denied',
  'incomplete',
  'onboarding'
) NOT NULL DEFAULT 'draft';
