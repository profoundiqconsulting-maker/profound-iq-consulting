-- Additive migration: Professional Academy milestones
-- No existing tables are altered or dropped.

CREATE TABLE `professional_milestones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_open_id` varchar(64) NOT NULL,
  `milestone` int NOT NULL,
  `status` varchar(32) NOT NULL DEFAULT 'locked',
  `is_custom` tinyint(1) NOT NULL DEFAULT 0,
  `custom_title` varchar(200) DEFAULT NULL,
  `custom_description` text DEFAULT NULL,
  `custom_route` varchar(300) DEFAULT NULL,
  `custom_category` varchar(32) DEFAULT NULL,
  `source_type` varchar(32) DEFAULT NULL,
  `source_slug` varchar(200) DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `professional_milestone_unique` (`user_open_id`, `milestone`),
  KEY `professional_milestone_user_idx` (`user_open_id`)
);
