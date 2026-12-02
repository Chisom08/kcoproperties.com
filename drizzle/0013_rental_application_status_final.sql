ALTER TABLE `rental_applications` MODIFY COLUMN `status` ENUM(
  'pending',
  'under_review',
  'onboarding',
  'approved',
  'rejected'
) NOT NULL DEFAULT 'onboarding';
