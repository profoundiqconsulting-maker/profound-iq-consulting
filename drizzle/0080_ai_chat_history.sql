-- Additive migration: AI tutor chat history + knowledge sources
-- No existing tables are altered or dropped.

CREATE TABLE `ai_chat_sessions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_open_id` varchar(64) NOT NULL,
  `lesson_context` json NOT NULL,
  `title` varchar(200) NOT NULL DEFAULT 'New conversation',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ai_chat_sessions_user_idx` (`user_open_id`)
);

CREATE TABLE `ai_chat_messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `session_id` int NOT NULL,
  `role` varchar(16) NOT NULL,
  `content` text NOT NULL,
  `model` varchar(80) DEFAULT NULL,
  `prompt_tokens` int DEFAULT NULL,
  `completion_tokens` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ai_chat_messages_session_idx` (`session_id`)
);

CREATE TABLE `ai_knowledge_sources` (
  `id` int NOT NULL AUTO_INCREMENT,
  `source_type` varchar(24) NOT NULL,
  `source_id` varchar(120) NOT NULL,
  `chroma_id` varchar(120) NOT NULL,
  `title` varchar(240) DEFAULT NULL,
  `metadata` json DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ai_knowledge_sources_unique` (`source_type`,`source_id`)
);