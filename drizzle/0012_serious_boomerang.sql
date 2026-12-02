UPDATE `rental_applications` SET `status` = CASE
  WHEN `status` = 'denied' THEN 'rejected'
  WHEN `status` IN ('submitted', 'incomplete') THEN 'pending'
  WHEN `status` = 'draft' THEN 'onboarding'
  ELSE `status`
END
WHERE `status` IN ('denied', 'submitted', 'incomplete', 'draft');
