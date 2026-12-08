CREATE TABLE `unipath_milestone_payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`milestone` int NOT NULL,
	`amountKes` int NOT NULL,
	`paystackReference` varchar(120),
	`paymentStatus` varchar(32) NOT NULL DEFAULT 'pending',
	`initializedAt` timestamp,
	`paidAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `unipath_milestone_payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `unipath_milestone_payments_paystackReference_unique` UNIQUE(`paystackReference`),
	CONSTRAINT `unipath_payment_unique` UNIQUE(`userOpenId`,`milestone`)
);
--> statement-breakpoint
CREATE TABLE `unipath_milestones` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`milestone` int NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'locked',
	`paidAt` timestamp,
	`completedAt` timestamp,
	`paymentReference` varchar(120),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `unipath_milestones_id` PRIMARY KEY(`id`),
	CONSTRAINT `unipath_milestone_unique` UNIQUE(`userOpenId`,`milestone`)
);
--> statement-breakpoint
CREATE INDEX `unipath_milestone_user_idx` ON `unipath_milestones` (`userOpenId`);