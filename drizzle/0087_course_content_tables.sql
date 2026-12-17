CREATE TABLE `course_modules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`course_slug` varchar(120) NOT NULL,
	`title` varchar(180) NOT NULL,
	`promise` text,
	`position` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `course_modules_id` PRIMARY KEY(`id`),
	INDEX `course_modules_course_idx`(`course_slug`),
	INDEX `course_modules_position_idx`(`course_slug`, `position`)
);

CREATE TABLE `course_lessons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`module_id` int NOT NULL,
	`title` varchar(180) NOT NULL,
	`summary` text,
	`outcome` text,
	`duration_minutes` int NOT NULL DEFAULT 30,
	`objectives` json NOT NULL,
	`position` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `course_lessons_id` PRIMARY KEY(`id`),
	INDEX `course_lessons_module_idx`(`module_id`),
	INDEX `course_lessons_position_idx`(`module_id`, `position`)
);

CREATE TABLE `lesson_sections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lesson_id` int NOT NULL,
	`heading` varchar(180) NOT NULL,
	`body` text NOT NULL,
	`callout` text,
	`position` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `lesson_sections_id` PRIMARY KEY(`id`),
	INDEX `lesson_sections_lesson_idx`(`lesson_id`),
	INDEX `lesson_sections_position_idx`(`lesson_id`, `position`)
);

CREATE TABLE `lesson_exercises` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lesson_id` int NOT NULL,
	`kind` varchar(32) NOT NULL,
	`prompt` text NOT NULL,
	`items` json NOT NULL,
	`options` json NOT NULL,
	`answer` text,
	`position` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `lesson_exercises_id` PRIMARY KEY(`id`),
	INDEX `lesson_exercises_lesson_idx`(`lesson_id`)
);

CREATE TABLE `lesson_quizzes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lesson_id` int NOT NULL,
	`prompt` text NOT NULL,
	`options` json NOT NULL,
	`correct_option` int NOT NULL,
	`explanation` text,
	`format` varchar(16) NOT NULL DEFAULT 'mcq',
	`position` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lesson_quizzes_id` PRIMARY KEY(`id`),
	INDEX `lesson_quizzes_lesson_idx`(`lesson_id`)
);

CREATE TABLE `lesson_simulations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lesson_id` int NOT NULL,
	`prompt` text NOT NULL,
	`options` json NOT NULL,
	`feedback` json NOT NULL,
	`position` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lesson_simulations_id` PRIMARY KEY(`id`),
	INDEX `lesson_simulations_lesson_idx`(`lesson_id`)
);

CREATE TABLE `course_content_versions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`course_slug` varchar(120) NOT NULL,
	`version` varchar(32) NOT NULL,
	`published_by_open_id` varchar(64) NOT NULL,
	`published_by_name` varchar(160),
	`published_at` timestamp NOT NULL DEFAULT (now()),
	`content_snapshot` json,
	`is_active` boolean NOT NULL DEFAULT false,
	CONSTRAINT `course_content_versions_id` PRIMARY KEY(`id`),
	INDEX `course_content_versions_course_idx`(`course_slug`),
	INDEX `course_content_versions_active_idx`(`course_slug`, `is_active`)
);
