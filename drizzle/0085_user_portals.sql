CREATE TABLE `portals` (
	`slug` varchar(32) NOT NULL,
	`label` varchar(80) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `portals_slug` PRIMARY KEY(`slug`)
);
--> statement-breakpoint
CREATE TABLE `user_portals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`portalSlug` varchar(32) NOT NULL,
	`role` varchar(32) NOT NULL DEFAULT 'learner',
	`invitedAt` timestamp,
	`acceptedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_portals_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_portals_user_portal_unique` UNIQUE(`userOpenId`,`portalSlug`)
);
--> statement-breakpoint
CREATE INDEX `user_portals_user_idx` ON `user_portals` (`userOpenId`);--> statement-breakpoint
CREATE INDEX `user_portals_portal_idx` ON `user_portals` (`portalSlug`);--> statement-breakpoint
INSERT IGNORE INTO `portals` (`slug`, `label`) VALUES ('junior', 'Junior School'), ('senior', 'Senior School'), ('tertiary', 'Tertiary / University'), ('professional', 'Professional'), ('organisation', 'Organisation');