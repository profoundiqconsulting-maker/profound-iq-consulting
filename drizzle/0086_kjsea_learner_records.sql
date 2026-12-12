CREATE TABLE `kjsea_learner_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_open_id` varchar(64) NOT NULL,
	`subjects` json NOT NULL,
	`pathways` json NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `kjsea_learner_records_id` PRIMARY KEY(`id`),
	CONSTRAINT `kjsea_learner_records_user_unique` UNIQUE(`user_open_id`)
);
