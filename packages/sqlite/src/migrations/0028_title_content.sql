CREATE TABLE `title_content` (
	`id` text PRIMARY KEY NOT NULL,
	`text` text DEFAULT '' NOT NULL,
	`embedding` blob,
	`embedding_status` text DEFAULT 'pending' NOT NULL,
	FOREIGN KEY (`id`) REFERENCES `content`(`id`) ON UPDATE no action ON DELETE cascade
);--> statement-breakpoint
INSERT INTO `content` (`id`, `type`)
SELECT `id` || '_thought_title', 'title'
FROM `thought`;--> statement-breakpoint
INSERT INTO `content` (`id`, `type`)
SELECT `id` || '_note_title', 'title'
FROM `note`;--> statement-breakpoint
INSERT INTO `title_content` (`id`, `text`, `embedding_status`)
SELECT `id` || '_thought_title', COALESCE(`title`, ''), 'pending'
FROM `thought`;--> statement-breakpoint
INSERT INTO `title_content` (`id`, `text`, `embedding_status`)
SELECT `id` || '_note_title', COALESCE(`title`, ''), 'pending'
FROM `note`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_thought` (
	`id` text PRIMARY KEY NOT NULL,
	`note_id` text NOT NULL,
	`type` text NOT NULL,
	`content_id` text NOT NULL,
	`title_content_id` text NOT NULL,
	`semantic_label` text,
	`category_id` text DEFAULT 'uncategorized' NOT NULL,
	`nlp_source_hash` text,
	`title_source` text DEFAULT 'generated' NOT NULL,
	`category_source` text DEFAULT 'generated' NOT NULL,
	`nlp_structure_locked` integer DEFAULT 0 NOT NULL,
	`nlp_structure_source_hash` text,
	`nlp_structure_anchor` blob,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`note_id`) REFERENCES `note`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`category_id`) REFERENCES `category`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`content_id`) REFERENCES `content`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`title_content_id`) REFERENCES `title_content`(`id`) ON UPDATE no action ON DELETE no action
);--> statement-breakpoint
INSERT INTO `__new_thought` (
	`id`,
	`note_id`,
	`type`,
	`content_id`,
	`title_content_id`,
	`semantic_label`,
	`category_id`,
	`nlp_source_hash`,
	`title_source`,
	`category_source`,
	`nlp_structure_locked`,
	`nlp_structure_source_hash`,
	`nlp_structure_anchor`,
	`position`,
	`created_at`
)
SELECT
	`id`,
	`note_id`,
	`type`,
	`content_id`,
	`id` || '_thought_title',
	`semantic_label`,
	`category_id`,
	`nlp_source_hash`,
	`title_source`,
	`category_source`,
	`nlp_structure_locked`,
	`nlp_structure_source_hash`,
	`nlp_structure_anchor`,
	`position`,
	`created_at`
FROM `thought`;--> statement-breakpoint
DROP TABLE `thought`;--> statement-breakpoint
ALTER TABLE `__new_thought` RENAME TO `thought`;--> statement-breakpoint
CREATE TABLE `__new_note` (
	`id` text PRIMARY KEY NOT NULL,
	`title_content_id` text NOT NULL,
	`summary` text,
	`raw_text` text,
	`folder_id` text,
	`feeling` integer,
	`location_id` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`last_viewed_at` text,
	`show_titles` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`folder_id`) REFERENCES `folder`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`feeling`) REFERENCES `feeling`(`value`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`location_id`) REFERENCES `location`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`title_content_id`) REFERENCES `title_content`(`id`) ON UPDATE no action ON DELETE no action
);--> statement-breakpoint
INSERT INTO `__new_note` (
	`id`,
	`title_content_id`,
	`summary`,
	`raw_text`,
	`folder_id`,
	`feeling`,
	`location_id`,
	`created_at`,
	`updated_at`,
	`last_viewed_at`,
	`show_titles`
)
SELECT
	`id`,
	`id` || '_note_title',
	`summary`,
	`raw_text`,
	`folder_id`,
	`feeling`,
	`location_id`,
	`created_at`,
	`updated_at`,
	`last_viewed_at`,
	`show_titles`
FROM `note`;--> statement-breakpoint
DROP TABLE `note`;--> statement-breakpoint
ALTER TABLE `__new_note` RENAME TO `note`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
DROP TABLE IF EXISTS `thought_fts`;--> statement-breakpoint
CREATE VIRTUAL TABLE `thought_fts` USING fts5(
	id UNINDEXED,
	title,
	body,
	semantic_label
);--> statement-breakpoint
INSERT INTO `thought_fts` (`id`, `title`, `body`, `semantic_label`)
SELECT
	t.`id`,
	COALESCE(tc.`text`, ''),
	COALESCE(li.`text`, cb.`text`, tx.`text`, ''),
	COALESCE(t.`semantic_label`, '')
FROM `thought` t
LEFT JOIN `title_content` tc ON tc.`id` = t.`title_content_id`
LEFT JOIN `list_item_content` li ON li.`id` = t.`content_id`
LEFT JOIN `checkbox_content` cb ON cb.`id` = t.`content_id`
LEFT JOIN `text_content` tx ON tx.`id` = t.`content_id`;
