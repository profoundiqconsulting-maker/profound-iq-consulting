CREATE TABLE `ai_chat_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`session_id` int NOT NULL,
	`role` varchar(16) NOT NULL,
	`content` text NOT NULL,
	`model` varchar(80),
	`prompt_tokens` int,
	`completion_tokens` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ai_chat_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ai_chat_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_open_id` varchar(64) NOT NULL,
	`lesson_context` json NOT NULL,
	`title` varchar(200) NOT NULL DEFAULT 'New conversation',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ai_chat_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ai_knowledge_sources` (
	`id` int AUTO_INCREMENT NOT NULL,
	`source_type` varchar(24) NOT NULL,
	`source_id` varchar(120) NOT NULL,
	`chroma_id` varchar(120) NOT NULL,
	`title` varchar(240),
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ai_knowledge_sources_id` PRIMARY KEY(`id`),
	CONSTRAINT `ai_knowledge_sources_unique` UNIQUE(`source_type`,`source_id`)
);
--> statement-breakpoint
CREATE INDEX `ai_chat_messages_session_idx` ON `ai_chat_messages` (`session_id`);--> statement-breakpoint
CREATE INDEX `ai_chat_sessions_user_idx` ON `ai_chat_sessions` (`user_open_id`);