CREATE TABLE `pre_uni_mentorship_certificates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`enrollmentId` int NOT NULL,
	`certificateNumber` varchar(80) NOT NULL,
	`recipientName` varchar(160) NOT NULL,
	`courseTitle` varchar(180) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'issued',
	`fileKey` varchar(512),
	`fileUrl` varchar(512),
	`artifactHash` varchar(64),
	`emailStatus` varchar(32) NOT NULL DEFAULT 'pending',
	`emailedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pre_uni_mentorship_certificates_id` PRIMARY KEY(`id`),
	CONSTRAINT `pre_uni_mentorship_certificates_certificateNumber_unique` UNIQUE(`certificateNumber`)
);
--> statement-breakpoint
CREATE TABLE `pre_uni_mentorship_enrollments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`name` varchar(160) NOT NULL,
	`email` varchar(320) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'active',
	`currentModule` int NOT NULL DEFAULT 0,
	`currentLesson` varchar(180),
	`completedModules` json DEFAULT ('[]'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pre_uni_mentorship_enrollments_id` PRIMARY KEY(`id`),
	CONSTRAINT `pre_uni_enrollment_user_unique` UNIQUE(`userOpenId`)
);
--> statement-breakpoint
CREATE TABLE `pre_uni_mentorship_lesson_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`enrollmentId` int NOT NULL,
	`moduleIndex` int NOT NULL,
	`lessonIndex` int NOT NULL,
	`lessonId` varchar(180) NOT NULL,
	`completedAt` timestamp NOT NULL DEFAULT (now()),
	`reflectionSubmitted` boolean NOT NULL DEFAULT false,
	CONSTRAINT `pre_uni_mentorship_lesson_progress_id` PRIMARY KEY(`id`),
	CONSTRAINT `pre_uni_mentorship_lesson_unique` UNIQUE(`enrollmentId`,`lessonId`)
);
--> statement-breakpoint
CREATE TABLE `pre_uni_mentorship_payment_stages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`enrollmentId` int NOT NULL,
	`stage` int NOT NULL,
	`amountKes` int NOT NULL,
	`paymentStatus` varchar(32) NOT NULL DEFAULT 'pending',
	`paystackReference` varchar(120),
	`unlockedModule` int NOT NULL,
	`initializedAt` timestamp,
	`paidAt` timestamp,
	`lastCheckedAt` timestamp,
	`lastError` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pre_uni_mentorship_payment_stages_id` PRIMARY KEY(`id`),
	CONSTRAINT `pre_uni_mentorship_payment_stages_paystackReference_unique` UNIQUE(`paystackReference`),
	CONSTRAINT `pre_uni_mentorship_enrollment_stage_unique` UNIQUE(`enrollmentId`,`stage`)
);
--> statement-breakpoint
CREATE TABLE `pre_uni_mentorship_quiz_attempts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`enrollmentId` int NOT NULL,
	`moduleIndex` int NOT NULL,
	`score` int NOT NULL,
	`passed` boolean NOT NULL DEFAULT false,
	`answers` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pre_uni_mentorship_quiz_attempts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pre_uni_mentorship_user_certificates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`certificateId` int NOT NULL,
	`savedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pre_uni_mentorship_user_certificates_id` PRIMARY KEY(`id`),
	CONSTRAINT `pre_uni_mentorship_user_certificate_unique` UNIQUE(`userOpenId`,`certificateId`)
);
--> statement-breakpoint
CREATE INDEX `pre_uni_enrollment_user_idx` ON `pre_uni_mentorship_enrollments` (`userOpenId`);--> statement-breakpoint
CREATE INDEX `pre_uni_mentorship_progress_enrollment_idx` ON `pre_uni_mentorship_lesson_progress` (`enrollmentId`);--> statement-breakpoint
CREATE INDEX `pre_uni_mentorship_user_certificates_user_idx` ON `pre_uni_mentorship_user_certificates` (`userOpenId`);