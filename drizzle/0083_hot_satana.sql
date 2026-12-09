ALTER TABLE `users` ADD `learnerId` varchar(36);--> statement-breakpoint
ALTER TABLE `users` ADD `portal` varchar(64);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_learnerId_unique` UNIQUE(`learnerId`);